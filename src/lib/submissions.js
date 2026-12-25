import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildScreenshotUrl } from './constants.js';

const STORE_FILE = path.join(os.tmpdir(), 'openbin-submissions.json');
const MAX_IMAGE_DATA_LENGTH = 1_800_000; // ~1.35 MB raw image base64
const ALLOWED_PLATFORMS = new Set(['web', 'ios', 'android']);
const ALLOWED_THEMES = new Set(['dark', 'light']);
const ALLOWED_STATUSES = new Set(['pending', 'approved', 'rejected']);

let memoryState = null;

function sanitizeText(val, max = 160) {
  return String(val ?? '').trim().slice(0, max);
}

function sanitizeHttpUrl(val) {
  const raw = String(val ?? '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeImageData(val) {
  const raw = String(val ?? '').trim();
  if (!raw) return '';
  if (raw.length > MAX_IMAGE_DATA_LENGTH) {
    throw Object.assign(new Error('Uploaded image is too large (max ~1.3 MB after compression).'), { statusCode: 413 });
  }
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw)) {
    throw Object.assign(new Error('Only PNG, JPEG, or WebP images are allowed.'), { statusCode: 400 });
  }
  return raw;
}

function sanitizeList(val, maxItems = 12, maxLen = 40) {
  if (Array.isArray(val)) {
    return val.map((x) => sanitizeText(x, maxLen)).filter(Boolean).slice(0, maxItems);
  }
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((x) => sanitizeText(x, maxLen))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'submission';
}

function seedState() {
  const now = new Date().toISOString();
  return {
    submissions: [
      {
        id: 'sub-sample-arc-mobile',
        status: 'pending',
        title: 'Arc Search — Browse for Me Summary',
        app: 'Arc Search',
        appUrl: 'https://arc.net',
        sourceUrl: 'https://arc.net',
        category: 'AI',
        platform: 'ios',
        screenType: 'Chat / Assistant',
        theme: 'light',
        elements: ['Search Bar', 'Card Grid', 'Bottom Nav', 'Summary Card'],
        tags: ['mobile', 'ai', 'search', 'ios', 'community-sample'],
        layout: 'mobile-home',
        palette: ['#18181b', '#f4f4f5', '#ffffff', '#6366f1', '#71717a'],
        layoutNotes: 'Clean synthesized answer card with source pills stacked above a persistent thumb-zone search bar.',
        uxTakeaways: [
          'Compresses multi-tab research into a single scannable card stack.',
          'Keeps primary search input anchored at the bottom for one-handed iOS reach.'
        ],
        imageData: '',
        imageUrl: '',
        submitterName: 'OpenBin Starter Queue',
        notes: 'Sample pending submission — approve or reject to test the community vetting workflow.',
        moderatorNote: '',
        createdAt: now,
        reviewedAt: null
      }
    ]
  };
}

function loadState() {
  if (memoryState) return memoryState;
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
      if (parsed && Array.isArray(parsed.submissions)) {
        memoryState = parsed;
        return memoryState;
      }
    }
  } catch {
    // ignore read errors on read-only/ephemeral FS
  }
  memoryState = seedState();
  saveState(memoryState);
  return memoryState;
}

function saveState(state) {
  memoryState = state;
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(state), 'utf8');
  } catch {
    // safe fallback to in-memory on serverless if /tmp write fails
  }
}

export function getSubmissionCounts() {
  const { submissions } = loadState();
  const counts = { pending: 0, approved: 0, rejected: 0, total: submissions.length };
  for (const s of submissions) {
    if (s.status === 'approved') counts.approved += 1;
    else if (s.status === 'rejected') counts.rejected += 1;
    else counts.pending += 1;
  }
  return counts;
}

export function listSubmissions(status = 'all') {
  const { submissions } = loadState();
  const norm = String(status || 'all').toLowerCase();
  const filtered = ALLOWED_STATUSES.has(norm)
    ? submissions.filter((s) => s.status === norm)
    : submissions;
  const sorted = [...filtered].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return {
    total: sorted.length,
    counts: getSubmissionCounts(),
    items: sorted
  };
}

export function getSubmission(id) {
  const { submissions } = loadState();
  return submissions.find((s) => s.id === id) || null;
}

