import { APP_NAME, APP_VERSION } from '../src/lib/constants.js';
import { getCatalogStats } from '../src/data/index.js';
import { handleOptions, sendJson, getBaseUrl } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const baseUrl = getBaseUrl(req);
  const stats = getCatalogStats();

  return sendJson(res, 200, {
    status: 'ok',
    name: APP_NAME,
    version: APP_VERSION,
    authRequired: false,
    stats,
    endpoints: {
      health: `${baseUrl}/api/health`,
      screens: `${baseUrl}/api/screens`,
      flows: `${baseUrl}/api/flows`,
      sections: `${baseUrl}/api/sections`,
      search: `${baseUrl}/api/search`,
      inspect: `${baseUrl}/api/inspect`,
      collections: `${baseUrl}/api/collections`,
      tokens: `${baseUrl}/api/tokens`,
      openapi: `${baseUrl}/api/openapi`,
      mcp: `${baseUrl}/api/mcp`
    },
    mcpUrl: `${baseUrl}/api/mcp`
  });
}
