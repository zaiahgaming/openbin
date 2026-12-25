import { SCREENS, FLOWS, SECTIONS } from '../src/data/index.js';
import { getApprovedCommunityScreens } from '../src/lib/submissions.js';
import { searchItems } from '../src/lib/search.js';
import { handleOptions, sendJson, getQuery } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const q = getQuery(req);
  const kind = (q.kind || 'all').toLowerCase();
  const allScreens = [...(await getApprovedCommunityScreens()), ...SCREENS];

  let pool;
  if (kind === 'screen') pool = allScreens;
  else if (kind === 'flow') pool = FLOWS;
  else if (kind === 'section') pool = SECTIONS;
  else pool = [...allScreens, ...FLOWS, ...SECTIONS];

  const result = searchItems(pool, q);
  return sendJson(res, 200, { kind, ...result }, { 'Cache-Control': 'no-cache' });
}
