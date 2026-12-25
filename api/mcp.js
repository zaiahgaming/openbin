import { APP_NAME, APP_VERSION } from '../src/lib/constants.js';
import { MCP_PROTOCOL_VERSION, MCP_TOOLS, handleMcpRpc } from '../src/lib/mcp-core.js';
import { handleOptions, setCors, sendJson, parseBody, getBaseUrl } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (req.method === 'DELETE') {
    setCors(res);
    res.statusCode = 204;
    res.end();
    return;
  }

  const baseUrl = getBaseUrl(req);

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      name: APP_NAME.toLowerCase(),
      version: APP_VERSION,
      transport: 'streamable-http',
      protocolVersion: MCP_PROTOCOL_VERSION,
      authRequired: false,
      endpoint: `${baseUrl}/api/mcp`,
      toolCount: MCP_TOOLS.length,
      tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description }))
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  let body;
  try {
    body = await parseBody(req, 2 * 1024 * 1024);
  } catch (err) {
    return sendJson(res, err?.statusCode || 400, {
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: err?.message || 'Parse error' }
    });
  }

  if (Array.isArray(body)) {
    const responses = [];
    for (const msg of body) {
      const resp = await handleMcpRpc(msg, { baseUrl });
      if (resp !== null) responses.push(resp);
    }
    if (responses.length === 0) {
      setCors(res);
      res.statusCode = 202;
      res.end();
      return;
    }
    return sendJson(res, 200, responses);
  }

  const response = await handleMcpRpc(body, { baseUrl });
  if (response === null) {
    setCors(res);
    res.statusCode = 202;
    res.end();
    return;
  }

  return sendJson(res, 200, response);
}
