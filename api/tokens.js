import { SCREENS, SECTIONS } from '../src/data/index.js';
import { formatTokens } from '../src/lib/inspect.js';
import { handleOptions, sendJson, sendText, getQuery } from '../src/lib/http.js';

function deriveSectionTokens(section) {
  const palette = section.palette || [];
  const dark = section.theme === 'dark';
  return {
    primary: palette[1] || palette[0] || '#6366f1',
    secondary: palette[2] || palette[0] || '#0ea5e9',
    background: palette[0] || (dark ? '#09090b' : '#ffffff'),
    surface: dark ? '#18181b' : '#f8fafc',
    text: dark ? '#f4f4f5' : '#0f172a',
    muted: dark ? '#a1a1aa' : '#64748b',
    border: dark ? '#27272a' : '#e2e8f0',
    radius: '12px',
    fontHeading: section.typography?.heading || 'Inter',
    fontBody: section.typography?.body || 'Inter'
  };
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const q = getQuery(req);
  const id = q.id;
  if (!id) {
    return sendJson(res, 400, { error: 'Missing required "id" parameter' });
  }

  const kind = (q.kind || 'screen').toLowerCase();
  const format = ['css', 'json', 'tailwind'].includes((q.format || 'json').toLowerCase())
    ? (q.format || 'json').toLowerCase()
    : 'json';

  let item = null;
  let tokens = null;
  if (kind === 'section') {
    item = SECTIONS.find((s) => s.id === id);
    if (item) tokens = item.tokens || deriveSectionTokens(item);
  } else {
    item = SCREENS.find((s) => s.id === id);
    if (item) tokens = item.tokens;
  }

  if (!item) {
    return sendJson(res, 404, { error: `${kind} not found: ${id}` });
  }

  const formatted = formatTokens(tokens, format);
  if (format === 'css' && q.raw !== '0') {
    return sendText(res, 200, formatted, 'text/css; charset=utf-8', { 'Cache-Control': 'public, max-age=300' });
  }
  if (format === 'tailwind' && q.raw !== '0') {
    return sendText(res, 200, formatted, 'application/javascript; charset=utf-8', { 'Cache-Control': 'public, max-age=300' });
  }

  return sendJson(res, 200, { id: item.id, kind, format, tokens: formatted }, { 'Cache-Control': 'public, max-age=300' });
}
