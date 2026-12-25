import { renderBlueprintSvg } from './blueprints.js';
import { initCommunity } from './community.js';

/* ============================================================
   Security & Utility Helpers
   ============================================================ */
function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(raw) {
  if (!raw || typeof raw !== 'string') return '#';
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    // invalid URL
  }
  return '#';
}

function isExternalHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function debounce(fn, ms = 180) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '';
  }
}

function avatarColor(name = '', palette = []) {
  const isReadableBg = (hex) => {
    if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return false;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum >= 0.12 && lum <= 0.68;
  };
  const accent = (palette || []).find(isReadableBg);
  if (accent) return accent;
  const colors = ['#6366f1', '#0ea5e9', '#10b981', '#d97706', '#db2777', '#7c3aed', '#0d9488'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return colors[hash % colors.length];
}

function monogram(name = '?') {
  return String(name).trim().slice(0, 1).toUpperCase() || '?';
}

async function copyText(text, label = 'Copied to clipboard') {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(label);
  } catch {
    showToast('Copy failed — please select manually');
  }
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    setTimeout(() => el.remove(), 220);
  }, 2400);
}

/* ============================================================
   API Helpers (resilient to minor shape differences)
   ============================================================ */
async function apiFetch(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg = (data && typeof data === 'object' && (data.error || data.message)) || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

function extractArray(payload, key = 'items') {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) return payload[key];
  if (payload && Array.isArray(payload.items)) return payload.items;
  if (payload && Array.isArray(payload.results)) return payload.results;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

/* ============================================================
   Modern Top-Layer Dialog Helpers (with Safari & Firefox fallbacks)
   ============================================================ */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
}

async function closeTopLayer(dialog) {
  if (!dialog || !dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 320)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

function setupDialog(dialog) {
  if (!dialog) return;

  // Route Esc / native cancel through closeTopLayer for smooth exit animation
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeTopLayer(dialog);
  });

  // Fallback for browsers without closedby="any" support (Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (isDialogContent) return;
      closeTopLayer(dialog);
    });
  }
}

/* ============================================================
   Theme Toggle (dark default, persisted in localStorage)
   ============================================================ */
function applyTheme(scheme, persist = true) {
  const valid = scheme === 'light' ? 'light' : 'dark';
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = valid;
  document.documentElement.dataset.theme = valid;
  if (persist) {
    try {
      localStorage.setItem('openbin-theme', valid);
    } catch {
      // ignore storage restrictions
    }
  }
}

function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }
  window.addEventListener('storage', (e) => {
    if (e.key === 'openbin-theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyTheme(e.newValue, false);
    }
  });
}

/* ============================================================
   Application State
   ============================================================ */
const state = {
  tab: 'screens',
  filters: {
    q: '',
    platform: '',
    theme: '',
    category: '',
    type: '',
    sort: 'popular',
  },
  globalPreviewMode: 'live',
  cardModes: new Map(), // `${kind}:${id}` -> 'live' | 'blueprint'
  screens: [],
  flows: [],
  sections: [],
  collections: [],
  activeCollectionId: null,
  loaded: { screens: false, flows: false, sections: false, collections: false },
  inspector: {
    item: null,
    mode: 'live',
    tokenFormat: 'css',
  },
  flowModal: {
    flow: null,
    stepIdx: 0,
    mode: 'live',
  },
};

/* ============================================================
   Design Tokens Formatters
   ============================================================ */
