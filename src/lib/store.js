import fs from 'node:fs';
import crypto from 'node:crypto';
import { SCREENS, FLOWS, SECTIONS } from '../data/index.js';

const STORE_PATH = process.env.OPENBIN_STORE_PATH || '/tmp/openbin-store.json';

function makeStarterCollections() {
  const now = '2026-12-01T00:00:00.000Z';
  const pickIds = (arr, predicate, fallbackCount = 2) => {
    const matched = arr.filter(predicate).slice(0, 4).map((x) => x.id);
    if (matched.length > 0) return matched;
    return arr.slice(0, fallbackCount).map((x) => x.id);
  };

  const pricingScreenIds = pickIds(SCREENS, (s) => /pricing|paywall|billing/i.test(`${s.screenType} ${s.title}`));
  const pricingSectionIds = pickIds(SECTIONS, (s) => /pricing|comparison|faq/i.test(`${s.sectionType} ${s.title}`));
  const pricingFlowIds = pickIds(FLOWS, (f) => /pricing|checkout|upgrade/i.test(`${f.flowType} ${f.title}`), 1);

  const darkDevScreenIds = pickIds(SCREENS, (s) => s.theme === 'dark' && /dev|ai|dashboard|docs|command/i.test(`${s.category} ${s.screenType} ${s.title}`));
  const darkDevSectionIds = pickIds(SECTIONS, (s) => s.theme === 'dark', 2);

  return [
    {
      id: 'col-saas-pricing',
      name: 'SaaS Pricing Patterns',
      description: 'High-converting pricing pages, comparison tables, and upgrade flows from leading SaaS apps.',
      items: [
        ...pricingScreenIds.map((id) => ({ kind: 'screen', id, addedAt: now, note: 'Strong tier hierarchy and CTA clarity.' })),
        ...pricingSectionIds.slice(0, 2).map((id) => ({ kind: 'section', id, addedAt: now, note: 'Clean toggle and feature matrix.' })),
        ...pricingFlowIds.slice(0, 1).map((id) => ({ kind: 'flow', id, addedAt: now, note: 'Low-friction path to checkout.' }))
      ],
      comments: [
        {
          id: 'cmt-starter-1',
          targetType: 'collection',
          targetId: 'col-saas-pricing',
          author: 'OpenBin Curators',
          text: 'Notice how top SaaS apps highlight the middle tier with subtle border elevation instead of loud gradients.',
          createdAt: now
        }
      ],
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'col-dark-dev-tools',
      name: 'Dark-Mode Dev Tools',
      description: 'Crisp obsidian surfaces, hairline borders, and monospace typography inspired by modern developer tools.',
      items: [
        ...darkDevScreenIds.map((id) => ({ kind: 'screen', id, addedAt: now, note: 'Refined low-contrast surface stacking.' })),
        ...darkDevSectionIds.slice(0, 2).map((id) => ({ kind: 'section', id, addedAt: now, note: 'Restrained accent glow and sharp grid.' }))
      ],
      comments: [
        {
          id: 'cmt-starter-2',
          targetType: 'collection',
          targetId: 'col-dark-dev-tools',
          author: 'OpenBin Curators',
          text: 'Good reference for pairing zinc/neutral surfaces with a single crisp accent color.',
          createdAt: now
        }
      ],
      createdAt: now,
      updatedAt: now
    }
  ];
}

let memoryStore = null;

function loadStore() {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.collections)) {
        memoryStore = parsed;
        return memoryStore;
      }
    }
  } catch {
    // fallback to seeded memory store
  }
  memoryStore = {
    version: 1,
    collections: makeStarterCollections()
  };
  persistStore(memoryStore);
  return memoryStore;
}

function persistStore(store) {
  memoryStore = store;
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors; keep in-memory copy
  }
}

function generateId(prefix) {
  return `${prefix}-${crypto.randomBytes(5).toString('hex')}`;
}

function clone(val) {
  return JSON.parse(JSON.stringify(val));
}