export function createSubmission(input = {}) {
  const title = sanitizeText(input.title, 120);
  const app = sanitizeText(input.app, 80);
  if (!title || !app) {
    throw Object.assign(new Error('Both title and app name are required.'), { statusCode: 400 });
  }

  const platform = ALLOWED_PLATFORMS.has(String(input.platform || '').toLowerCase())
    ? String(input.platform).toLowerCase()
    : 'ios';
  const theme = ALLOWED_THEMES.has(String(input.theme || '').toLowerCase())
    ? String(input.theme).toLowerCase()
    : 'dark';
  const category = sanitizeText(input.category, 40) || 'Consumer';
  const screenType = sanitizeText(input.screenType, 40) || 'Landing';
  const sourceUrl = sanitizeHttpUrl(input.sourceUrl || input.appUrl);
  const appUrl = sanitizeHttpUrl(input.appUrl) || sourceUrl;
  const imageData = sanitizeImageData(input.imageData);
  const imageUrl = imageData ? '' : sanitizeHttpUrl(input.imageUrl);

  if (!imageData && !imageUrl && !sourceUrl) {
    throw Object.assign(new Error('Please upload a screenshot image or provide an image/source URL.'), { statusCode: 400 });
  }

  const isDark = theme === 'dark';
  const defaultPalette = isDark
    ? ['#6366f1', '#22d3ee', '#09090b', '#18181b', '#fafafa']
    : ['#4f46e5', '#0ea5e9', '#ffffff', '#f4f4f5', '#09090b'];

  const rawPalette = sanitizeList(input.palette, 5, 20).filter((c) => /^#[0-9a-fA-F]{3,8}$/.test(c));
  const palette = rawPalette.length >= 3 ? rawPalette : defaultPalette;

  const layout = platform === 'web' ? 'hero-saas' : screenType === 'Paywall' ? 'mobile-paywall' : screenType === 'Onboarding' ? 'mobile-onboarding' : 'mobile-home';
  const notes = sanitizeText(input.notes || input.layoutNotes, 600);
  const elements = sanitizeList(input.elements, 10, 40);
  const tags = sanitizeList(input.tags, 10, 32);
  if (!tags.includes('community')) tags.push('community');

  const now = new Date().toISOString();
  const shortId = crypto.randomBytes(3).toString('hex');
  const submission = {
    id: `sub-${slugify(app)}-${shortId}`,
    status: 'pending', // ALWAYS force pending — community submissions must be vetted
    title,
    app,
    appUrl,
    sourceUrl,
    category,
    platform,
    screenType,
    theme,
    elements: elements.length ? elements : ['Header', 'Card Grid', 'Navigation'],
    tags,
    layout: sanitizeText(input.layout, 40) || layout,
    palette,
    layoutNotes: notes || `Community-submitted ${platform.toUpperCase()} ${screenType.toLowerCase()} screen from ${app}.`,
    uxTakeaways: sanitizeList(input.uxTakeaways, 4, 180).length
      ? sanitizeList(input.uxTakeaways, 4, 180)
      : [notes || `Real ${platform.toUpperCase()} reference captured by the community.`],
    imageData,
    imageUrl,
    submitterName: sanitizeText(input.submitterName, 60) || 'Community Contributor',
    notes,
    moderatorNote: '',
    createdAt: now,
    reviewedAt: null
  };

  const state = loadState();
  state.submissions.unshift(submission);
  saveState(state);
  return submission;
}

export function reviewSubmission(id, { status, moderatorNote = '' } = {}) {
  const nextStatus = String(status || '').toLowerCase();
  if (!ALLOWED_STATUSES.has(nextStatus)) {
    throw Object.assign(new Error('Status must be pending, approved, or rejected.'), { statusCode: 400 });
  }
  const state = loadState();
  const item = state.submissions.find((s) => s.id === id);
  if (!item) return null;
  item.status = nextStatus;
  item.moderatorNote = sanitizeText(moderatorNote, 300);
  item.reviewedAt = new Date().toISOString();
  saveState(state);
  return item;
}

export function deleteSubmission(id) {
  const state = loadState();
  const idx = state.submissions.findIndex((s) => s.id === id);
  if (idx === -1) return false;
  state.submissions.splice(idx, 1);
  saveState(state);
  return true;
}

export function submissionToScreen(sub) {
  const isDark = sub.theme === 'dark';
  const primary = sub.palette?.[0] || '#6366f1';
  const secondary = sub.palette?.[1] || '#22d3ee';
  const screenshotUrl = sub.imageData || sub.imageUrl || (sub.sourceUrl ? buildScreenshotUrl(sub.sourceUrl, {
    width: sub.platform === 'web' ? 1200 : 600,
    crop: sub.platform === 'web' ? 800 : 1200
  }) : '');

  return {
    id: `community-${sub.id}`,
    kind: 'screen',
    community: true,
    submitterName: sub.submitterName || 'Community Contributor',
    title: sub.title,
    app: sub.app,
    appUrl: sub.appUrl || sub.sourceUrl || '',
    sourceUrl: sub.sourceUrl || sub.appUrl || '',
    category: sub.category,
    platform: sub.platform,
    screenType: sub.screenType,
    theme: sub.theme,
    elements: sub.elements || [],
    patterns: ['Community Verified'],
    tags: Array.isArray(sub.tags) ? sub.tags : ['community'],
    layout: sub.layout || (sub.platform === 'web' ? 'hero-saas' : 'mobile-home'),
    palette: sub.palette || (isDark ? ['#6366f1', '#22d3ee', '#09090b', '#18181b', '#fafafa'] : ['#4f46e5', '#0ea5e9', '#ffffff', '#f4f4f5', '#09090b']),
    typography: { heading: 'Inter', body: 'Inter' },
    tokens: {
      primary,
      secondary,
      background: isDark ? '#09090b' : '#ffffff',
      surface: isDark ? '#18181b' : '#f4f4f5',
      text: isDark ? '#fafafa' : '#09090b',
      muted: isDark ? '#a1a1aa' : '#71717a',
      border: isDark ? '#27272a' : '#e4e4e7',
      radius: '12px',
      fontHeading: 'Inter',
      fontBody: 'Inter'
    },
    layoutNotes: sub.layoutNotes || '',
    uxTakeaways: sub.uxTakeaways || [],
    popularity: 88,
    updatedAt: sub.reviewedAt || sub.createdAt,
    screenshotUrl
  };
}

export function getApprovedCommunityScreens() {
  const { submissions } = loadState();
  return submissions
    .filter((s) => s.status === 'approved')
    .map(submissionToScreen);
}