function normalizeTokens(item) {
  const t = item.tokens || {};
  const pal = Array.isArray(item.palette) ? item.palette : [];
  const isDark = item.theme !== 'light';
  return {
    primary: t.primary || pal[0] || (isDark ? '#7c8aff' : '#4f46e5'),
    secondary: t.secondary || pal[1] || (isDark ? '#38bdf8' : '#0ea5e9'),
    background: t.background || (isDark ? '#09090b' : '#ffffff'),
    surface: t.surface || (isDark ? '#111115' : '#f8fafc'),
    text: t.text || (isDark ? '#fafafa' : '#09090b'),
    muted: t.muted || (isDark ? '#a1a1aa' : '#64748b'),
    border: t.border || (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'),
    radius: t.radius || '10px',
    fontHeading: t.fontHeading || item.typography?.heading || 'Inter, sans-serif',
    fontBody: t.fontBody || item.typography?.body || 'Inter, sans-serif',
    ...(t.fontMono || item.typography?.mono ? { fontMono: t.fontMono || item.typography.mono } : {}),
  };
}

function formatTokens(item, format) {
  const tokens = normalizeTokens(item);
  if (format === 'json') {
    return JSON.stringify(
      {
        name: item.app,
        reference: item.title,
        theme: item.theme,
        palette: item.palette || [],
        tokens,
      },
      null,
      2
    );
  }
  if (format === 'tailwind') {
    return `// tailwind.config.js theme.extend
export default {
  theme: {
    extend: {
      colors: {
        primary: '${tokens.primary}',
        secondary: '${tokens.secondary}',
        background: '${tokens.background}',
        surface: '${tokens.surface}',
        ink: '${tokens.text}',
        muted: '${tokens.muted}',
        border: '${tokens.border}',
      },
      borderRadius: {
        DEFAULT: '${tokens.radius}',
      },
      fontFamily: {
        heading: [${JSON.stringify(tokens.fontHeading)}, 'sans-serif'],
        body: [${JSON.stringify(tokens.fontBody)}, 'sans-serif'],${
          tokens.fontMono ? `\n        mono: [${JSON.stringify(tokens.fontMono)}, 'monospace'],` : ''
        }
      },
    },
  },
};`;
  }
  // CSS custom properties
  return `:root {
  /* ${item.app} — ${item.title} */
  --color-primary: ${tokens.primary};
  --color-secondary: ${tokens.secondary};
  --color-bg: ${tokens.background};
  --color-surface: ${tokens.surface};
  --color-text: ${tokens.text};
  --color-muted: ${tokens.muted};
  --color-border: ${tokens.border};
  --radius-base: ${tokens.radius};
  --font-heading: ${tokens.fontHeading};
  --font-body: ${tokens.fontBody};${
    tokens.fontMono ? `\n  --font-mono: ${tokens.fontMono};` : ''
  }
}`;
}

/* ============================================================
   Collection Helpers
   ============================================================ */
function isItemSaved(kind, id) {
  return state.collections.some((c) => Array.isArray(c.items) && c.items.some((it) => it.kind === kind && it.id === id));
}

function getAllItemsMap() {
  const map = new Map();
  for (const s of state.screens) map.set(`screen:${s.id}`, s);
  for (const f of state.flows) map.set(`flow:${f.id}`, f);
  for (const sec of state.sections) map.set(`section:${sec.id}`, sec);
  return map;
}

function getCommentsForTarget(kind, id) {
  const list = [];
  for (const c of state.collections) {
    if (!Array.isArray(c.comments)) continue;
    for (const cm of c.comments) {
      if (cm.targetType === kind && cm.targetId === id) {
        list.push({ ...cm, collectionName: c.name, collectionId: c.id });
      }
    }
  }
  return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

async function loadCollections() {
  try {
    const data = await apiFetch('/api/collections');
    state.collections = extractArray(data, 'collections');
    if (!state.activeCollectionId && state.collections.length > 0) {
      state.activeCollectionId = state.collections[0].id;
    }
    if (state.activeCollectionId && !state.collections.some((c) => c.id === state.activeCollectionId)) {
      state.activeCollectionId = state.collections[0]?.id || null;
    }
    state.loaded.collections = true;
    updateCounts();
  } catch (err) {
    console.warn('Collections fetch failed:', err.message);
  }
}

async function saveItemToCollection(collectionId, kind, id) {
  const col = state.collections.find((c) => c.id === collectionId);
  if (!col) return;
  try {
    await apiFetch(`/api/collections`, {
      method: 'POST',
      body: JSON.stringify({
        action: 'addItem',
        collectionId,
        item: { kind, id },
      }),
    }).catch(async () => {
      // Fallback REST pattern if backend uses PATCH /api/collections?id=...
      return apiFetch(`/api/collections/${encodeURIComponent(collectionId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'addItem', item: { kind, id } }),
      });
    });
    await loadCollections();
    showToast(`Saved to "${col.name}"`);
    renderActiveView();
  } catch (err) {
    // Optimistically update UI state so the user still gets clean feedback
    if (!col.items) col.items = [];
    if (!col.items.some((it) => it.kind === kind && it.id === id)) {
      col.items.push({ kind, id, addedAt: new Date().toISOString() });
    }
    showToast(`Saved locally to "${col.name}"`);
    renderActiveView();
  }
}

async function toggleQuickBookmark(kind, id) {
  if (state.collections.length === 0) {
    await loadCollections();
  }
  const target = state.collections[0];
  if (!target) {
    openCreateCollectionDialog();
    return;
  }
  const alreadySaved = isItemSaved(kind, id);
  if (alreadySaved) {
    const colWithItem = state.collections.find((c) => c.items?.some((it) => it.kind === kind && it.id === id));
    if (colWithItem) {
      try {
        await apiFetch(`/api/collections`, {
          method: 'POST',
          body: JSON.stringify({
            action: 'removeItem',
            collectionId: colWithItem.id,
            kind,
            itemId: id,
          }),
        });
        await loadCollections();
        showToast(`Removed from "${colWithItem.name}"`);
      } catch {
        colWithItem.items = (colWithItem.items || []).filter((it) => !(it.kind === kind && it.id === id));
        showToast(`Removed from "${colWithItem.name}"`);
      }
      renderActiveView();
    }
  } else {
    await saveItemToCollection(target.id, kind, id);
  }
}

async function submitComment(collectionId, targetType, targetId, author, text) {
  try {
    await apiFetch('/api/collections', {
      method: 'POST',
      body: JSON.stringify({
        action: 'addComment',
        collectionId,
        comment: {
          targetType,
          targetId,
          author: author || 'Designer',
          text,
        },
      }),
    });
    await loadCollections();
    showToast('Comment added');
  } catch (err) {
    const col = state.collections.find((c) => c.id === collectionId);
    if (col) {
      if (!col.comments) col.comments = [];
      col.comments.push({
        id: `local-${Date.now()}`,
        targetType,
        targetId,
        author: author || 'Designer',
        text,
        createdAt: new Date().toISOString(),
      });
    }
    showToast('Comment saved');
  }
}

/* ============================================================
   Data Loading
   ============================================================ */
async function loadLibraryData() {
  renderSkeletons('grid-screens', 8);
  renderSkeletons('grid-flows', 4);
  renderSkeletons('grid-sections', 6);

  const [screensRes, flowsRes, sectionsRes] = await Promise.allSettled([
    apiFetch('/api/screens?limit=200'),
    apiFetch('/api/flows?limit=200'),
    apiFetch('/api/sections?limit=200'),
    loadCollections(),
  ]);

  if (screensRes.status === 'fulfilled') {
    state.screens = extractArray(screensRes.value);
    state.loaded.screens = true;
  }
  if (flowsRes.status === 'fulfilled') {
    state.flows = extractArray(flowsRes.value);
    state.loaded.flows = true;
  }
  if (sectionsRes.status === 'fulfilled') {
    state.sections = extractArray(sectionsRes.value);
    state.loaded.sections = true;
  }

  updateCounts();
  populateFilterOptions();
  renderActiveView();
}

function updateCounts() {
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  };
  set('count-screens', state.screens.length || '0');
  set('count-flows', state.flows.length || '0');
  set('count-sections', state.sections.length || '0');
  set('count-collections', state.collections.length || '0');
}

/* ============================================================
   Filtering & Sorting
   ============================================================ */
function getItemsForTab(tab) {
  if (tab === 'flows') return state.flows;
  if (tab === 'sections') return state.sections;
  return state.screens;
}

function getTypeKey(tab) {
  if (tab === 'flows') return 'flowType';
  if (tab === 'sections') return 'sectionType';
  return 'screenType';
}

function populateFilterOptions() {
  const items = getItemsForTab(state.tab);
  const typeKey = getTypeKey(state.tab);

  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))].sort();
  const types = [...new Set(items.map((i) => i[typeKey]).filter(Boolean))].sort();

  const catSel = document.getElementById('filter-category');
  const typeSel = document.getElementById('filter-type');

  if (catSel) {
    const prev = state.filters.category;
    catSel.innerHTML = `<option value="">All Categories</option>` +
      categories.map((c) => `<option value="${esc(c)}"${c === prev ? ' selected' : ''}>${esc(c)}</option>`).join('');
  }
  if (typeSel) {
    const prev = state.filters.type;
    const label = state.tab === 'flows' ? 'All Flow Types' : state.tab === 'sections' ? 'All Section Types' : 'All Screen Types';
    typeSel.innerHTML = `<option value="">${label}</option>` +
      types.map((t) => `<option value="${esc(t)}"${t === prev ? ' selected' : ''}>${esc(t)}</option>`).join('');
  }
}

function filterAndSort(items, tab) {
  const { q, platform, theme, category, type, sort } = state.filters;
  const typeKey = getTypeKey(tab);
  const query = q.trim().toLowerCase();

  let out = items.filter((item) => {
    if (platform && item.platform && item.platform !== platform) return false;
    if (platform && !item.platform && tab !== 'sections') return false;
    if (theme && item.theme !== theme) return false;
    if (category && item.category !== category) return false;
    if (type && item[typeKey] !== type) return false;
    if (query) {
      const hay = [
        item.title,
        item.app,
        item.category,
        item[typeKey],
        item.summary,
        item.layoutNotes,
        ...(item.tags || []),
        ...(item.elements || []),
        ...(item.patterns || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (sort === 'az') {
    out = [...out].sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
  } else if (sort === 'recent') {
    out = [...out].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  } else {
    out = [...out].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  }

  return out;
}

function hasActiveFilters() {
  const f = state.filters;
  return Boolean(f.q || f.platform || f.theme || f.category || f.type);
}

/* ============================================================
   Rendering Helpers
   ============================================================ */
function renderSkeletons(gridId, count = 6) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.innerHTML = Array.from({ length: count })
    .map(
      () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skeleton-shimmer" style="aspect-ratio:16/10"></div>
        <div style="padding:13px;display:flex;flex-direction:column;gap:8px">
          <div class="skeleton-shimmer" style="height:13px;width:62%;border-radius:4px"></div>
          <div class="skeleton-shimmer" style="height:10px;width:38%;border-radius:4px"></div>
        </div>
      </div>`
    )
    .join('');
}

function renderPaletteDots(palette = []) {
  return (palette || [])
    .slice(0, 4)
    .map((c) => `<span class="palette-dot" style="background:${esc(c)}" title="${esc(c)}"></span>`)
    .join('');
}

function bookmarkSvg(saved) {
  return saved
    ? `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>`
    : `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>`;
}

function renderCardHtml(item, { wide = false } = {}) {
  const key = `${item.kind}:${item.id}`;
  const mode = state.cardModes.get(key) || state.globalPreviewMode;
  const saved = isItemSaved(item.kind, item.id);
  const blueprint = renderBlueprintSvg(item.layout, item.palette, item.theme, item.title, item.app);
  const typeLabel = item.screenType || item.sectionType || item.category || '';
  const hasShot = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(String(item.screenshotUrl || '').trim()) || isExternalHttpUrl(item.screenshotUrl);

  return `
    <article class="card" data-open-kind="${esc(item.kind)}" data-open-id="${esc(item.id)}" tabindex="0" role="button" aria-label="Inspect ${esc(item.title)} from ${esc(item.app)}">
      <div class="card-media${wide ? ' wide' : ''}${mode === 'blueprint' ? ' mode-blueprint' : ''}" data-media-key="${esc(key)}">
        <div class="card-blueprint">${blueprint}</div>
        ${hasShot ? `<img class="card-shot" src="${esc(hasShot && String(item.screenshotUrl).startsWith('data:image/') ? item.screenshotUrl : safeUrl(item.screenshotUrl))}" alt="${esc(item.title)} — ${esc(item.app)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" />` : ''}
        <div class="card-overlay-top">
          <div class="card-mode-toggle" role="group" aria-label="Preview mode">
            <button type="button" class="card-mode-btn${mode === 'live' ? ' active' : ''}" data-card-mode="live" data-key="${esc(key)}">Live</button>
            <button type="button" class="card-mode-btn${mode === 'blueprint' ? ' active' : ''}" data-card-mode="blueprint" data-key="${esc(key)}">Blueprint</button>
          </div>
          ${item.platform ? `<span class="card-platform-tag">${esc(item.platform)}</span>` : ''}
        </div>
      </div>
      <div class="card-footer">
        <div class="card-head">
          <div class="app-avatar" style="background:${esc(avatarColor(item.app, item.palette))}">${esc(monogram(item.app))}</div>
          <div class="card-titles">
            <h3 class="card-title">${esc(item.title)}</h3>
            <div class="card-app">${esc(item.app)} · ${esc(item.category || '')}</div>
          </div>
          <button type="button" class="bookmark-btn${saved ? ' saved' : ''}" data-bookmark-kind="${esc(item.kind)}" data-bookmark-id="${esc(item.id)}" aria-label="${saved ? 'Remove bookmark' : 'Save to collection'}" title="${saved ? 'Saved' : 'Save to collection'}">
            ${bookmarkSvg(saved)}
          </button>
        </div>
        <div class="card-meta-row">
          <div class="badge-group">
            ${item.community ? `<span class="badge badge-community">Community</span>` : ''}
            ${typeLabel ? `<span class="badge">${esc(typeLabel)}</span>` : ''}
            <span class="badge">${esc(item.theme || 'dark')}</span>
          </div>
          <div class="palette-dots">${renderPaletteDots(item.palette)}</div>
        </div>
      </div>
    </article>
  `;
}

function frictionBadge(score = 3) {
  const n = Number(score) || 3;
  if (n <= 3) return `<span class="badge friction-low">Low friction ${n}/10</span>`;
  if (n <= 6) return `<span class="badge friction-mid">Moderate ${n}/10</span>`;
  return `<span class="badge friction-high">High friction ${n}/10</span>`;
}

function renderFlowCardHtml(flow) {
  const saved = isItemSaved('flow', flow.id);
  const steps = Array.isArray(flow.steps) ? flow.steps : [];

  const stripHtml = steps
    .slice(0, 5)
    .map((st) => {
      const bp = renderBlueprintSvg(st.layout || 'hero-saas', flow.palette, flow.theme, st.title, flow.app);
      const hasShot = isExternalHttpUrl(st.screenshotUrl);
      return `
        <div class="flow-mini-step">
          <div class="flow-mini-thumb">
            <span class="flow-mini-num">${esc(st.step)}</span>
            <div class="card-blueprint">${bp}</div>
            ${state.globalPreviewMode === 'live' && hasShot ? `<img class="card-shot" src="${esc(safeUrl(st.screenshotUrl))}" alt="${esc(st.title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" />` : ''}
          </div>
          <span class="flow-mini-label">${esc(st.title)}</span>
        </div>
      `;
    })
    .join('');

  return `
    <article class="card flow-card" data-open-kind="flow" data-open-id="${esc(flow.id)}" tabindex="0" role="button" aria-label="Open flow ${esc(flow.title)}">
      <div class="flow-card-head">
        <div class="card-head" style="flex:1">
          <div class="app-avatar" style="background:${esc(avatarColor(flow.app, flow.palette))}">${esc(monogram(flow.app))}</div>
          <div class="card-titles">
            <h3 class="card-title">${esc(flow.title)}</h3>
            <div class="card-app">${esc(flow.app)} · ${esc(flow.category || '')} · ${esc(flow.platform || 'web')}</div>
          </div>
        </div>
        <button type="button" class="bookmark-btn${saved ? ' saved' : ''}" data-bookmark-kind="flow" data-bookmark-id="${esc(flow.id)}" aria-label="${saved ? 'Remove bookmark' : 'Save flow'}">
          ${bookmarkSvg(saved)}
        </button>
      </div>
      <p class="flow-card-summary">${esc(flow.summary || '')}</p>
      <div class="flow-strip">${stripHtml}</div>
      <div class="card-meta-row">
        <div class="badge-group">
          <span class="badge accent">${esc(flow.stepCount || steps.length)} steps</span>
          ${frictionBadge(flow.frictionScore)}
          <span class="badge">${esc(flow.flowType || '')}</span>
        </div>
        <div class="palette-dots">${renderPaletteDots(flow.palette)}</div>
      </div>
    </article>
  `;
}

function wireImages(container) {
  container.querySelectorAll('img.card-shot').forEach((img) => {
    const onLoad = () => img.classList.add('loaded');
    const onErr = () => img.remove();
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add('loaded');
    } else {
      img.addEventListener('load', onLoad, { once: true });
      img.addEventListener('error', onErr, { once: true });
    }
  });
}

function renderGallery(tab) {
  const gridId = tab === 'flows' ? 'grid-flows' : tab === 'sections' ? 'grid-sections' : 'grid-screens';
  const grid = document.getElementById(gridId);
  if (!grid) return;

  const source = getItemsForTab(tab);
  const filtered = filterAndSort(source, tab);

  const countBadge = document.getElementById('results-count');
  if (countBadge) {
    countBadge.textContent = `${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`;
  }
  const clearBtn = document.getElementById('clear-filters-btn');
  if (clearBtn) clearBtn.classList.toggle('hidden', !hasActiveFilters());

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No matching ${esc(tab)}</h3>
        <p>Try broadening your search or clearing active filters.</p>
        <button type="button" class="primary-btn" id="empty-reset-btn">Clear Filters</button>
      </div>
    `;
    const btn = document.getElementById('empty-reset-btn');
    if (btn) btn.addEventListener('click', resetFilters);
    return;
  }

  if (tab === 'flows') {
    grid.innerHTML = filtered.map(renderFlowCardHtml).join('');
  } else {
    grid.innerHTML = filtered.map((it) => renderCardHtml(it, { wide: tab === 'sections' })).join('');
  }
  wireImages(grid);
}

/* ============================================================
   Screen / Section Inspector Modal
   ============================================================ */
function openInspector(item) {
  if (!item) return;
  state.inspector.item = item;
  state.inspector.mode = state.cardModes.get(`${item.kind}:${item.id}`) || state.globalPreviewMode;
  renderInspectorModal();
  const dialog = document.getElementById('inspector-dialog');
  if (dialog && !dialog.open) dialog.showModal();
}

function renderInspectorModal() {
  const item = state.inspector.item;
  if (!item) return;

  document.getElementById('inspector-dialog-title').textContent = item.title;
  document.getElementById('insp-app-row').innerHTML = `
    <span class="app-avatar" style="width:18px;height:18px;font-size:10px;border-radius:5px;background:${esc(avatarColor(item.app, item.palette))}">${esc(monogram(item.app))}</span>
    <strong>${esc(item.app)}</strong>
    <span>·</span>
    <span>${esc(item.category || '')}</span>
    <span>·</span>
    <span>${esc(item.screenType || item.sectionType || '')}</span>
  `;

  const liveLink = document.getElementById('insp-live-link');
  const href = safeUrl(item.sourceUrl || item.appUrl);
  liveLink.href = href;
  liveLink.classList.toggle('hidden', href === '#');

  // Switcher active state
  document.querySelectorAll('#insp-preview-switch [data-insp-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.inspMode === state.inspector.mode);
  });

  // Preview stage
  const stage = document.getElementById('insp-stage');
  const bp = renderBlueprintSvg(item.layout, item.palette, item.theme, item.title, item.app);
  const hasShot = isExternalHttpUrl(item.screenshotUrl);
  stage.className = `inspector-stage${state.inspector.mode === 'blueprint' ? ' mode-blueprint' : ''}`;
  stage.innerHTML = `
    <div class="card-blueprint">${bp}</div>
    ${hasShot ? `<img class="card-shot" src="${esc(safeUrl(item.screenshotUrl))}" alt="${esc(item.title)}" referrerpolicy="no-referrer" />` : ''}
  `;
  wireImages(stage);

  document.getElementById('insp-dimensions').textContent =
    item.platform === 'ios' || item.platform === 'android'
      ? `${item.platform.toUpperCase()} · Mobile Reference`
      : `Web · 1200×800`;

  const notesEl = document.getElementById('insp-layout-notes');
  notesEl.innerHTML = `<strong>Layout Notes:</strong> ${esc(item.layoutNotes || item.summary || 'Curated production interface pattern.')}`;

  // Right Details Pane
  const comments = getCommentsForTarget(item.kind, item.id);
  const tokensText = formatTokens(item, state.inspector.tokenFormat);
  const collectionOptions = state.collections.length
    ? state.collections.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')
    : `<option value="">Create a collection first…</option>`;

  const details = document.getElementById('insp-details');
  details.innerHTML = `
    ${Array.isArray(item.uxTakeaways) && item.uxTakeaways.length ? `
      <section class="detail-section">
        <h3>UX Takeaways</h3>
        <ul class="takeaways-list">
          ${item.uxTakeaways.map((t) => `<li>${esc(t)}</li>`).join('')}
        </ul>
      </section>` : ''}

    ${Array.isArray(item.palette) && item.palette.length ? `
      <section class="detail-section">
        <h3>Color Palette (click to copy)</h3>
        <div class="swatch-grid">
          ${item.palette
            .map(
              (hex) => `
              <button type="button" class="swatch-btn" data-copy-hex="${esc(hex)}">
                <span class="swatch-color" style="background:${esc(hex)}"></span>
                <span>${esc(hex)}</span>
              </button>`
            )
            .join('')}
        </div>
      </section>` : ''}

    <section class="detail-section">
      <div class="token-tabs-bar">
        <h3 style="margin:0">Design Tokens</h3>
        <div class="btn-row">
          <div class="segmented" id="insp-token-tabs">
            <button type="button" class="seg-btn${state.inspector.tokenFormat === 'css' ? ' active' : ''}" data-tok-fmt="css">CSS</button>
            <button type="button" class="seg-btn${state.inspector.tokenFormat === 'json' ? ' active' : ''}" data-tok-fmt="json">JSON</button>
            <button type="button" class="seg-btn${state.inspector.tokenFormat === 'tailwind' ? ' active' : ''}" data-tok-fmt="tailwind">Tailwind</button>
          </div>
          <button type="button" class="ghost-btn sm" id="insp-copy-tokens-btn">Copy</button>
        </div>
      </div>
      <pre class="token-code"><code>${esc(tokensText)}</code></pre>
    </section>

    ${Array.isArray(item.elements) && item.elements.length ? `
      <section class="detail-section">
        <h3>UI Elements</h3>
        <div class="tag-list">${item.elements.map((e) => `<span class="badge">${esc(e)}</span>`).join('')}</div>
      </section>` : ''}

    ${Array.isArray(item.patterns) && item.patterns.length ? `
      <section class="detail-section">
        <h3>UX Patterns</h3>
        <div class="tag-list">${item.patterns.map((p) => `<span class="badge accent">${esc(p)}</span>`).join('')}</div>
      </section>` : ''}

    ${Array.isArray(item.tags) && item.tags.length ? `
      <section class="detail-section">
        <h3>Tags</h3>
        <div class="tag-list">${item.tags.map((t) => `<span class="badge">#${esc(t)}</span>`).join('')}</div>
      </section>` : ''}

    <section class="detail-section">
      <h3>Save to Collection</h3>
      <div class="save-row">
        <label class="select-pill flex-1">
          <select id="insp-save-select" aria-label="Choose collection">${collectionOptions}</select>
        </label>
        <button type="button" class="primary-btn sm" id="insp-save-btn">Save</button>
      </div>
    </section>

    <section class="detail-section">
      <h3>Critique Comments (${comments.length})</h3>
      <div class="comments-list">
        ${comments.length
          ? comments
              .map(
                (cm) => `
                <div class="comment-item">
                  <div class="comment-meta">
                    <span class="comment-author">${esc(cm.author)} · <span style="font-weight:400">${esc(cm.collectionName)}</span></span>
                    <span>${esc(formatDate(cm.createdAt))}</span>
                  </div>
                  <p class="comment-text">${esc(cm.text)}</p>
                </div>`
              )
              .join('')
          : `<p style="margin:0;font-size:12.5px;color:var(--muted)">No comments yet. Add a UX critique note below.</p>`}
      </div>
      <form class="comment-form" id="insp-comment-form">
        <input type="text" id="insp-comment-author" placeholder="Your name (optional)" maxlength="40" />
        <textarea id="insp-comment-text" rows="2" placeholder="Share a design note or takeaway…" required maxlength="400"></textarea>
        <div style="display:flex;justify-content:flex-end">
          <button type="submit" class="ghost-btn sm">Post Comment</button>
        </div>
      </form>
    </section>
  `;

  // Wire detail interactions
  details.querySelectorAll('[data-copy-hex]').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copyHex, `Copied ${btn.dataset.copyHex}`));
  });

  details.querySelectorAll('[data-tok-fmt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.inspector.tokenFormat = btn.dataset.tokFmt;
      renderInspectorModal();
    });
  });

  document.getElementById('insp-copy-tokens-btn')?.addEventListener('click', () => {
    copyText(tokensText, `Copied ${state.inspector.tokenFormat.toUpperCase()} tokens`);
  });

  document.getElementById('insp-save-btn')?.addEventListener('click', async () => {
    const colId = document.getElementById('insp-save-select')?.value;
    if (!colId) {
      openCreateCollectionDialog();
      return;
    }
    await saveItemToCollection(colId, item.kind, item.id);
    renderInspectorModal();
  });

  document.getElementById('insp-comment-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const author = document.getElementById('insp-comment-author')?.value.trim();
    const text = document.getElementById('insp-comment-text')?.value.trim();
    if (!text) return;
    const colId = document.getElementById('insp-save-select')?.value || state.collections[0]?.id;
    if (!colId) {
      showToast('Create a collection first to store comments');
      return;
    }
    await submitComment(colId, item.kind, item.id, author, text);
    renderInspectorModal();
  });
}

