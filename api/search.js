import { SCREENS, FLOWS, SECTIONS } from '../src/data/index.js';
import { searchItems } from '../src/lib/search.js';
import { handleOptions, sendJson, getQuery } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const q = getQuery(req);
  const kind = (q.kind || 'all').toLowerCase();

  let pool;
  if (kind === 'screen') pool = SCREENS;
  else if (kind === 'flow') pool = FLOWS;
  else if (kind === 'section') pool = SECTIONS;
  else pool = [...SCREENS, ...FLOWS, ...SECTIONS];

  const result = searchItems(pool, q);
  return sendJson(res, 200, { kind, ...result }, { 'Cache-Control': 'public, max-age=60' });
}
