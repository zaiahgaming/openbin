import dns from 'node:dns/promises';
import net from 'node:net';
import { buildScreenshotUrl } from './constants.js';

const FETCH_TIMEOUT_MS = 7000;
const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2MB
const MAX_REDIRECTS = 5;

function isPrivateIPv4(ip) {
  const parts = ip.split('.').map((p) => Number.parseInt(p, 10));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8
  if (a === 169 && b === 254) return true; // 169.254.0.0/16
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  return false;
}

function isPrivateIPv6(ip) {
  const lower = ip.toLowerCase();
  if (lower === '::1' || lower === '::' || lower === '0:0:0:0:0:0:0:1') return true;
  if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // ULA fc00::/7
  if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) {
    return true; // Link-local fe80::/10
  }
  if (lower.startsWith('::ffff:')) {
    const v4 = lower.slice(7);
    if (net.isIPv4(v4)) return isPrivateIPv4(v4);
  }
  return false;
}

function isBlockedHostname(hostname) {
  const h = hostname.toLowerCase().replace(/\.$/, '').replace(/^\[|\]$/g, '');
  if (!h) return true;
  if (h === 'localhost' || h === '0.0.0.0' || h === '::1') return true;
  if (h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.localhost')) return true;

  const ipType = net.isIP(h);
  if (ipType === 4) return isPrivateIPv4(h);
  if (ipType === 6) return isPrivateIPv6(h);

  return false;
}

export async function validatePublicUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    throw new Error('URL is required');
  }
  let candidate = rawUrl.trim();
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Invalid URL format');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are allowed');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not allowed');
  }
  if (isBlockedHostname(parsed.hostname)) {
    throw new Error('Blocked private or internal host');
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (!net.isIP(host)) {
    try {
      const addresses = await dns.lookup(host, { all: true });
      for (const addr of addresses) {
        if (addr.family === 4 && isPrivateIPv4(addr.address)) {
          throw new Error('Hostname resolves to a blocked private IP address');
        }
        if (addr.family === 6 && isPrivateIPv6(addr.address)) {
          throw new Error('Hostname resolves to a blocked private IP address');
        }
      }
    } catch (err) {
      if (err?.message?.includes('blocked private IP')) throw err;
      // Ignore transient DNS lookup failures so fetch can produce a clear network error
    }
  }

  return parsed;
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(str) {
  return decodeHtmlEntities(String(str || '').replace(/<[^>]+>/g, ' '));
}

function resolveUrlMaybe(value, base) {
  if (!value) return null;
  try {
    return new URL(value, base).toString();
  } catch {
    return null;
  }
}

function normalizeHex(raw) {
  if (!raw) return null;
  let hex = raw.trim().toLowerCase();
  if (!hex.startsWith('#')) return null;
  hex = hex.slice(1);
  if (/^[0-9a-f]{3}$/.test(hex)) {
    hex = hex.split('').map((c) => c + c).join('');
  }
  if (/^[0-9a-f]{8}$/.test(hex)) {
    hex = hex.slice(0, 6);
  }
  if (!/^[0-9a-f]{6}$/.test(hex)) return null;
  return `#${hex}`;
}

function extractMeta(html) {
  const meta = {};
  const re = /<meta\s+([^>]*?)>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1];
    const nameMatch = attrs.match(/(?:name|property|http-equiv)\s*=\s*["']([^"']+)["']/i);
    const contentMatch = attrs.match(/content\s*=\s*["']([^"']*)["']/i);
    if (nameMatch && contentMatch) {
      const key = nameMatch[1].toLowerCase().trim();
      if (!(key in meta)) {
        meta[key] = decodeHtmlEntities(contentMatch[1]);
      }
    }
  }
  return meta;
}