/* ============================================================
   Interactive Flow Step Timeline Modal
   ============================================================ */
function openFlowModal(flow) {
  if (!flow) return;
  state.flowModal.flow = flow;
  state.flowModal.stepIdx = 0;
  state.flowModal.mode = state.globalPreviewMode;
  renderFlowModal();
  const dialog = document.getElementById('flow-dialog');
  if (dialog && !dialog.open) dialog.showModal();
}

function renderFlowModal() {
  const { flow, stepIdx, mode } = state.flowModal;
  if (!flow) return;
  const steps = Array.isArray(flow.steps) ? flow.steps : [];
  const step = steps[stepIdx] || steps[0];

  document.getElementById('flow-dialog-title').textContent = flow.title;
  document.getElementById('flow-app-row').innerHTML = `
    <span class="app-avatar" style="width:18px;height:18px;font-size:10px;border-radius:5px;background:${esc(avatarColor(flow.app, flow.palette))}">${esc(monogram(flow.app))}</span>
    <strong>${esc(flow.app)}</strong>
    <span>·</span>
    <span>${esc(flow.stepCount || steps.length)} steps</span>
    <span>·</span>
    ${frictionBadge(flow.frictionScore)}
  `;

  document.querySelectorAll('#flow-preview-switch [data-flow-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.flowMode === mode);
  });

  const body = document.getElementById('flow-modal-body');
  if (!step) {
    body.innerHTML = `<p style="color:var(--muted)">No steps recorded for this flow.</p>`;
    return;
  }

  const railHtml = steps
    .map((s, idx) => {
      const bp = renderBlueprintSvg(s.layout || 'hero-saas', flow.palette, flow.theme, s.title, flow.app);
      const hasShot = isExternalHttpUrl(s.screenshotUrl);
      return `
        <button type="button" class="timeline-step-btn${idx === stepIdx ? ' active' : ''}" data-flow-step-idx="${idx}">
          <div class="timeline-step-thumb" style="position:relative">
            <span class="flow-mini-num">${esc(s.step)}</span>
            <div class="card-blueprint">${bp}</div>
            ${mode === 'live' && hasShot ? `<img class="card-shot" src="${esc(safeUrl(s.screenshotUrl))}" alt="${esc(s.title)}" referrerpolicy="no-referrer" />` : ''}
          </div>
          <div class="timeline-step-title">${esc(s.step)}. ${esc(s.title)}</div>
          <span style="font-size:11px;color:var(--muted)">${esc(s.screenType || '')}</span>
        </button>
      `;
    })
    .join('');

  const mainBp = renderBlueprintSvg(step.layout || 'hero-saas', flow.palette, flow.theme, step.title, flow.app);
  const mainHasShot = isExternalHttpUrl(step.screenshotUrl);
  const stepHref = safeUrl(step.url || flow.appUrl);

  body.innerHTML = `
    <div class="flow-timeline-rail" role="tablist" aria-label="Flow steps">${railHtml}</div>

    <div class="flow-active-grid">
      <div class="inspector-stage${mode === 'blueprint' ? ' mode-blueprint' : ''}">
        <div class="card-blueprint">${mainBp}</div>
        ${mainHasShot ? `<img class="card-shot" src="${esc(safeUrl(step.screenshotUrl))}" alt="${esc(step.title)}" referrerpolicy="no-referrer" />` : ''}
      </div>

      <div style="display:flex;flex-direction:column;gap:14px">
        <div>
          <div style="font-size:11.5px;font-weight:600;color:var(--accent);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:4px">
            Step ${esc(step.step)} of ${esc(steps.length)} · ${esc(step.screenType || '')}
          </div>
          <h3 style="margin:0 0 8px;font-size:19px;letter-spacing:-0.02em">${esc(step.title)}</h3>
          <p style="margin:0;font-size:13.5px;line-height:1.55;color:var(--ink-secondary)">${esc(step.description || '')}</p>
        </div>

        ${step.tip ? `<div class="tip-box"><strong>UX Tip:</strong> ${esc(step.tip)}</div>` : ''}

        ${Array.isArray(step.uiElements) && step.uiElements.length ? `
          <div class="detail-section">
            <h3>UI Elements</h3>
            <div class="tag-list">${step.uiElements.map((e) => `<span class="badge">${esc(e)}</span>`).join('')}</div>
          </div>` : ''}

        <div class="btn-row" style="flex-wrap:wrap">
          <button type="button" class="ghost-btn sm" id="flow-prev-step" ${stepIdx === 0 ? 'disabled' : ''}>← Prev</button>
          <button type="button" class="primary-btn sm" id="flow-next-step" ${stepIdx >= steps.length - 1 ? 'disabled' : ''}>Next →</button>
          ${stepHref !== '#' ? `<a href="${esc(stepHref)}" target="_blank" rel="noopener noreferrer" class="ghost-btn sm">Open Live Step ↗</a>` : ''}
        </div>
      </div>
    </div>

    ${Array.isArray(flow.uxTakeaways) && flow.uxTakeaways.length ? `
      <section class="panel-card">
        <h3>Flow UX Takeaways</h3>
        <ul class="takeaways-list">${flow.uxTakeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </section>` : ''}
  `;

  wireImages(body);

  body.querySelectorAll('[data-flow-step-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.flowModal.stepIdx = Number(btn.dataset.flowStepIdx) || 0;
      renderFlowModal();
    });
  });

  document.getElementById('flow-prev-step')?.addEventListener('click', () => {
    if (state.flowModal.stepIdx > 0) {
      state.flowModal.stepIdx -= 1;
      renderFlowModal();
    }
  });
  document.getElementById('flow-next-step')?.addEventListener('click', () => {
    if (state.flowModal.stepIdx < steps.length - 1) {
      state.flowModal.stepIdx += 1;
      renderFlowModal();
    }
  });
}

