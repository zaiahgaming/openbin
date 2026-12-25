import { inspectLiveUrl } from '../src/lib/inspect.js';
import { handleOptions, sendJson, getQuery, parseBody } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET' && req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  let targetUrl = '';
  if (req.method === 'POST') {
    try {
      const body = await parseBody(req);
      targetUrl = body?.url || '';
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }
  }
  if (!targetUrl) {
    targetUrl = getQuery(req).url || '';
  }

  if (!targetUrl) {
    return sendJson(res, 400, { error: 'Missing required "url" parameter' });
  }

  try {
    const result = await inspectLiveUrl(targetUrl);
    return sendJson(res, 200, result, { 'Cache-Control': 'public, max-age=120' });
  } catch (err) {
    const msg = err?.name === 'AbortError' ? 'Inspection timed out after 7 seconds' : (err?.message || 'Failed to inspect URL');
    const isBlocked = /blocked|only http|invalid url|credentials/i.test(msg);
    return sendJson(res, isBlocked ? 400 : 502, { error: msg });
  }
}
