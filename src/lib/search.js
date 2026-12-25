function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function tokenize(str) {
  return normalize(str)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 0);
}

function levenshtein(a, b, maxDist = 2) {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > maxDist) return maxDist + 1;
  if (!al) return bl;
  if (!bl) return al;

  let prev = new Array(bl + 1);
  let curr = new Array(bl + 1);
  for (let j = 0; j <= bl; j++) prev[j] = j;

  for (let i = 1; i <= al; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[bl];
}

function scoreField(value, queryNorm, queryTokens, weights) {
  if (!value) return 0;
  const text = Array.isArray(value) ? value.map(normalize).join(' ') : normalize(value);
  if (!text) return 0;

  let score = 0;
  if (queryNorm.length >= 2 && text.includes(queryNorm)) {
    score += weights.phrase;
  }

  const fieldTokens = tokenize(text);
  for (const qt of queryTokens) {
    if (fieldTokens.includes(qt)) {
      score += weights.exact;
      continue;
    }
    if (qt.length >= 2 && fieldTokens.some((ft) => ft.startsWith(qt))) {
      score += weights.exact * 0.7;
      continue;
    }
    if (qt.length >= 4 && weights.fuzzy > 0) {
      const maxDist = qt.length >= 7 ? 2 : 1;
      if (fieldTokens.some((ft) => Math.abs(ft.length - qt.length) <= maxDist && levenshtein(qt, ft, maxDist) <= maxDist)) {
        score += weights.fuzzy;
      }
    }
  }
  return score;
}

function scoreItem(item, queryNorm, queryTokens) {
  let score = 0;
  score += scoreField(item.title, queryNorm, queryTokens, { phrase: 12, exact: 6, fuzzy: 3 });
  score += scoreField(item.app, queryNorm, queryTokens, { phrase: 10, exact: 5.5, fuzzy: 2.5 });
  score += scoreField(item.screenType, queryNorm, queryTokens, { phrase: 8, exact: 4.5, fuzzy: 2 });
  score += scoreField(item.flowType, queryNorm, queryTokens, { phrase: 8, exact: 4.5, fuzzy: 2 });
  score += scoreField(item.sectionType, queryNorm, queryTokens, { phrase: 8, exact: 4.5, fuzzy: 2 });
  score += scoreField(item.category, queryNorm, queryTokens, { phrase: 6, exact: 3.5, fuzzy: 1.5 });
  score += scoreField(item.tags, queryNorm, queryTokens, { phrase: 6, exact: 4, fuzzy: 2 });
  score += scoreField(item.elements, queryNorm, queryTokens, { phrase: 5, exact: 3.5, fuzzy: 1.5 });
  score += scoreField(item.patterns, queryNorm, queryTokens, { phrase: 5, exact: 3, fuzzy: 1.5 });
  score += scoreField(item.platform, queryNorm, queryTokens, { phrase: 4, exact: 3, fuzzy: 0 });
  score += scoreField(item.theme, queryNorm, queryTokens, { phrase: 4, exact: 3, fuzzy: 0 });
  score += scoreField(item.layout, queryNorm, queryTokens, { phrase: 3, exact: 2, fuzzy: 0 });
  score += scoreField(item.summary, queryNorm, queryTokens, { phrase: 3.5, exact: 1.8, fuzzy: 0.6 });
  score += scoreField(item.layoutNotes, queryNorm, queryTokens, { phrase: 3.5, exact: 1.8, fuzzy: 0.6 });
  score += scoreField(item.uxTakeaways, queryNorm, queryTokens, { phrase: 2.5, exact: 1.2, fuzzy: 0.4 });

  if (Array.isArray(item.steps) && item.steps.length > 0) {
    const stepText = item.steps
      .map((s) => `${s.title || ''} ${s.screenType || ''} ${s.description || ''} ${(s.uiElements || []).join(' ')}`)
      .join(' ');
    score += scoreField(stepText, queryNorm, queryTokens, { phrase: 3, exact: 1.5, fuzzy: 0.5 });
  }

  return score;
}

function inc(map, key) {
  if (!key) return;
  const k = String(key);
  map[k] = (map[k] || 0) + 1;
}

function sortAndTrimFacet(map, maxEntries = 50) {
  const entries = Object.entries(map).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const out = {};
  for (const [k, v] of entries.slice(0, maxEntries)) {
    out[k] = v;
  }
  return out;
}