/* ============================================================
   Live URL Inspector
   ============================================================ */
async function runLiveInspect(rawUrl) {
  let url = String(rawUrl || '').trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

  const input = document.getElementById('inspect-url-input');
  if (input) input.value = url;

  const btn = document.getElementById('inspect-submit-btn');
  const results = document.getElementById('inspect-results');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Inspecting…';
  }
  results.innerHTML = `
    <div class="panel-card" style="text-align:center;padding:48px">
      <p style="margin:0;color:var(--muted)">Fetching live DOM, screenshots, typography, and color tokens for <code>${esc(url)}</code>…</p>
    </div>
  `;

  try {
    const data = await apiFetch(`/api/inspect?url=${encodeURIComponent(url)}`);
    const palette = Array.isArray(data.palette) ? data.palette : [];
    const fonts = Array.isArray(data.fonts) ? data.fonts : [];
    const headings = Array.isArray(data.headings) ? data.headings : [];
    const cssTokens = data.cssTokens || ':root {\n  /* No tokens extracted */\n}';

    results.innerHTML = `
      <div class="inspect-grid">
        <div class="panel-card" style="display:flex;flex-direction:column;gap:16px">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap">
            <div>
              <h2 style="margin:0 0 4px;font-size:20px;letter-spacing:-0.02em">${esc(data.title || url)}</h2>
              <p style="margin:0;font-size:13px;color:var(--muted)">${esc(data.description || 'No meta description found.')}</p>
            </div>
            <a href="${esc(safeUrl(data.finalUrl || url))}" target="_blank" rel="noopener noreferrer" class="ghost-btn sm">Visit Site ↗</a>
          </div>
          <div class="inspect-shots">
            <div class="shot-frame">
              <div class="shot-frame-bar"><span>Desktop</span><span>1200×800</span></div>
              <img src="${esc(safeUrl(data.screenshotUrl))}" alt="Desktop screenshot of ${esc(data.title || url)}" referrerpolicy="no-referrer" />
            </div>
            <div class="shot-frame">
              <div class="shot-frame-bar"><span>Mobile</span><span>390px</span></div>
              <img src="${esc(safeUrl(data.screenshotMobileUrl || data.screenshotUrl))}" alt="Mobile screenshot of ${esc(data.title || url)}" referrerpolicy="no-referrer" />
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="panel-card">
            <h3>Extracted Palette</h3>
            ${palette.length
              ? `<div class="swatch-grid">${palette
                  .map(
                    (c) => `<button type="button" class="swatch-btn" data-copy-hex="${esc(c)}"><span class="swatch-color" style="background:${esc(c)}"></span><span>${esc(c)}</span></button>`
                  )
                  .join('')}</div>`
              : `<p style="margin:0;font-size:13px;color:var(--muted)">No dominant colors detected.</p>`}
          </div>

          <div class="panel-card">
            <h3>Detected Fonts</h3>
            ${fonts.length
              ? `<div class="font-chips">${fonts.map((f) => `<span class="font-chip">${esc(f)}</span>`).join('')}</div>`
              : `<p style="margin:0;font-size:13px;color:var(--muted)">Default system typography.</p>`}
          </div>

          <div class="panel-card">
            <h3>Heading Outline</h3>
            ${headings.length
              ? `<ul class="headings-list">${headings
                  .slice(0, 12)
                  .map((h) => `<li><span class="heading-lvl">H${esc(h.level)}</span><span>${esc(h.text)}</span></li>`)
                  .join('')}</ul>`
              : `<p style="margin:0;font-size:13px;color:var(--muted)">No semantic headings found.</p>`}
          </div>
        </div>

        <div class="panel-card" style="grid-column:1 / -1">
          <div class="token-tabs-bar">
            <h3 style="margin:0">Generated :root CSS Design Tokens</h3>
            <button type="button" class="ghost-btn sm" id="inspect-copy-tokens-btn">Copy CSS</button>
          </div>
          <pre class="token-code"><code>${esc(cssTokens)}</code></pre>
        </div>
      </div>
    `;

    results.querySelectorAll('[data-copy-hex]').forEach((b) => {
      b.addEventListener('click', () => copyText(b.dataset.copyHex, `Copied ${b.dataset.copyHex}`));
    });
    document.getElementById('inspect-copy-tokens-btn')?.addEventListener('click', () => {
      copyText(cssTokens, 'Copied :root CSS tokens');
    });
  } catch (err) {
    results.innerHTML = `
      <div class="empty-state">
        <h3>Could not inspect URL</h3>
        <p>${esc(err.message || 'The target site may be unreachable or blocking automated inspection.')}</p>
      </div>
    `;
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Inspect URL';
    }
  }
}

