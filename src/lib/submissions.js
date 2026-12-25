import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { put, list, del } from '@vercel/blob';
import { buildScreenshotUrl } from './constants.js';

const STORE_FILE = path.join(os.tmpdir(), 'openbin-submissions.json');
const SUBMISSIONS_PREFIX = 'submissions/';
const UPLOADS_PREFIX = 'uploads/';
const MAX_IMAGE_DATA_LENGTH = 5_500_000; // ~4 MB raw image (uploaded as real binary to Vercel Blob)
const ALLOWED_PLATFORMS = new Set(['web', 'ios', 'android']);
const ALLOWED_THEMES = new Set(['dark', 'light']);
const ALLOWED_STATUSES = new Set(['pending', 'approved', 'rejected']);

let memoryState = null;

export function isBlobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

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

function parseImageDataUrl(val) {
  const raw = String(val ?? '').trim();
  if (!raw) return null;
  if (raw.length > MAX_IMAGE_DATA_LENGTH) {
    throw Object.assign(new Error('Uploaded image is too large (max ~4 MB).'), { statusCode: 413 });
  }
  const match = raw.match(/^data:(image\/(png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw Object.assign(new Error('Only PNG, JPEG, or WebP images are allowed.'), { statusCode: 400 });
  }
  const mime = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
  const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
  return { raw, mime, ext, buffer: Buffer.from(match[3], 'base64') };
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

function buildStarterSample() {
  const now = new Date().toISOString();
  return {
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
    imageBlobUrl: '',
    submitterName: 'OpenBin Starter Queue',
    notes: 'Sample pending submission — approve or reject to test the persistent Vercel Blob vetting workflow.',
    moderatorNote: '',
    createdAt: now,
    reviewedAt: null
  };
}

// ============================================================
// Local /tmp fallback (when BLOB_READ_WRITE_TOKEN is unset)
// ============================================================
function loadLocalState() {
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
    // ignore read errors
  }
  memoryState = { submissions: [buildStarterSample()] };
  saveLocalState(memoryState);
  return memoryState;
}

function saveLocalState(state) {
  memoryState = state;
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(state), 'utf8');
  } catch {
    // safe fallback to in-memory
  }
}

