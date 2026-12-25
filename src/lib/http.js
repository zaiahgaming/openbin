export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id',
  'Access-Control-Max-Age': '86400'
};

export function setCors(res) {
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    res.setHeader(key, value);
  }
}

export function handleOptions(req, res) {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

export function sendJson(res, status, data, extraHeaders = {}) {
  setCors(res);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!('Cache-Control' in extraHeaders)) {
    res.setHeader('Cache-Control', 'no-store');
  }
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(data, null, 2));
}

export function sendText(res, status, text, contentType = 'text/plain; charset=utf-8', extraHeaders = {}) {
  setCors(res);
  res.statusCode = status;
  res.setHeader('Content-Type', contentType);
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.end(text);
}

export function getQuery(req) {
  const out = {};
  if (req.query && typeof req.query === 'object') {
    for (const [k, v] of Object.entries(req.query)) {
      if (Array.isArray(v)) out[k] = v[0] ?? '';
      else if (v !== undefined && v !== null) out[k] = String(v);
    }
    return out;
  }
  try {
    const url = new URL(req.url || '/', getBaseUrl(req));
    for (const [k, v] of url.searchParams.entries()) {
      if (!(k in out)) out[k] = v;
    }
  } catch {
    // ignore malformed URL
  }
  return out;
}

export async function parseBody(req, maxBytes = 1_048_576) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      return req.body;
    }
    if (Buffer.isBuffer(req.body)) {
      const str = req.body.toString('utf8').trim();
      return str ? JSON.parse(str) : {};
    }
    if (typeof req.body === 'string') {
      const str = req.body.trim();
      return str ? JSON.parse(str) : {};
    }
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;

    const fail = (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    };

    req.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buf.length;
      if (size > maxBytes) {
        req.destroy();
        const err = new Error('Request body too large');
        err.statusCode = 413;
        fail(err);
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('Invalid JSON body');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', fail);
  });
}

export function getBaseUrl(req) {
  const headers = req?.headers || {};
  const protoHeader = headers['x-forwarded-proto'];
  const hostHeader = headers['x-forwarded-host'] || headers.host;
  const proto = protoHeader
    ? String(protoHeader).split(',')[0].trim()
    : 'http';
  const host = hostHeader
    ? String(hostHeader).split(',')[0].trim()
    : `localhost:${process.env.PORT || 3456}`;
  return `${proto}://${host}`;
}