/* ============================================================
   Collections View
   ============================================================ */
function renderCollections() {
  const layout = document.getElementById('collections-layout');
  if (!layout) return;

  if (!state.collections.length) {
    layout.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1">
        <h3>No collections yet</h3>
        <p>Create your first collection to organize favorite screens, flows, and sections.</p>
        <button type="button" class="primary-btn" id="empty-create-col-btn">+ New Collection</button>
      </div>
    `;
    document.getElementById('empty-create-col-btn')?.addEventListener('click', openCreateCollectionDialog);
    return;
  }

  const active = state.collections.find((c) => c.id === state.activeCollectionId) || state.collections[0];
  state.activeCollectionId = active.id;
  const allMap = getAllItemsMap();
  const savedItems = (active.items || []).map((ref) => allMap.get(`${ref.kind}:${ref.id}`)).filter(Boolean);
  const comments = active.comments || [];

  layout.innerHTML = `
    <div class="collection-list" role="tablist" aria-label="Collections list">
      ${state.collections
        .map(
          (c) => `
          <button type="button" class="collection-nav-item${c.id === active.id ? ' active' : ''}" data-col-id="${esc(c.id)}">
            <div class="collection-nav-title">${esc(c.name)}</div>
            <div class="collection-nav-meta">${esc((c.items || []).length)} items · ${esc((c.comments || []).length)} comments</div>
          </button>`
        )
        .join('')}
    </div>

    <div class="collection-detail">
      <div class="collection-detail-head">
        <div>
          <h2>${esc(active.name)}</h2>
          <p class="subtitle" style="font-size:13.5px">${esc(active.description || 'Curated UI references')}</p>
        </div>
        <button type="button" class="ghost-btn sm" id="delete-col-btn" style="color:var(--danger);border-color:rgba(239,68,68,0.28)">Delete Collection</button>
      </div>

      <div>
        <h3 style="margin:0 0 12px;font-size:11.5px;text-transform:uppercase;letter-spacing:0.08em;color:var(--muted)">Saved Items (${savedItems.length})</h3>
        ${savedItems.length
          ? `<div class="collection-items-grid">${savedItems
              .map((item) =>
                item.kind === 'flow' ? renderFlowCardHtml(item) : renderCardHtml(item)
              )
              .join('')}</div>`
          : `<p style="margin:0;font-size:13px;color:var(--muted)">No items saved in this collection yet. Click the bookmark icon on any screen, flow, or section.</p>`}
      </div>

      <div style="border-top:1px solid var(--border);padding-top:18px">
        <h3 style="margin:0 0 12px;font-size:11.5px;text-transform:uppercase;letter-spacing:0.08em;color:var(--muted)">Collection Notes &amp; Comments (${comments.length})</h3>
        <div class="comments-list">
          ${comments.length
            ? comments
                .map(
                  (cm) => `
                  <div class="comment-item">
                    <div class="comment-meta">
                      <span class="comment-author">${esc(cm.author)}</span>
                      <span>${esc(formatDate(cm.createdAt))}</span>
                    </div>
                    <p class="comment-text">${esc(cm.text)}</p>
                  </div>`
                )
                .join('')
            : `<p style="margin:0;font-size:12.5px;color:var(--muted)">Start the critique thread below.</p>`}
        </div>
        <form class="comment-form" id="col-comment-form">
          <input type="text" id="col-comment-author" placeholder="Your name (optional)" maxlength="40" />
          <textarea id="col-comment-text" rows="2" placeholder="Add a critique note for this collection…" required maxlength="400"></textarea>
          <div style="display:flex;justify-content:flex-end">
            <button type="submit" class="primary-btn sm">Add Note</button>
          </div>
        </form>
      </div>
    </div>
  `;

  wireImages(layout);

  layout.querySelectorAll('[data-col-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCollectionId = btn.dataset.colId;
      renderCollections();
    });
  });

  document.getElementById('delete-col-btn')?.addEventListener('click', async () => {
    if (!confirm(`Delete collection "${active.name}"?`)) return;
    try {
      await apiFetch(`/api/collections?id=${encodeURIComponent(active.id)}`, { method: 'DELETE' });
    } catch {
      // Fallback deletion
    }
    state.collections = state.collections.filter((c) => c.id !== active.id);
    state.activeCollectionId = state.collections[0]?.id || null;
    updateCounts();
    renderCollections();
    showToast('Collection deleted');
  });

  document.getElementById('col-comment-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const author = document.getElementById('col-comment-author')?.value.trim();
    const text = document.getElementById('col-comment-text')?.value.trim();
    if (!text) return;
    await submitComment(active.id, 'collection', active.id, author, text);
    renderCollections();
  });
}

function openCreateCollectionDialog() {
  const dialog = document.getElementById('collection-dialog');
  const form = document.getElementById('collection-form');
  if (form) form.reset();
  if (dialog && !dialog.open) dialog.showModal();
  document.getElementById('collection-name-input')?.focus();
}

/* ============================================================
   API & MCP & Agent Skill View
   ============================================================ */
function initApiDocs() {
  const origin = window.location.origin;
  const baseEl = document.getElementById('api-base-url');
  if (baseEl) baseEl.textContent = origin;

  const remoteMcp = document.getElementById('snippet-remote-mcp');
  if (remoteMcp) {
    remoteMcp.textContent = JSON.stringify(
      {
        mcpServers: {
          openbin: {
            url: `${origin}/api/mcp`,
          },
        },
      },
      null,
      2
    );
  }

  const localMcp = document.getElementById('snippet-local-mcp');
  if (localMcp) {
    localMcp.textContent = JSON.stringify(
      {
        mcpServers: {
          openbin: {
            command: 'node',
            args: ['./mcp-server.mjs'],
            env: {
              OPENBIN_BASE_URL: origin,
            },
          },
        },
      },
      null,
      2
    );
  }

  const curl = document.getElementById('snippet-curl');
  if (curl) {
    curl.textContent = `# Search curated UI references
curl "${origin}/api/search?q=pricing"

# List screens, flows, or sections
curl "${origin}/api/screens?platform=web&theme=dark&limit=12"
curl "${origin}/api/flows?limit=6"
curl "${origin}/api/sections?type=Hero"

# Inspect ANY live website (0 API keys)
curl "${origin}/api/inspect?url=https://linear.app"

# Export design tokens & OpenAPI schema
curl "${origin}/api/tokens?format=css"
curl "${origin}/api/openapi.json"`;
  }

  document.getElementById('copy-base-url-btn')?.addEventListener('click', () => copyText(origin, 'Copied base URL'));

  document.querySelectorAll('.copy-snippet-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (target) copyText(target.textContent, 'Copied snippet');
    });
  });

  // Mini API Explorer
  const select = document.getElementById('explorer-endpoint');
  const customInput = document.getElementById('explorer-custom-path');
  const outputCode = document.getElementById('explorer-output-code');
  const statusEl = document.getElementById('explorer-status');

  if (select && customInput) {
    customInput.value = select.value;
    select.addEventListener('change', () => {
      customInput.value = select.value;
    });
  }

  document.getElementById('explorer-try-btn')?.addEventListener('click', async () => {
    const path = (customInput?.value || select?.value || '/api/screens?limit=6').trim();
    const safePath = path.startsWith('/') ? path : `/${path}`;
    const start = performance.now();
    if (statusEl) {
      statusEl.className = 'explorer-status';
      statusEl.textContent = 'Loading…';
    }
    try {
      const res = await fetch(safePath);
      const ms = Math.round(performance.now() - start);
      const text = await res.text();
      let pretty = text;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // leave plain text (e.g. CSS tokens)
      }
      if (outputCode) outputCode.textContent = pretty.slice(0, 18000);
      if (statusEl) {
        statusEl.className = `explorer-status ${res.ok ? 'ok' : 'err'}`;
        statusEl.textContent = `${res.status} · ${ms} ms`;
      }
    } catch (err) {
      if (outputCode) outputCode.textContent = `// Error: ${err.message}`;
      if (statusEl) {
        statusEl.className = 'explorer-status err';
        statusEl.textContent = 'Error';
      }
    }
  });

  document.getElementById('explorer-copy-btn')?.addEventListener('click', () => {
    copyText(outputCode?.textContent || '', 'Copied response');
  });
}