export function computeFacets(items = []) {
  const category = {};
  const platform = {};
  const theme = {};
  const screenType = {};
  const flowType = {};
  const sectionType = {};
  const app = {};
  const element = {};
  const tag = {};
  const kind = {};

  for (const item of items) {
    inc(kind, item.kind);
    inc(category, item.category);
    inc(platform, item.platform);
    inc(theme, item.theme);
    inc(screenType, item.screenType);
    inc(flowType, item.flowType);
    inc(sectionType, item.sectionType);
    inc(app, item.app);
    if (Array.isArray(item.elements)) {
      for (const el of item.elements) inc(element, el);
    }
    if (Array.isArray(item.tags)) {
      for (const t of item.tags) inc(tag, t);
    }
  }

  const facets = {};
  if (Object.keys(kind).length) facets.kind = sortAndTrimFacet(kind, 10);
  if (Object.keys(category).length) facets.category = sortAndTrimFacet(category, 30);
  if (Object.keys(platform).length) facets.platform = sortAndTrimFacet(platform, 10);
  if (Object.keys(theme).length) facets.theme = sortAndTrimFacet(theme, 10);
  if (Object.keys(screenType).length) facets.screenType = sortAndTrimFacet(screenType, 30);
  if (Object.keys(flowType).length) facets.flowType = sortAndTrimFacet(flowType, 30);
  if (Object.keys(sectionType).length) facets.sectionType = sortAndTrimFacet(sectionType, 30);
  if (Object.keys(app).length) facets.app = sortAndTrimFacet(app, 40);
  if (Object.keys(element).length) facets.element = sortAndTrimFacet(element, 25);
  if (Object.keys(tag).length) facets.tag = sortAndTrimFacet(tag, 25);
  return facets;
}

function matchesExact(actual, expected) {
  if (!expected) return true;
  if (!actual) return false;
  return normalize(actual) === normalize(expected);
}

function matchesArrayContains(arr, expected) {
  if (!expected) return true;
  if (!Array.isArray(arr) || arr.length === 0) return false;
  const target = normalize(expected);
  return arr.some((v) => {
    const nv = normalize(v);
    return nv === target || nv.includes(target);
  });
}

export function searchItems(items = [], opts = {}) {
  const query = typeof opts.q === 'string' ? opts.q.trim() : '';
  const queryNorm = normalize(query);
  const queryTokens = tokenize(queryNorm);

  const rawLimit = Number.parseInt(opts.limit ?? 24, 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 250) : 24;
  const rawOffset = Number.parseInt(opts.offset ?? 0, 10);
  const offset = Number.isFinite(rawOffset) ? Math.max(rawOffset, 0) : 0;
  const sort = ['popularity', 'recent', 'title'].includes(opts.sort) ? opts.sort : 'popularity';

  const filtered = items.filter((item) => {
    if (!matchesExact(item.category, opts.category)) return false;
    if (!matchesExact(item.platform, opts.platform)) return false;
    if (!matchesExact(item.theme, opts.theme)) return false;
    if (!matchesExact(item.screenType, opts.screenType)) return false;
    if (!matchesExact(item.flowType, opts.flowType)) return false;
    if (!matchesExact(item.sectionType, opts.sectionType)) return false;
    if (!matchesExact(item.app, opts.app)) return false;
    if (!matchesArrayContains(item.elements, opts.element)) {
      if (Array.isArray(item.steps)) {
        const hasInSteps = item.steps.some((s) => matchesArrayContains(s.uiElements, opts.element));
        if (!hasInSteps) return false;
      } else {
        return false;
      }
    }
    if (!matchesArrayContains(item.tags, opts.tag)) return false;
    return true;
  });

  let scored;
  if (queryTokens.length > 0) {
    scored = [];
    for (const item of filtered) {
      const score = scoreItem(item, queryNorm, queryTokens);
      if (score > 0) {
        scored.push({ item, score });
      }
    }
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (b.item.popularity || 0) - (a.item.popularity || 0);
    });
  } else {
    scored = filtered.map((item) => ({ item, score: 0 }));
    scored.sort((a, b) => {
      if (sort === 'recent') {
        return String(b.item.updatedAt || '').localeCompare(String(a.item.updatedAt || ''));
      }
      if (sort === 'title') {
        return String(a.item.title || '').localeCompare(String(b.item.title || ''));
      }
      return (b.item.popularity || 0) - (a.item.popularity || 0);
    });
  }

  const allMatching = scored.map((s) => s.item);
  const facets = computeFacets(allMatching);
  const total = allMatching.length;
  const paged = allMatching.slice(offset, offset + limit);

  return {
    query,
    total,
    limit,
    offset,
    facets,
    items: paged
  };
}