function extractPalette(html, themeColor) {
  const counts = new Map();
  const bump = (hex, weight = 1) => {
    const norm = normalizeHex(hex);
    if (!norm) return;
    counts.set(norm, (counts.get(norm) || 0) + weight);
  };

  if (themeColor) bump(themeColor, 10);

  // Extract from style blocks & inline style attributes
  const styleSources = [];
  const styleTagRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = styleTagRe.exec(html)) !== null) {
    styleSources.push(m[1]);
  }
  const inlineStyleRe = /style\s*=\s*["']([^"']+)["']/gi;
  while ((m = inlineStyleRe.exec(html)) !== null) {
    styleSources.push(m[1]);
  }

  const hexRe = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
  for (const src of styleSources) {
    while ((m = hexRe.exec(src)) !== null) {
      bump(m[0], 2);
    }
  }

  // Fallback scan of HTML for hex values (lower weight)
  if (counts.size < 6) {
    const truncated = html.slice(0, 120_000);
    while ((m = hexRe.exec(truncated)) !== null) {
      bump(m[0], 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([hex]) => hex);
}

function extractFonts(html) {
  const found = new Set();

  // Google Fonts links
  const gfRe = /fonts\.googleapis\.com\/css2?\?([^"'<>]+)/gi;
  let m;
  while ((m = gfRe.exec(html)) !== null) {
    const famRe = /family=([^&:|"'<>]+)/gi;
    let fm;
    while ((fm = famRe.exec(m[1])) !== null) {
      const name = decodeURIComponent(fm[1].replace(/\+/g, ' ')).split(':')[0].trim();
      if (name) found.add(name);
    }
  }

  // font-family declarations
  const ffRe = /font-family\s*:\s*([^;}{"'<>]+)/gi;
  const skip = new Set(['inherit', 'initial', 'unset', 'sans-serif', 'serif', 'monospace', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'roboto', 'helvetica', 'arial']);
  while ((m = ffRe.exec(html)) !== null) {
    const parts = m[1].split(',');
    for (const part of parts) {
      const clean = part.replace(/["']/g, '').trim();
      if (!clean || clean.length > 48 || clean.startsWith('var(')) continue;
      if (skip.has(clean.toLowerCase())) continue;
      found.add(clean);
      if (found.size >= 8) break;
    }
    if (found.size >= 8) break;
  }

  return [...found].slice(0, 8);
}

function extractHeadings(html) {
  const headings = [];
  const re = /<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(html)) !== null && headings.length < 12) {
    const level = Number.parseInt(m[1][1], 10);
    const text = stripTags(m[2]);
    if (text && text.length <= 200) {
      headings.push({ level, text });
    }
  }
  return headings;
}

function buildCssTokensFromInspect({ palette, fonts, themeColor }) {
  const bg = palette[0] || '#ffffff';
  const primary = themeColor || palette[1] || '#111827';
  const secondary = palette[2] || palette[0] || '#6366f1';
  const surface = palette[3] || palette[0] || '#f8fafc';
  const formatFont = (f) => (f.includes(',') ? f : `"${f}", system-ui, sans-serif`);
  const headingFont = fonts[0] || 'Inter';
  const bodyFont = fonts[1] || fonts[0] || 'Inter';

  const lines = [
    ':root {',
    `  --color-primary: ${primary};`,
    `  --color-secondary: ${secondary};`,
    `  --color-background: ${bg};`,
    `  --color-surface: ${surface};`,
    `  --font-heading: ${formatFont(headingFont)};`,
    `  --font-body: ${formatFont(bodyFont)};`
  ];
  palette.slice(0, 6).forEach((hex, i) => {
    lines.push(`  --palette-${i + 1}: ${hex};`);
  });
  lines.push('}');
  return lines.join('\n');
}

async function fetchWithValidatedRedirects(initialUrl) {
  let currentUrl = initialUrl;
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'OpenBinInspector/1.0 (+https://openbin.dev; design-token-extractor)',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1'
        }
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location) return { res, finalUrl: currentUrl.toString() };
        const nextUrlStr = new URL(location, currentUrl).toString();
        currentUrl = await validatePublicUrl(nextUrlStr);
        continue;
      }

      return { res, finalUrl: currentUrl.toString() };
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('Too many redirects');
}

async function readBodyLimited(res, maxBytes = MAX_BODY_BYTES) {
  if (!res.body) {
    const text = await res.text();
    return text.slice(0, maxBytes);
  }
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total >= maxBytes) {
        const remaining = maxBytes - (total - value.byteLength);
        if (remaining > 0) chunks.push(value.subarray(0, remaining));
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8');
}

export async function inspectLiveUrl(rawUrl) {
  const parsed = await validatePublicUrl(rawUrl);
  const { res, finalUrl } = await fetchWithValidatedRedirects(parsed);
  if (!res.ok) {
    throw new Error(`Target responded with HTTP ${res.status} ${res.statusText || ''}`.trim());
  }

  const html = await readBodyLimited(res, MAX_BODY_BYTES);
  const meta = extractMeta(html);

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = decodeHtmlEntities(titleMatch?.[1] || meta['og:title'] || meta['twitter:title'] || parsed.hostname);
  const description = meta.description || meta['og:description'] || meta['twitter:description'] || '';
  const themeColor = normalizeHex(meta['theme-color']) || null;

  const iconMatch = html.match(/<link\s+[^>]*rel=["'][^"']*icon[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>/i)
    || html.match(/<link\s+[^>]*href=["']([^"']+)["'][^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/i);
  const favicon = resolveUrlMaybe(iconMatch?.[1], finalUrl) || `${new URL(finalUrl).origin}/favicon.ico`;

  const ogImage = resolveUrlMaybe(meta['og:image'] || meta['twitter:image'], finalUrl);
  const palette = extractPalette(html, themeColor);
  const fonts = extractFonts(html);
  const headings = extractHeadings(html);
  const linksCount = (html.match(/<a\s+[^>]*href=/gi) || []).length;

  const screenshotUrl = buildScreenshotUrl(finalUrl, { width: 1200, crop: 800, noanimate: true });
  const screenshotMobileUrl = buildScreenshotUrl(finalUrl, { width: 390, crop: 844, noanimate: true });
  const cssTokens = buildCssTokensFromInspect({ palette, fonts, themeColor });

  return {
    url: parsed.toString(),
    finalUrl,
    title,
    description,
    favicon,
    ogImage,
    themeColor,
    screenshotUrl,
    screenshotMobileUrl,
    palette,
    fonts,
    headings,
    meta,
    linksCount,
    cssTokens,
    fetchedAt: new Date().toISOString()
  };
}

export function formatTokens(tokens = {}, format = 'json') {
  const safe = {
    primary: tokens.primary || '#111827',
    secondary: tokens.secondary || '#6366f1',
    background: tokens.background || '#ffffff',
    surface: tokens.surface || '#f8fafc',
    text: tokens.text || '#0f172a',
    muted: tokens.muted || '#64748b',
    border: tokens.border || '#e2e8f0',
    radius: tokens.radius || '8px',
    fontHeading: tokens.fontHeading || 'Inter',
    fontBody: tokens.fontBody || 'Inter',
    ...(tokens.fontMono ? { fontMono: tokens.fontMono } : {})
  };

  if (format === 'css') {
    const lines = [
      ':root {',
      `  --color-primary: ${safe.primary};`,
      `  --color-secondary: ${safe.secondary};`,
      `  --color-background: ${safe.background};`,
      `  --color-surface: ${safe.surface};`,
      `  --color-text: ${safe.text};`,
      `  --color-muted: ${safe.muted};`,
      `  --color-border: ${safe.border};`,
      `  --radius-base: ${safe.radius};`,
      `  --font-heading: "${safe.fontHeading}", system-ui, sans-serif;`,
      `  --font-body: "${safe.fontBody}", system-ui, sans-serif;`
    ];
    if (safe.fontMono) {
      lines.push(`  --font-mono: "${safe.fontMono}", ui-monospace, monospace;`);
    }
    lines.push('}');
    return lines.join('\n');
  }

  if (format === 'tailwind') {
    const config = {
      theme: {
        extend: {
          colors: {
            primary: safe.primary,
            secondary: safe.secondary,
            background: safe.background,
            surface: safe.surface,
            foreground: safe.text,
            muted: safe.muted,
            border: safe.border
          },
          borderRadius: {
            DEFAULT: safe.radius
          },
          fontFamily: {
            heading: [safe.fontHeading, 'system-ui', 'sans-serif'],
            body: [safe.fontBody, 'system-ui', 'sans-serif'],
            ...(safe.fontMono ? { mono: [safe.fontMono, 'ui-monospace', 'monospace'] } : {})
          }
        }
      }
    };
    return `/** @type {import('tailwindcss').Config} */\nexport default ${JSON.stringify(config, null, 2)};\n`;
  }

  return safe;
}
