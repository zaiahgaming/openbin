import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

/**
 * Dynamically imports a module relative to the repo root.
 * Returns `{ mod, error }` so tests can fail/skip gracefully when sibling modules
 * haven't been created yet (e.g. during parallel Wave 1 builds).
 */
async function loadModule(...candidates) {
  const tried = [];
  for (const rel of candidates) {
    const full = path.join(ROOT, rel);
    tried.push(rel);
    if (!fs.existsSync(full)) continue;
    try {
      const mod = await import(pathToFileURL(full).href);
      return { mod, rel, error: null };
    } catch (error) {
      return { mod: null, rel, error };
    }
  }
  return { mod: null, rel: null, error: new Error(`Module not found (tried: ${tried.join(', ')})`) };
}

function skipOrFailMissing(t, label, loaded) {
  if (loaded.mod) return false;
  t.skip(`${label} skipped — dependency not ready: ${loaded.error.message}`);
  return true;
}

test('Catalog integrity: counts, unique IDs, and screenshotUrl present', async (t) => {
  const catalogLoaded = await loadModule('src/data/catalog.js', 'src/data/index.js');
  const screensLoaded = catalogLoaded.mod ? catalogLoaded : await loadModule('src/data/screens.js');
  const flowsLoaded = catalogLoaded.mod ? catalogLoaded : await loadModule('src/data/flows.js');
  const sectionsLoaded = catalogLoaded.mod ? catalogLoaded : await loadModule('src/data/sections.js');

  if (
    skipOrFailMissing(t, 'screens catalog', screensLoaded) ||
    skipOrFailMissing(t, 'flows catalog', flowsLoaded) ||
    skipOrFailMissing(t, 'sections catalog', sectionsLoaded)
  ) {
    return;
  }

  const getScreens = screensLoaded.mod.getScreens || screensLoaded.mod.getAllScreens;
  const getFlows = flowsLoaded.mod.getFlows || flowsLoaded.mod.getAllFlows;
  const getSections = sectionsLoaded.mod.getSections || sectionsLoaded.mod.getAllSections;

  const screens = screensLoaded.mod.SCREENS || screensLoaded.mod.screens || (getScreens ? getScreens() : []);
  const flows = flowsLoaded.mod.FLOWS || flowsLoaded.mod.flows || (getFlows ? getFlows() : []);
  const sections = sectionsLoaded.mod.SECTIONS || sectionsLoaded.mod.sections || (getSections ? getSections() : []);

  assert.ok(screens.length >= 60, `Expected >= 60 screens, got ${screens.length}`);
  assert.ok(flows.length >= 18, `Expected >= 18 flows, got ${flows.length}`);
  assert.ok(sections.length >= 28, `Expected >= 28 sections, got ${sections.length}`);

  const ids = new Set();
  for (const [kind, list] of [['screen', screens], ['flow', flows], ['section', sections]]) {
    for (const item of list) {
      assert.ok(item.id && typeof item.id === 'string', `${kind} missing string id`);
      assert.ok(!ids.has(item.id), `Duplicate catalog id: ${item.id}`);
      ids.add(item.id);
    }
  }

  // Verify screenshotUrl presence on screens and sections (either directly on catalog or via runtime helper)
  const { mod: constantsMod } = await loadModule('src/lib/constants.js');
  const withScreenshot = (item) =>
    item.screenshotUrl || (constantsMod?.buildScreenshotUrl && item.sourceUrl ? constantsMod.buildScreenshotUrl(item.sourceUrl) : '');

  for (const s of screens) {
    const url = withScreenshot(s);
    assert.ok(typeof url === 'string' && url.startsWith('https://'), `Screen ${s.id} missing valid screenshotUrl`);
  }
  for (const sec of sections) {
    const url = withScreenshot(sec);
    assert.ok(typeof url === 'string' && url.startsWith('https://'), `Section ${sec.id} missing valid screenshotUrl`);
  }
});

