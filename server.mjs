import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import healthHandler from './api/health.js';
import screensHandler from './api/screens.js';
import flowsHandler from './api/flows.js';
import sectionsHandler from './api/sections.js';
import searchHandler from './api/search.js';
import inspectHandler from './api/inspect.js';
import collectionsHandler from './api/collections.js';
import tokensHandler from './api/tokens.js';
import openapiHandler from './api/openapi.js';
import mcpHandler from './api/mcp.js';
import submissionsHandler from './api/submissions.js';
import { sendJson, setCors } from './src/lib/http.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number.parseInt(process.env.PORT || '3456', 10);

const API_ROUTES = new Map([
  ['/api/health', healthHandler],
  ['/api/screens', screensHandler],
  ['/api/flows', flowsHandler],
  ['/api/sections', sectionsHandler],
  ['/api/search', searchHandler],
  ['/api/inspect', inspectHandler],
  ['/api/collections', collectionsHandler],
  ['/api/submissions', submissionsHandler],
  ['/api/tokens', tokensHandler],
  ['/api/openapi', openapiHandler],
  ['/api/openapi.json', openapiHandler],
  ['/openapi.json', openapiHandler],
  ['/api/mcp', mcpHandler],
  ['/mcp', mcpHandler]
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function serveFile(res, filePath, contentTypeOverride) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      return sendJson(res, 404, { error: 'Not found' });
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = contentTypeOverride || MIME_TYPES[ext] || 'application/octet-stream';
    setCors(res);
    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    if (ext === '.html') {
      res.setHeader('Cache-Control', 'no-cache');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=300');
    }
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  let pathname = '/';
  try {
    const parsed = new URL(req.url || '/', `http://localhost:${PORT}`);
    pathname = decodeURIComponent(parsed.pathname);
  } catch {
    return sendJson(res, 400, { error: 'Invalid request URL' });
  }

  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';

  const apiHandler = API_ROUTES.get(normalizedPath);
  if (apiHandler) {
    try {
      await apiHandler(req, res);
    } catch (err) {
      if (!res.headersSent) {
        sendJson(res, 500, { error: err?.message || 'Internal server error' });
      }
    }
    return;
  }

  if (normalizedPath === '/mcp-server.mjs') {
    const file = path.join(__dirname, 'mcp-server.mjs');
    if (fs.existsSync(file)) {
      return serveFile(res, file, 'application/javascript; charset=utf-8');
    }
  }

  if (normalizedPath === '/skill.md') {
    const pubSkill = path.join(PUBLIC_DIR, 'skill.md');
    const rootSkill = path.join(__dirname, 'SKILL.md');
    if (fs.existsSync(pubSkill)) return serveFile(res, pubSkill, 'text/markdown; charset=utf-8');
    if (fs.existsSync(rootSkill)) return serveFile(res, rootSkill, 'text/markdown; charset=utf-8');
  }

  // Static files from public/ with strict path traversal protection
  const safeRel = normalizedPath === '/' ? 'index.html' : normalizedPath.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, safeRel);
  const insidePublic = resolved === PUBLIC_DIR || resolved.startsWith(PUBLIC_DIR + path.sep);

  if (!insidePublic) {
    return sendJson(res, 403, { error: 'Forbidden' });
  }

  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    return serveFile(res, resolved);
  }

  // Directory index
  const dirIndex = path.join(resolved, 'index.html');
  if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) {
    return serveFile(res, dirIndex);
  }

  // SPA fallback for extensionless non-API routes
  if (!normalizedPath.startsWith('/api/') && !path.extname(normalizedPath)) {
    const fallback = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(fallback)) {
      return serveFile(res, fallback);
    }
  }

  return sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`OpenBin server listening on http://localhost:${PORT}`);
});
