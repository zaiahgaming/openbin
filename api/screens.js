import { SCREENS } from '../src/data/index.js';
import { getApprovedCommunityScreens } from '../src/lib/submissions.js';
import { searchItems } from '../src/lib/search.js';
import { formatTokens } from '../src/lib/inspect.js';
import { handleOptions, sendJson, sendText, getQuery } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const q = getQuery(req);
  const allScreens = [...(await getApprovedCommunityScreens()), ...SCREENS];

  if (q.id) {
    const item = allScreens.find((s) => s.id === q.id);
    if (!item) {
      return sendJson(res, 404, { error: `Screen not found: ${q.id}` });
    }
    if (q.format === 'tokens' || q.format === 'css' || q.format === 'tailwind') {
      const tokenFormat = q.format === 'tokens' ? 'json' : q.format;
      const formatted = formatTokens(item.tokens, tokenFormat);
      if (tokenFormat === 'css') {
        return sendText(res, 200, formatted, 'text/css; charset=utf-8', { 'Cache-Control': 'public, max-age=300' });
      }
      if (tokenFormat === 'tailwind') {
        return sendText(res, 200, formatted, 'application/javascript; charset=utf-8', { 'Cache-Control': 'public, max-age=300' });
      }
      return sendJson(res, 200, { id: item.id, format: 'json', tokens: formatted }, { 'Cache-Control': 'public, max-age=300' });
    }
    return sendJson(res, 200, item, { 'Cache-Control': 'public, max-age=300' });
  }

  const result = searchItems(allScreens, q);
  return sendJson(res, 200, result, { 'Cache-Control': 'no-cache' });
}