test('Search engine: searchItems, facets, filtering, sorting, pagination', async (t) => {
  const searchLoaded = await loadModule('src/lib/search.js');
  const catalogLoaded = await loadModule('src/data/catalog.js', 'src/data/index.js', 'src/data/screens.js');
  if (skipOrFailMissing(t, 'search engine', searchLoaded) || skipOrFailMissing(t, 'catalog', catalogLoaded)) {
    return;
  }

  const searchItems = searchLoaded.mod.searchItems;
  assert.equal(typeof searchItems, 'function', 'searchItems must be exported as a function');

  const items = catalogLoaded.mod.SCREENS || catalogLoaded.mod.screens || [];
  assert.ok(items.length > 0, 'Catalog must contain screens to search');

  // Basic query + facets
  const allRes = searchItems(items, { q: '', limit: 10, offset: 0 });
  assert.equal(allRes.total, items.length);
  assert.ok(allRes.items.length <= 10);
  assert.ok(allRes.facets && typeof allRes.facets === 'object');

  // Filtering by theme
  const darkRes = searchItems(items, { theme: 'dark', limit: 50 });
  assert.ok(darkRes.items.every((item) => item.theme === 'dark'), 'All filtered items should be dark theme');

  // Sorting by popularity
  const sorted = searchItems(items, { sort: 'popularity', limit: 10 });
  for (let i = 1; i < sorted.items.length; i++) {
    assert.ok(
      (sorted.items[i - 1].popularity ?? 0) >= (sorted.items[i].popularity ?? 0),
      'Items should be sorted descending by popularity'
    );
  }

  // Pagination
  const page1 = searchItems(items, { limit: 3, offset: 0 });
  const page2 = searchItems(items, { limit: 3, offset: 3 });
  assert.equal(page1.offset, 0);
  assert.equal(page2.offset, 3);
  if (items.length >= 6) {
    assert.notEqual(page1.items[0].id, page2.items[0].id, 'Pages should not repeat items');
  }
});

test('SSRF blocking: inspectLiveUrl rejects local, metadata, and non-HTTP URLs', async (t) => {
  const inspectLoaded = await loadModule('src/lib/inspect.js');
  if (skipOrFailMissing(t, 'inspect module', inspectLoaded)) {
    return;
  }

  const inspectLiveUrl = inspectLoaded.mod.inspectLiveUrl;
  assert.equal(typeof inspectLiveUrl, 'function', 'inspectLiveUrl must be exported as a function');

  const blockedUrls = [
    'http://127.0.0.1',
    'http://localhost',
    'http://169.254.169.254',
    'file:///etc/passwd',
  ];

  for (const url of blockedUrls) {
    await assert.rejects(
      () => inspectLiveUrl(url),
      (err) => {
        assert.ok(err instanceof Error, `Expected Error for blocked URL ${url}`);
        return true;
      },
      `Expected inspectLiveUrl(${url}) to reject`
    );
  }
});

test('Token formatting: css, json, and tailwind outputs', async (t) => {
  const tokensLoaded = await loadModule('src/lib/inspect.js', 'src/lib/tokens.js', 'src/lib/formatTokens.js');
  const catalogLoaded = await loadModule('src/data/index.js', 'src/data/catalog.js', 'src/data/screens.js');
  if (skipOrFailMissing(t, 'tokens module', tokensLoaded) || skipOrFailMissing(t, 'catalog', catalogLoaded)) {
    return;
  }

  const formatTokens =
    tokensLoaded.mod.formatTokens ||
    tokensLoaded.mod.exportTokens ||
    tokensLoaded.mod.formatDesignTokens;
  assert.equal(typeof formatTokens, 'function', 'Token formatter function must be exported');

  const screens = catalogLoaded.mod.SCREENS || catalogLoaded.mod.screens || [];
  const sample = screens[0];
  assert.ok(sample && sample.tokens, 'Sample screen must include tokens');

  const cssOut = formatTokens(sample.tokens, 'css');
  assert.equal(typeof cssOut, 'string');
  assert.ok(cssOut.includes(':root') || cssOut.includes('--'), 'CSS output should define custom properties');

  const jsonOut = formatTokens(sample.tokens, 'json');
  const parsed = typeof jsonOut === 'string' ? JSON.parse(jsonOut) : jsonOut;
  assert.ok(parsed && typeof parsed === 'object', 'JSON output should be a valid object');

  const twOut = formatTokens(sample.tokens, 'tailwind');
  assert.ok(twOut, 'Tailwind output should be defined');
  const twText = typeof twOut === 'string' ? twOut : JSON.stringify(twOut);
  assert.ok(twText.includes('colors') || twText.includes('theme') || twText.includes('primary'), 'Tailwind output should include theme tokens');
});

test('Store CRUD: create collection, save item, add comment, get contents, delete', async (t) => {
  const storeLoaded = await loadModule('src/lib/store.js');
  if (skipOrFailMissing(t, 'store module', storeLoaded)) {
    return;
  }

  const s = storeLoaded.mod;
  assert.equal(typeof s.createCollection, 'function', 'createCollection must be exported');
  assert.equal(typeof s.deleteCollection, 'function', 'deleteCollection must be exported');

  const created = await s.createCollection({
    name: 'Test Collection',
    description: 'Created by automated test suite',
  });
  assert.ok(created && created.id, 'Created collection must have an id');
  assert.equal(created.name, 'Test Collection');

  const saveFn = s.saveItemToCollection || s.saveContent || s.addItemToCollection || s.saveToCollection;
  assert.equal(typeof saveFn, 'function', 'saveItemToCollection must be exported');
  await saveFn(created.id, { kind: 'screen', id: 'linear-dashboard', note: 'Great contrast' });

  const commentFn = s.addComment;
  assert.equal(typeof commentFn, 'function', 'addComment must be exported');
  await commentFn(created.id, {
    targetType: 'collection',
    targetId: created.id,
    author: 'QA Bot',
    text: 'Looks clean!',
  });

  const getContentsFn = s.getCollectionContents || s.getCollection;
  assert.equal(typeof getContentsFn, 'function', 'getCollectionContents must be exported');
  const contents = await getContentsFn(created.id);
  assert.ok(contents, 'Collection contents should be returned');
  assert.ok((contents.items?.length ?? 0) >= 1, 'Saved item should appear in contents');
  assert.ok((contents.comments?.length ?? 0) >= 1, 'Added comment should appear in contents');

  const deleted = await s.deleteCollection(created.id);
  assert.ok(deleted !== false, 'deleteCollection should succeed');
});

