import { SECTIONS } from '../src/data/index.js';
import { searchItems } from '../src/lib/search.js';
import { handleOptions, sendJson, getQuery } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const q = getQuery(req);

  if (q.id) {
    const item = SECTIONS.find((s) => s.id === q.id);
    if (!item) {
      return sendJson(res, 404, { error: `Section not found: ${q.id}` });
    }
    return sendJson(res, 200, item, { 'Cache-Control': 'public, max-age=300' });
  }

  const result = searchItems(SECTIONS, q);
  return sendJson(res, 200, result, { 'Cache-Control': 'public, max-age=60' });
}