// ============================================================
// Vercel Blob backend (shared across ALL serverless instances!)
// ============================================================
async function readAllBlobSubmissions() {
  const allBlobs = [];
  let cursor;
  do {
    const page = await list({ prefix: SUBMISSIONS_PREFIX, cursor, limit: 1000 });
    allBlobs.push(...(page.blobs || []));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  if (allBlobs.length === 0) {
    // Seed 1 sample item once so a brand-new Blob store shows a working queue
    const sample = buildStarterSample();
    await writeBlobSubmission(sample);
    return [sample];
  }

  // Fetch metadata JSON blobs concurrently with small batch cap
  const results = [];
  const batchSize = 16;
  for (let i = 0; i < allBlobs.length; i += batchSize) {
    const chunk = allBlobs.slice(i, i + batchSize);
    const loaded = await Promise.all(
      chunk.map(async (blob) => {
        try {
          const url = `${blob.url}${blob.url.includes('?') ? '&' : '?'}t=${Date.now()}`;
          const res = await fetch(url, { cache: 'no-store' });
          if (!res.ok) return null;
          const json = await res.json();
          return json && json.id ? json : null;
        } catch {
          return null;
        }
      })
    );
    for (const item of loaded) {
      if (item) results.push(item);
    }
  }
  return results;
}

async function writeBlobSubmission(submission) {
  const key = `${SUBMISSIONS_PREFIX}${submission.id}.json`;
  const clean = { ...submission, imageData: '' }; // Never store base64 inside metadata JSON
  await put(key, JSON.stringify(clean), {
    access: 'public',
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json; charset=utf-8',
    cacheControlMaxAge: 0
  });
  return clean;
}

async function getAllSubmissionsInternal() {
  if (isBlobEnabled()) {
    return readAllBlobSubmissions();
  }
  return loadLocalState().submissions;
}

function computeCounts(submissions) {
  const counts = { pending: 0, approved: 0, rejected: 0, total: submissions.length };
  for (const s of submissions) {
    if (s.status === 'approved') counts.approved += 1;
    else if (s.status === 'rejected') counts.rejected += 1;
    else counts.pending += 1;
  }
  return counts;
}

// ============================================================
// Public Async API
// ============================================================
export async function getSubmissionCounts() {
  const submissions = await getAllSubmissionsInternal();
  return computeCounts(submissions);
}

export async function listSubmissions(status = 'all') {
  const submissions = await getAllSubmissionsInternal();
  const norm = String(status || 'all').toLowerCase();
  const filtered = ALLOWED_STATUSES.has(norm)
    ? submissions.filter((s) => s.status === norm)
    : submissions;
  const sorted = [...filtered].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return {
    storage: isBlobEnabled() ? 'vercel-blob' : 'local-tmp',
    total: sorted.length,
    counts: computeCounts(submissions),
    items: sorted
  };
}

export async function getSubmission(id) {
  if (!id) return null;
  if (isBlobEnabled()) {
    const submissions = await readAllBlobSubmissions();
    return submissions.find((s) => s.id === id) || null;
  }
  return loadLocalState().submissions.find((s) => s.id === id) || null;
}

export async function createSubmission(input = {}) {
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
  const parsedImg = parseImageDataUrl(input.imageData);
  const rawImageUrl = parsedImg ? '' : sanitizeHttpUrl(input.imageUrl);

  if (!parsedImg && !rawImageUrl && !sourceUrl) {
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
  const id = `sub-${slugify(app)}-${shortId}`;

  let imageUrl = rawImageUrl;
  let imageBlobUrl = '';
  let imageData = parsedImg ? parsedImg.raw : '';

  if (isBlobEnabled() && parsedImg) {
    const uploaded = await put(`${UPLOADS_PREFIX}${id}.${parsedImg.ext}`, parsedImg.buffer, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: parsedImg.mime,
      cacheControlMaxAge: 31536000
    });
    imageUrl = uploaded.url;
    imageBlobUrl = uploaded.url;
    imageData = ''; // Stored on Vercel Blob CDN, not in JSON metadata
  }

  const submission = {
    id,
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
    imageBlobUrl,
    submitterName: sanitizeText(input.submitterName, 60) || 'Community Contributor',
    notes,
    moderatorNote: '',
    createdAt: now,
    reviewedAt: null
  };

  if (isBlobEnabled()) {
    return writeBlobSubmission(submission);
  }
  const state = loadLocalState();
  state.submissions.unshift(submission);
  saveLocalState(state);
  return submission;
}

export async function reviewSubmission(id, { status, moderatorNote = '' } = {}) {
  const nextStatus = String(status || '').toLowerCase();
  if (!ALLOWED_STATUSES.has(nextStatus)) {
    throw Object.assign(new Error('Status must be pending, approved, or rejected.'), { statusCode: 400 });
  }

  if (isBlobEnabled()) {
    const existing = await getSubmission(id);
    if (!existing) return null;
    const updated = {
      ...existing,
      status: nextStatus,
      moderatorNote: sanitizeText(moderatorNote, 300),
      reviewedAt: new Date().toISOString()
    };
    return writeBlobSubmission(updated);
  }

  const state = loadLocalState();
  const item = state.submissions.find((s) => s.id === id);
  if (!item) return null;
  item.status = nextStatus;
  item.moderatorNote = sanitizeText(moderatorNote, 300);
  item.reviewedAt = new Date().toISOString();
  saveLocalState(state);
  return item;
}

export async function deleteSubmission(id) {
  if (isBlobEnabled()) {
    const existing = await getSubmission(id);
    if (!existing) return false;
    const targets = [`${SUBMISSIONS_PREFIX}${id}.json`];
    if (existing.imageBlobUrl) targets.push(existing.imageBlobUrl);
    await del(targets);
    return true;
  }

  const state = loadLocalState();
  const idx = state.submissions.findIndex((s) => s.id === id);
  if (idx === -1) return false;
  state.submissions.splice(idx, 1);
  saveLocalState(state);
  return true;
}

export function submissionToScreen(sub) {
  const isDark = sub.theme === 'dark';
  const primary = sub.palette?.[0] || '#6366f1';
  const secondary = sub.palette?.[1] || '#22d3ee';
  const screenshotUrl = sub.imageBlobUrl || sub.imageUrl || sub.imageData || (sub.sourceUrl ? buildScreenshotUrl(sub.sourceUrl, {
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

export async function getApprovedCommunityScreens() {
  const submissions = await getAllSubmissionsInternal();
  return submissions
    .filter((s) => s.status === 'approved')
    .map(submissionToScreen);
}