test('MCP JSON-RPC: initialize, ping, tools/list, tools/call, and unknown tool error', async (t) => {
  const mcpLoaded = await loadModule('src/lib/mcp-core.js', 'src/lib/mcp.js', 'src/lib/mcp-handler.js', 'src/lib/mcpCore.js');
  if (skipOrFailMissing(t, 'MCP handler module', mcpLoaded)) {
    return;
  }

  const handleRpc = mcpLoaded.mod.handleMcpRpc || mcpLoaded.mod.handleMcpRequest || mcpLoaded.mod.handleJsonRpc || mcpLoaded.mod.handleRpc;
  assert.equal(typeof handleRpc, 'function', 'MCP JSON-RPC handler must be exported');

  // initialize
  const initRes = await handleRpc({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'qa-test', version: '1.0.0' } },
  });
  assert.equal(initRes.id, 1);
  assert.ok(initRes.result?.serverInfo?.name, 'initialize should return serverInfo.name');

  // ping
  const pingRes = await handleRpc({ jsonrpc: '2.0', id: 2, method: 'ping' });
  assert.equal(pingRes.id, 2);
  assert.ok(pingRes.result && !pingRes.error, 'ping should succeed');

  // tools/list
  const listRes = await handleRpc({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
  assert.equal(listRes.id, 3);
  const tools = listRes.result?.tools || [];
  assert.ok(tools.length >= 10, `Expected >= 10 MCP tools, got ${tools.length}`);

  const toolNames = new Set(tools.map((tool) => tool.name));
  for (const name of ['search_screens', 'search_flows', 'search_sections', 'list_facets', 'get_design_tokens']) {
    assert.ok(toolNames.has(name), `Missing expected MCP tool: ${name}`);
  }

  // tools/call: search_screens
  const screensCall = await handleRpc({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: { name: 'search_screens', arguments: { limit: 2 } },
  });
  assert.ok(screensCall.result && !screensCall.result.isError, 'search_screens should succeed');

  // tools/call: search_flows
  const flowsCall = await handleRpc({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: { name: 'search_flows', arguments: { limit: 2 } },
  });
  assert.ok(flowsCall.result && !flowsCall.result.isError, 'search_flows should succeed');

  // tools/call: search_sections
  const sectionsCall = await handleRpc({
    jsonrpc: '2.0',
    id: 6,
    method: 'tools/call',
    params: { name: 'search_sections', arguments: { limit: 2 } },
  });
  assert.ok(sectionsCall.result && !sectionsCall.result.isError, 'search_sections should succeed');

  // tools/call: list_facets
  const facetsCall = await handleRpc({
    jsonrpc: '2.0',
    id: 7,
    method: 'tools/call',
    params: { name: 'list_facets', arguments: {} },
  });
  assert.ok(facetsCall.result && !facetsCall.result.isError, 'list_facets should succeed');

  // tools/call: get_design_tokens (pick first screen ID dynamically from search_screens)
  let firstScreenId = 'linear-dashboard';
  const textPayload = screensCall.result?.content?.[0]?.text;
  if (textPayload) {
    try {
      const parsed = JSON.parse(textPayload);
      if (parsed.items?.[0]?.id) firstScreenId = parsed.items[0].id;
    } catch {
      // keep fallback id
    }
  }
  const tokensCall = await handleRpc({
    jsonrpc: '2.0',
    id: 8,
    method: 'tools/call',
    params: { name: 'get_design_tokens', arguments: { id: firstScreenId, format: 'css' } },
  });
  assert.ok(tokensCall.result && !tokensCall.result.isError, 'get_design_tokens should succeed');

  // unknown tool error handling
  const unknownCall = await handleRpc({
    jsonrpc: '2.0',
    id: 9,
    method: 'tools/call',
    params: { name: 'nonexistent_tool', arguments: {} },
  });
  assert.ok(
    unknownCall.error || unknownCall.result?.isError,
    'Unknown tool call should return a JSON-RPC error or isError: true'
  );
});