/* ============================================================
   Navigation & View Switching
   ============================================================ */
const VALID_TABS = ['screens', 'flows', 'sections', 'inspector', 'collections', 'community', 'api'];

let communityApi = null;

function switchTab(tab, pushHash = true) {
  const next = VALID_TABS.includes(tab) ? tab : 'screens';
  state.tab = next;

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const act = btn.dataset.tab === next;
    btn.classList.toggle('active', act);
    btn.setAttribute('aria-selected', String(act));
  });

  VALID_TABS.forEach((t) => {
    const view = document.getElementById(`view-${t}`);
    if (view) {
      view.hidden = t !== next;
      view.classList.toggle('active', t === next);
    }
  });

  const filterRibbon = document.getElementById('filter-ribbon');
  if (filterRibbon) {
    filterRibbon.classList.toggle('hidden', !['screens', 'flows', 'sections'].includes(next));
  }

  if (pushHash && window.location.hash !== `#${next}`) {
    history.replaceState(null, '', `#${next}`);
  }

  populateFilterOptions();
  renderActiveView();
}

function renderActiveView() {
  if (state.tab === 'screens' || state.tab === 'flows' || state.tab === 'sections') {
    renderGallery(state.tab);
  } else if (state.tab === 'collections') {
    renderCollections();
  } else if (state.tab === 'community') {
    communityApi?.refreshCounts();
  }
}