function resolveCatalogItem(kind, id) {
  if (kind === 'screen') return SCREENS.find((x) => x.id === id) || null;
  if (kind === 'flow') return FLOWS.find((x) => x.id === id) || null;
  if (kind === 'section') return SECTIONS.find((x) => x.id === id) || null;
  return null;
}

export function listCollections() {
  const store = loadStore();
  return store.collections.map((c) => ({
    ...clone(c),
    itemCount: c.items.length,
    commentCount: c.comments.length
  }));
}

export function getCollection(collectionId) {
  const store = loadStore();
  const col = store.collections.find((c) => c.id === collectionId);
  return col ? clone(col) : null;
}

export function createCollection({ name, description = '' } = {}) {
  const cleanName = String(name || '').trim();
  if (!cleanName) {
    throw new Error('Collection name is required');
  }
  const store = loadStore();
  const now = new Date().toISOString();
  const col = {
    id: generateId('col'),
    name: cleanName.slice(0, 120),
    description: String(description || '').trim().slice(0, 500),
    items: [],
    comments: [],
    createdAt: now,
    updatedAt: now
  };
  store.collections.unshift(col);
  persistStore(store);
  return clone(col);
}

export function deleteCollection(collectionId) {
  const store = loadStore();
  const idx = store.collections.findIndex((c) => c.id === collectionId);
  if (idx === -1) return false;
  store.collections.splice(idx, 1);
  persistStore(store);
  return true;
}

export function saveItemToCollection(collectionId, { kind, id, note = '' } = {}) {
  const validKinds = ['screen', 'flow', 'section'];
  if (!validKinds.includes(kind)) {
    throw new Error(`Invalid content kind "${kind}". Expected one of: ${validKinds.join(', ')}`);
  }
  const cleanId = String(id || '').trim();
  if (!cleanId) {
    throw new Error('Item id is required');
  }

  const store = loadStore();
  const col = store.collections.find((c) => c.id === collectionId);
  if (!col) return null;

  const now = new Date().toISOString();
  const existing = col.items.find((it) => it.kind === kind && it.id === cleanId);
  if (existing) {
    if (note) existing.note = String(note).trim().slice(0, 500);
    existing.addedAt = now;
  } else {
    col.items.unshift({
      kind,
      id: cleanId,
      addedAt: now,
      ...(note ? { note: String(note).trim().slice(0, 500) } : {})
    });
  }
  col.updatedAt = now;
  persistStore(store);
  return clone(col);
}

export function removeItemFromCollection(collectionId, { kind, id } = {}) {
  const store = loadStore();
  const col = store.collections.find((c) => c.id === collectionId);
  if (!col) return null;

  const before = col.items.length;
  col.items = col.items.filter((it) => !(it.id === id && (!kind || it.kind === kind)));
  if (col.items.length !== before) {
    col.updatedAt = new Date().toISOString();
    persistStore(store);
  }
  return clone(col);
}

export function addComment(collectionId, { targetType = 'collection', targetId = '', author = 'Anonymous', text } = {}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    throw new Error('Comment text is required');
  }
  const validTypes = ['collection', 'screen', 'flow', 'section'];
  const cleanTargetType = validTypes.includes(targetType) ? targetType : 'collection';

  const store = loadStore();
  const col = store.collections.find((c) => c.id === collectionId);
  if (!col) return null;

  const now = new Date().toISOString();
  const comment = {
    id: generateId('cmt'),
    targetType: cleanTargetType,
    targetId: String(targetId || collectionId).trim(),
    author: String(author || 'Anonymous').trim().slice(0, 80) || 'Anonymous',
    text: cleanText.slice(0, 1000),
    createdAt: now
  };
  col.comments.push(comment);
  col.updatedAt = now;
  persistStore(store);
  return clone(comment);
}

export function getCollectionContents(collectionId) {
  const col = getCollection(collectionId);
  if (!col) return null;

  const resolvedItems = col.items.map((entry) => ({
    ...entry,
    data: resolveCatalogItem(entry.kind, entry.id)
  }));

  return {
    ...col,
    items: resolvedItems
  };
}