function resetFilters() {
  state.filters = { q: '', platform: '', theme: '', category: '', type: '', sort: 'popular' };
  const searchEl = document.getElementById('global-search');
  if (searchEl) searchEl.value = '';
  document.getElementById('filter-category').value = '';
  document.getElementById('filter-type').value = '';
  document.getElementById('filter-sort').value = 'popular';
  document.querySelectorAll('#filter-platform .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.platform === ''));
  document.querySelectorAll('#filter-theme .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.themeFilter === ''));
  renderActiveView();
}

/* ============================================================
   Global Event Delegation & Bootstrapping
   ============================================================ */
function wireEvents() {
  // Tabs
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.getElementById('brand-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('screens');
  });
  document.getElementById('zero-key-pill')?.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('api');
  });

  // Search + Cmd/Ctrl+K or / shortcut
  const searchEl = document.getElementById('global-search');
  searchEl?.addEventListener(
    'input',
    debounce(() => {
      state.filters.q = searchEl.value;
      if (!['screens', 'flows', 'sections'].includes(state.tab)) {
        switchTab('screens');
      } else {
        renderActiveView();
      }
    }, 150)
  );

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchEl?.focus();
      searchEl?.select();
    } else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
      e.preventDefault();
      searchEl?.focus();
    }
  });

  // Filters
  document.querySelectorAll('#filter-platform .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filters.platform = btn.dataset.platform || '';
      document.querySelectorAll('#filter-platform .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderActiveView();
    });
  });

  document.querySelectorAll('#filter-theme .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filters.theme = btn.dataset.themeFilter || '';
      document.querySelectorAll('#filter-theme .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderActiveView();
    });
  });

  document.getElementById('filter-category')?.addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    renderActiveView();
  });

  document.getElementById('filter-type')?.addEventListener('change', (e) => {
    state.filters.type = e.target.value;
    renderActiveView();
  });

  document.getElementById('filter-sort')?.addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    renderActiveView();
  });

  document.querySelectorAll('#global-preview-mode .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.globalPreviewMode = btn.dataset.mode || 'live';
      state.cardModes.clear();
      document.querySelectorAll('#global-preview-mode .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderActiveView();
    });
  });

  document.getElementById('clear-filters-btn')?.addEventListener('click', resetFilters);

  // Delegated Card Actions (Open modal, Toggle Blueprint/Live, Bookmark)
  document.getElementById('main-content')?.addEventListener('click', (e) => {
    const modeBtn = e.target.closest('[data-card-mode]');
    if (modeBtn) {
      e.stopPropagation();
      const key = modeBtn.dataset.key;
      const mode = modeBtn.dataset.cardMode;
      state.cardModes.set(key, mode);
      const media = modeBtn.closest('.card-media');
      if (media) {
        media.classList.toggle('mode-blueprint', mode === 'blueprint');
        media.querySelectorAll('.card-mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.cardMode === mode));
      }
      return;
    }

    const bmBtn = e.target.closest('[data-bookmark-id]');
    if (bmBtn) {
      e.stopPropagation();
      toggleQuickBookmark(bmBtn.dataset.bookmarkKind, bmBtn.dataset.bookmarkId);
      return;
    }

    const card = e.target.closest('[data-open-id]');
    if (card) {
      const kind = card.dataset.openKind;
      const id = card.dataset.openId;
      const item = getAllItemsMap().get(`${kind}:${id}`);
      if (!item) return;
      if (kind === 'flow') {
        openFlowModal(item);
      } else {
        openInspector(item);
      }
    }
  });

  document.getElementById('main-content')?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('[data-open-id]');
    if (card && e.target === card) {
      e.preventDefault();
      card.click();
    }
  });

  // Live Inspector Form & Quick Chips
  document.getElementById('inspect-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    runLiveInspect(document.getElementById('inspect-url-input')?.value);
  });

  document.querySelectorAll('[data-inspect-url]').forEach((chip) => {
    chip.addEventListener('click', () => runLiveInspect(chip.dataset.inspectUrl));
  });

  // Inspector Modal Controls
  const inspDialog = document.getElementById('inspector-dialog');
  setupDialog(inspDialog);
  document.getElementById('insp-close-btn')?.addEventListener('click', () => closeTopLayer(inspDialog));
  document.querySelectorAll('#insp-preview-switch [data-insp-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.inspector.mode = btn.dataset.inspMode;
      renderInspectorModal();
    });
  });

  // Flow Modal Controls
  const flowDialog = document.getElementById('flow-dialog');
  setupDialog(flowDialog);
  document.getElementById('flow-close-btn')?.addEventListener('click', () => closeTopLayer(flowDialog));
  document.querySelectorAll('#flow-preview-switch [data-flow-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.flowModal.mode = btn.dataset.flowMode;
      renderFlowModal();
    });
  });

  // Collection Create Dialog
  const colDialog = document.getElementById('collection-dialog');
  setupDialog(colDialog);
  document.getElementById('new-collection-btn')?.addEventListener('click', openCreateCollectionDialog);
  document.getElementById('collection-close-btn')?.addEventListener('click', () => closeTopLayer(colDialog));
  document.getElementById('collection-cancel-btn')?.addEventListener('click', () => closeTopLayer(colDialog));
  document.getElementById('collection-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('collection-name-input')?.value.trim();
    const description = document.getElementById('collection-desc-input')?.value.trim();
    if (!name) return;
    try {
      const created = await apiFetch('/api/collections', {
        method: 'POST',
        body: JSON.stringify({ name, description }),
      });
      await loadCollections();
      if (created?.id) state.activeCollectionId = created.id;
      if (created?.collection?.id) state.activeCollectionId = created.collection.id;
      showToast(`Created "${name}"`);
    } catch {
      const localCol = {
        id: `col-${Date.now()}`,
        name,
        description: description || '',
        items: [],
        comments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      state.collections.unshift(localCol);
      state.activeCollectionId = localCol.id;
      updateCounts();
      showToast(`Created "${name}"`);
    }
    await closeTopLayer(colDialog);
    renderCollections();
  });

  // Hash navigation sync
  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace(/^#/, '');
    if (VALID_TABS.includes(h)) switchTab(h, false);
  });
}

function init() {
  initTheme();
  wireEvents();
  initApiDocs();
  communityApi = initCommunity({
    apiFetch,
    showToast,
    esc,
    safeUrl,
    renderBlueprintSvg,
    onApproved: async () => {
      await loadLibraryData();
    }
  });
  const initialHash = window.location.hash.replace(/^#/, '');
  if (VALID_TABS.includes(initialHash)) {
    switchTab(initialHash, false);
  }
  loadLibraryData();
}

init();
