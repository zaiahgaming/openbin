/**
 * OpenBin Architectural Blueprint SVG Generator
 * Renders crisp, tasteful, Figma/Linear-grade wireframe previews using
 * each item's real color palette, theme, layout key, and metadata.
 */

function escSvg(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeHex(hex, fallback) {
  if (typeof hex !== 'string') return fallback;
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

function hexToRgb(hex) {
  const clean = normalizeHex(hex, '#6366f1').slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function mixHex(hexA, hexB, ratio = 0.5) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const m = (x, y) => Math.round(x * (1 - ratio) + y * ratio).toString(16).padStart(2, '0');
  return `#${m(a.r, b.r)}${m(a.g, b.g)}${m(a.b, b.b)}`;
}

function alpha(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

function derivePalette(palette = [], theme = 'dark') {
  const isDark = theme !== 'light';
  const list = Array.isArray(palette)
    ? palette.map((c) => normalizeHex(c, '')).filter(Boolean)
    : [];

  // Sort by luminance to intelligently pick surface vs accent
  const accentCandidates = list.filter((c) => {
    const { r, g, b } = hexToRgb(c);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    return max - min > 24;
  });

  const bg = isDark
    ? mixHex(list.find((c) => luminance(c) < 0.09) || '#0b0c10', '#09090d', 0.35)
    : mixHex(list.find((c) => luminance(c) > 0.8) || '#f8fafc', '#ffffff', 0.35);

  const surface = isDark ? mixHex(bg, '#ffffff', 0.055) : mixHex(bg, '#ffffff', 0.72);
  const surface2 = isDark ? mixHex(bg, '#ffffff', 0.095) : mixHex(bg, '#0f172a', 0.045);
  const border = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)';
  const borderSoft = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';

  const primary = accentCandidates[0] || list[0] || (isDark ? '#7c8aff' : '#4f46e5');
  const secondary = accentCandidates[1] || mixHex(primary, isDark ? '#38bdf8' : '#0ea5e9', 0.5);
  const tertiary = accentCandidates[2] || mixHex(primary, isDark ? '#a78bfa' : '#8b5cf6', 0.45);

  const ink = isDark ? '#f4f4f5' : '#18181b';
  const muted = isDark ? 'rgba(244,244,245,0.42)' : 'rgba(24,24,27,0.45)';
  const ghost = isDark ? 'rgba(244,244,245,0.14)' : 'rgba(24,24,27,0.11)';
  const ghostSoft = isDark ? 'rgba(244,244,245,0.07)' : 'rgba(24,24,27,0.06)';
  const onPrimary = luminance(primary) > 0.55 ? '#09090b' : '#ffffff';

  return {
    isDark,
    bg,
    surface,
    surface2,
    border,
    borderSoft,
    primary,
    secondary,
    tertiary,
    ink,
    muted,
    ghost,
    ghostSoft,
    onPrimary,
  };
}

function browserChrome(p, uid, app = '') {
  const safeApp = escSvg(String(app || 'openbin.app').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 22) || 'app.design');
  return `
    <rect x="0" y="0" width="480" height="28" fill="${p.surface}" />
    <line x1="0" y1="28" x2="480" y2="28" stroke="${p.border}" stroke-width="1"/>
    <circle cx="16" cy="14" r="3.4" fill="${p.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.14)'}"/>
    <circle cx="28" cy="14" r="3.4" fill="${p.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.14)'}"/>
    <circle cx="40" cy="14" r="3.4" fill="${p.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.14)'}"/>
    <rect x="155" y="7" width="170" height="14" rx="4" fill="${p.ghostSoft}" stroke="${p.borderSoft}" stroke-width="0.75"/>
    <text x="240" y="16.8" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="7.5" fill="${p.muted}" letter-spacing="0.02em">${safeApp}</text>
  `;
}

function navBar(p, y = 28) {
  return `
    <rect x="26" y="${y + 12}" width="14" height="14" rx="4" fill="${p.primary}"/>
    <rect x="46" y="${y + 16}" width="38" height="6" rx="3" fill="${p.ink}" opacity="0.85"/>
    <rect x="172" y="${y + 17}" width="26" height="4" rx="2" fill="${p.ghost}"/>
    <rect x="208" y="${y + 17}" width="28" height="4" rx="2" fill="${p.ghost}"/>
    <rect x="246" y="${y + 17}" width="24" height="4" rx="2" fill="${p.ghost}"/>
    <rect x="280" y="${y + 17}" width="22" height="4" rx="2" fill="${p.ghost}"/>
    <rect x="384" y="${y + 12}" width="32" height="14" rx="4" fill="${p.ghostSoft}" stroke="${p.border}" stroke-width="0.75"/>
    <rect x="422" y="${y + 12}" width="34" height="14" rx="4" fill="${p.primary}"/>
    <line x1="0" y1="${y + 38}" x2="480" y2="${y + 38}" stroke="${p.borderSoft}" stroke-width="1"/>
  `;
}

function lines(x, y, widths, h, gap, fill) {
  return widths.map((w, i) => `<rect x="${x}" y="${y + i * (h + gap)}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`).join('');
}

function sidebarShell(p, activeIdx = 1) {
  const items = [0, 1, 2, 3, 4, 5].map((i) => {
    const yy = 78 + i * 24;
    const isAct = i === activeIdx;
    return `
      ${isAct ? `<rect x="10" y="${yy - 5}" width="84" height="18" rx="5" fill="${alpha(p.primary, 0.16)}" stroke="${alpha(p.primary, 0.3)}" stroke-width="0.75"/>` : ''}
      <rect x="18" y="${yy}" width="8" height="8" rx="2.5" fill="${isAct ? p.primary : p.ghost}"/>
      <rect x="32" y="${yy + 1.5}" width="${[42, 48, 36, 52, 38, 30][i]}" height="5" rx="2.5" fill="${isAct ? p.ink : p.ghost}" opacity="${isAct ? 0.9 : 0.7}"/>
    `;
  }).join('');
  return `
    <rect x="0" y="28" width="104" height="272" fill="${p.surface}"/>
    <line x1="104" y1="28" x2="104" y2="300" stroke="${p.border}" stroke-width="1"/>
    <rect x="16" y="42" width="14" height="14" rx="4" fill="${p.primary}"/>
    <rect x="36" y="46" width="44" height="6" rx="3" fill="${p.ink}" opacity="0.88"/>
    ${items}
    <rect x="14" y="262" width="76" height="26" rx="6" fill="${p.ghostSoft}" stroke="${p.borderSoft}" stroke-width="0.75"/>
    <circle cx="26" cy="275" r="7" fill="${alpha(p.secondary, 0.35)}"/>
    <rect x="38" y="270" width="32" height="4" rx="2" fill="${p.ghost}"/>
    <rect x="38" y="277" width="22" height="3.5" rx="1.75" fill="${p.ghostSoft}"/>
  `;
}

function phoneFrame(p, uid, inner) {
  return `
    <rect x="0" y="0" width="480" height="300" fill="${mixHex(p.bg, p.primary, 0.06)}"/>
    <circle cx="110" cy="70" r="120" fill="url(#${uid}-glow)" opacity="0.45"/>
    <circle cx="370" cy="230" r="130" fill="url(#${uid}-glow2)" opacity="0.35"/>
    <!-- Left subtle ghost phone -->
    <g opacity="0.22" transform="translate(56 44) scale(0.86)">
      <rect x="0" y="0" width="124" height="248" rx="20" fill="${p.surface}" stroke="${p.border}" stroke-width="1.5"/>
      <rect x="16" y="34" width="92" height="48" rx="8" fill="${p.ghostSoft}"/>
      <rect x="16" y="92" width="72" height="7" rx="3.5" fill="${p.ghost}"/>
      <rect x="16" y="106" width="92" height="5" rx="2.5" fill="${p.ghostSoft}"/>
      <rect x="16" y="128" width="92" height="90" rx="10" fill="${p.ghostSoft}"/>
    </g>
    <!-- Right subtle ghost phone -->
    <g opacity="0.22" transform="translate(316 44) scale(0.86)">
      <rect x="0" y="0" width="124" height="248" rx="20" fill="${p.surface}" stroke="${p.border}" stroke-width="1.5"/>
      <rect x="16" y="34" width="92" height="78" rx="10" fill="${p.ghostSoft}"/>
      <rect x="16" y="124" width="92" height="26" rx="7" fill="${p.ghostSoft}"/>
      <rect x="16" y="158" width="92" height="26" rx="7" fill="${p.ghostSoft}"/>
      <rect x="16" y="196" width="92" height="24" rx="8" fill="${alpha(p.primary, 0.5)}"/>
    </g>
    <!-- Primary Center Phone -->
    <g transform="translate(174 16)">
      <rect x="-3" y="-3" width="138" height="274" rx="26" fill="${p.isDark ? '#050507' : '#d4d4d8'}" opacity="0.65"/>
      <rect x="0" y="0" width="132" height="268" rx="23" fill="${p.bg}" stroke="${p.border}" stroke-width="1.5"/>
      <rect x="44" y="8" width="44" height="11" rx="5.5" fill="${p.isDark ? '#000000' : '#18181b'}"/>
      <clipPath id="${uid}-phone">
        <rect x="3" y="3" width="126" height="262" rx="20"/>
      </clipPath>
      <g clip-path="url(#${uid}-phone)">
        ${inner}
      </g>
      <rect x="44" y="256" width="44" height="3.5" rx="1.75" fill="${p.ghost}"/>
    </g>
  `;
}

const LAYOUTS = {
  'hero-saas': (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    <circle cx="240" cy="140" r="170" fill="url(#${uid}-glow)" opacity="0.45"/>
    ${navBar(p, 28)}
    <rect x="190" y="84" width="100" height="16" rx="8" fill="${alpha(p.primary, 0.14)}" stroke="${alpha(p.primary, 0.35)}" stroke-width="0.75"/>
    <circle cx="201" cy="92" r="3" fill="${p.primary}"/>
    <rect x="209" y="90" width="68" height="4" rx="2" fill="${p.primary}" opacity="0.9"/>
    <rect x="108" y="112" width="264" height="13" rx="6.5" fill="${p.ink}" opacity="0.92"/>
    <rect x="148" y="131" width="184" height="13" rx="6.5" fill="${p.ink}" opacity="0.82"/>
    <rect x="144" y="154" width="192" height="4.5" rx="2.25" fill="${p.muted}"/>
    <rect x="176" y="163" width="128" height="4.5" rx="2.25" fill="${p.muted}"/>
    <rect x="176" y="180" width="64" height="20" rx="6" fill="${p.primary}"/>
    <rect x="248" y="180" width="56" height="20" rx="6" fill="${p.surface2}" stroke="${p.border}" stroke-width="0.9"/>
    <!-- Floating app preview card -->
    <rect x="64" y="216" width="352" height="84" rx="10" fill="${p.surface}" stroke="${p.border}" stroke-width="1"/>
    <rect x="78" y="230" width="70" height="58" rx="6" fill="${p.ghostSoft}"/>
    <rect x="158" y="230" width="174" height="12" rx="4" fill="${p.ghost}"/>
    <rect x="158" y="248" width="120" height="40" rx="6" fill="${alpha(p.primary, 0.14)}" stroke="${alpha(p.primary, 0.25)}" stroke-width="0.75"/>
    <polyline points="166,280 186,266 208,272 232,258 256,262 270,252" fill="none" stroke="${p.primary}" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="286" y="248" width="116" height="40" rx="6" fill="${p.ghostSoft}"/>
    <rect x="296" y="258" width="44" height="5" rx="2.5" fill="${p.ghost}"/>
    <rect x="296" y="268" width="90" height="4" rx="2" fill="${p.muted}"/>
    <rect x="296" y="276" width="70" height="4" rx="2" fill="${p.muted}"/>
  `,

  pricing: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${navBar(p, 28)}
    <rect x="176" y="80" width="128" height="10" rx="5" fill="${p.ink}" opacity="0.9"/>
    <rect x="156" y="96" width="168" height="4.5" rx="2.25" fill="${p.muted}"/>
    <rect x="200" y="109" width="80" height="16" rx="8" fill="${p.surface2}" stroke="${p.border}" stroke-width="0.75"/>
    <rect x="202" y="111" width="38" height="12" rx="6" fill="${p.primary}"/>
    <!-- 3 pricing tiers -->
    ${[0, 1, 2].map((i) => {
      const x = 32 + i * 142;
      const featured = i === 1;
      const y = featured ? 134 : 142;
      const h = featured ? 148 : 138;
      return `
        <rect x="${x}" y="${y}" width="132" height="${h}" rx="10" fill="${featured ? mixHex(p.surface, p.primary, 0.08) : p.surface}" stroke="${featured ? p.primary : p.border}" stroke-width="${featured ? 1.4 : 0.9}"/>
        ${featured ? `<rect x="${x + 76}" y="${y + 10}" width="44" height="11" rx="5.5" fill="${p.primary}"/>` : ''}
        <rect x="${x + 14}" y="${y + 14}" width="42" height="6" rx="3" fill="${featured ? p.primary : p.ink}" opacity="0.85"/>
        <rect x="${x + 14}" y="${y + 30}" width="54" height="14" rx="4" fill="${p.ink}" opacity="0.92"/>
        <rect x="${x + 72}" y="${y + 36}" width="22" height="4" rx="2" fill="${p.muted}"/>
        <rect x="${x + 14}" y="${y + 52}" width="104" height="18" rx="5" fill="${featured ? p.primary : p.surface2}" stroke="${featured ? 'none' : p.border}" stroke-width="0.8"/>
        <line x1="${x + 14}" y1="${y + 80}" x2="${x + 118}" y2="${y + 80}" stroke="${p.borderSoft}" stroke-width="1"/>
        ${[0, 1, 2, 3].map((r) => `
          <circle cx="${x + 19}" cy="${y + 92 + r * 12}" r="2.8" fill="${featured ? p.primary : p.ghost}"/>
          <rect x="${x + 28}" y="${y + 90 + r * 12}" width="${[72, 60, 82, 54][r]}" height="4" rx="2" fill="${p.muted}"/>
        `).join('')}
      `;
    }).join('')}
  `,

  dashboard: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${sidebarShell(p, 1)}
    <!-- Header -->
    <rect x="122" y="42" width="110" height="9" rx="4.5" fill="${p.ink}" opacity="0.9"/>
    <rect x="348" y="39" width="60" height="16" rx="5" fill="${p.surface2}" stroke="${p.border}" stroke-width="0.75"/>
    <rect x="414" y="39" width="48" height="16" rx="5" fill="${p.primary}"/>
    <!-- KPI cards -->
    ${[0, 1, 2].map((i) => {
      const x = 122 + i * 116;
      return `
        <rect x="${x}" y="68" width="108" height="52" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
        <rect x="${x + 10}" y="78" width="46" height="4" rx="2" fill="${p.muted}"/>
        <rect x="${x + 10}" y="89" width="54" height="11" rx="3.5" fill="${p.ink}" opacity="0.9"/>
        <rect x="${x + 10}" y="106" width="28" height="6" rx="3" fill="${alpha(i === 1 ? p.secondary : p.primary, 0.22)}"/>
      `;
    }).join('')}
    <!-- Main Chart -->
    <rect x="122" y="130" width="224" height="96" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    <rect x="134" y="142" width="68" height="5" rx="2.5" fill="${p.ink}" opacity="0.8"/>
    <path d="M134,208 L134,194 L164,184 L194,190 L224,170 L254,176 L284,158 L314,162 L334,148 L334,208 Z" fill="url(#${uid}-area)"/>
    <polyline points="134,194 164,184 194,190 224,170 254,176 284,158 314,162 334,148" fill="none" stroke="${p.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Activity list -->
    <rect x="356" y="130" width="106" height="96" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    <rect x="366" y="142" width="52" height="5" rx="2.5" fill="${p.ink}" opacity="0.8"/>
    ${[0, 1, 2, 3].map((r) => `
      <circle cx="372" cy="${162 + r * 16}" r="4" fill="${alpha([p.primary, p.secondary, p.tertiary, p.primary][r], 0.4)}"/>
      <rect x="382" y="${158 + r * 16}" width="${[54, 62, 46, 58][r]}" height="4" rx="2" fill="${p.ghost}"/>
      <rect x="382" y="${164 + r * 16}" width="30" height="3" rx="1.5" fill="${p.ghostSoft}"/>
    `).join('')}
    <!-- Table -->
    <rect x="122" y="236" width="340" height="52" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    <rect x="134" y="246" width="316" height="8" rx="3" fill="${p.ghostSoft}"/>
    <rect x="134" y="262" width="90" height="4.5" rx="2" fill="${p.ghost}"/>
    <rect x="250" y="262" width="54" height="4.5" rx="2" fill="${p.muted}"/>
    <rect x="394" y="260" width="42" height="9" rx="4.5" fill="${alpha(p.primary, 0.2)}"/>
    <rect x="134" y="275" width="76" height="4.5" rx="2" fill="${p.ghost}"/>
    <rect x="250" y="275" width="48" height="4.5" rx="2" fill="${p.muted}"/>
    <rect x="394" y="273" width="42" height="9" rx="4.5" fill="${alpha(p.secondary, 0.2)}"/>
  `,

  auth: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    <circle cx="140" cy="170" r="140" fill="url(#${uid}-glow)" opacity="0.4"/>
    <!-- Left brand pane -->
    <rect x="0" y="28" width="218" height="272" fill="${p.surface}"/>
    <line x1="218" y1="28" x2="218" y2="300" stroke="${p.border}" stroke-width="1"/>
    <rect x="28" y="54" width="22" height="22" rx="6" fill="${p.primary}"/>
    <rect x="28" y="138" width="150" height="10" rx="5" fill="${p.ink}" opacity="0.88"/>
    <rect x="28" y="154" width="118" height="10" rx="5" fill="${p.ink}" opacity="0.7"/>
    <rect x="28" y="176" width="144" height="4.5" rx="2.25" fill="${p.muted}"/>
    <rect x="28" y="185" width="112" height="4.5" rx="2.25" fill="${p.muted}"/>
    <rect x="28" y="246" width="154" height="32" rx="7" fill="${p.ghostSoft}" stroke="${p.borderSoft}" stroke-width="0.75"/>
    <circle cx="44" cy="262" r="7" fill="${alpha(p.primary, 0.45)}"/>
    <rect x="57" y="257" width="84" height="4" rx="2" fill="${p.ghost}"/>
    <rect x="57" y="264" width="54" height="3.5" rx="1.75" fill="${p.muted}"/>
    <!-- Right form -->
    <rect x="272" y="64" width="156" height="202" rx="12" fill="${p.surface}" stroke="${p.border}" stroke-width="0.9"/>
    <rect x="292" y="84" width="76" height="9" rx="4.5" fill="${p.ink}" opacity="0.9"/>
    <rect x="292" y="99" width="108" height="4" rx="2" fill="${p.muted}"/>
    <rect x="292" y="116" width="116" height="22" rx="6" fill="${p.surface2}" stroke="${p.border}" stroke-width="0.8"/>
    <rect x="292" y="146" width="116" height="22" rx="6" fill="${p.surface2}" stroke="${p.border}" stroke-width="0.8"/>
    <line x1="292" y1="179" x2="340" y2="179" stroke="${p.borderSoft}" stroke-width="1"/>
    <line x1="360" y1="179" x2="408" y2="179" stroke="${p.borderSoft}" stroke-width="1"/>
    <rect x="292" y="190" width="116" height="20" rx="5" fill="${p.bg}" stroke="${p.border}" stroke-width="0.9"/>
    <rect x="292" y="218" width="116" height="22" rx="6" fill="${p.primary}"/>
    <rect x="316" y="249" width="68" height="3.5" rx="1.75" fill="${p.muted}"/>
  `,

  onboarding: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    <circle cx="240" cy="140" r="150" fill="url(#${uid}-glow)" opacity="0.35"/>
    <!-- Step progress -->
    <rect x="150" y="54" width="180" height="4" rx="2" fill="${p.ghostSoft}"/>
    <rect x="150" y="54" width="104" height="4" rx="2" fill="${p.primary}"/>
    <rect x="166" y="76" width="148" height="10" rx="5" fill="${p.ink}" opacity="0.9"/>
    <rect x="148" y="92" width="184" height="4.5" rx="2.25" fill="${p.muted}"/>
    <!-- Selectable option cards -->
    ${[0, 1, 2, 3].map((i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 104 + col * 140;
      const y = 114 + row * 64;
      const sel = i === 0 || i === 3;
      return `
        <rect x="${x}" y="${y}" width="130" height="54" rx="9" fill="${sel ? alpha(p.primary, 0.12) : p.surface}" stroke="${sel ? p.primary : p.border}" stroke-width="${sel ? 1.3 : 0.85}"/>
        <rect x="${x + 12}" y="${y + 12}" width="20" height="20" rx="6" fill="${sel ? p.primary : p.ghostSoft}"/>
        <circle cx="${x + 114}" cy="${y + 16}" r="5" fill="${sel ? p.primary : 'none'}" stroke="${sel ? p.primary : p.border}" stroke-width="1"/>
        <rect x="${x + 40}" y="${y + 14}" width="54" height="5" rx="2.5" fill="${p.ink}" opacity="0.85"/>
        <rect x="${x + 40}" y="${y + 24}" width="68" height="4" rx="2" fill="${p.muted}"/>
      `;
    }).join('')}
    <rect x="180" y="252" width="120" height="26" rx="7" fill="${p.primary}"/>
    <rect x="104" y="258" width="44" height="14" rx="4" fill="${p.ghostSoft}"/>
  `,

  checkout: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    <!-- Left order summary -->
    <rect x="0" y="28" width="212" height="272" fill="${p.surface}"/>
    <line x1="212" y1="28" x2="212" y2="300" stroke="${p.border}" stroke-width="1"/>
    <rect x="28" y="54" width="16" height="16" rx="4" fill="${p.primary}"/>
    <rect x="50" y="59" width="58" height="6" rx="3" fill="${p.ink}" opacity="0.85"/>
    <rect x="28" y="88" width="82" height="16" rx="4" fill="${p.ink}" opacity="0.92"/>
    <rect x="28" y="112" width="122" height="4" rx="2" fill="${p.muted}"/>
    ${[0, 1].map((i) => `
      <rect x="28" y="${138 + i * 38}" width="156" height="28" rx="6" fill="${p.ghostSoft}"/>
      <rect x="36" y="${146 + i * 38}" width="12" height="12" rx="3" fill="${alpha(i === 0 ? p.primary : p.secondary, 0.45)}"/>
      <rect x="54" y="${148 + i * 38}" width="66" height="4.5" rx="2" fill="${p.ghost}"/>
      <rect x="148" y="${148 + i * 38}" width="26" height="4.5" rx="2" fill="${p.ink}" opacity="0.7"/>
    `).join('')}
    <line x1="28" y1="224" x2="184" y2="224" stroke="${p.border}" stroke-width="1"/>
    <rect x="28" y="236" width="48" height="5" rx="2.5" fill="${p.muted}"/>
    <rect x="144" y="234" width="40" height="8" rx="3" fill="${p.ink}" opacity="0.9"/>
    <!-- Right payment form -->
    <rect x="244" y="52" width="204" height="24" rx="6" fill="${p.ink}" opacity="0.9"/>
    <rect x="244" y="88" width="70" height="4" rx="2" fill="${p.muted}"/>
    <rect x="244" y="96" width="204" height="22" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="0.9"/>
    <rect x="244" y="130" width="84" height="4" rx="2" fill="${p.muted}"/>
    <rect x="244" y="138" width="204" height="22" rx="5" fill="${p.surface}" stroke="${p.primary}" stroke-width="1.1"/>
    <rect x="244" y="168" width="98" height="22" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="0.9"/>
    <rect x="350" y="168" width="98" height="22" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="0.9"/>
    <rect x="244" y="202" width="204" height="22" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="0.9"/>
    <rect x="244" y="238" width="204" height="26" rx="7" fill="${p.primary}"/>
    <rect x="294" y="274" width="104" height="4" rx="2" fill="${p.muted}"/>
  `,

  settings: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${sidebarShell(p, 4)}
    <rect x="128" y="46" width="90" height="10" rx="5" fill="${p.ink}" opacity="0.9"/>
    <rect x="128" y="61" width="150" height="4" rx="2" fill="${p.muted}"/>
    <line x1="128" y1="78" x2="454" y2="78" stroke="${p.borderSoft}" stroke-width="1"/>
    ${[0, 1, 2, 3].map((i) => {
      const y = 94 + i * 44;
      const isToggle = i === 1 || i === 2;
      return `
        <rect x="128" y="${y}" width="84" height="6" rx="3" fill="${p.ink}" opacity="0.82"/>
        <rect x="128" y="${y + 11}" width="128" height="4" rx="2" fill="${p.muted}"/>
        ${isToggle
          ? `<rect x="416" y="${y + 2}" width="32" height="17" rx="8.5" fill="${i === 1 ? p.primary : p.ghostSoft}" stroke="${p.border}" stroke-width="0.75"/>
             <circle cx="${i === 1 ? 439 : 425}" cy="${y + 10.5}" r="6" fill="#fff"/>`
          : `<rect x="300" y="${y}" width="148" height="22" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>`
        }
        <line x1="128" y1="${y + 32}" x2="454" y2="${y + 32}" stroke="${p.borderSoft}" stroke-width="1"/>
      `;
    }).join('')}
    <rect x="378" y="266" width="70" height="20" rx="5" fill="${p.primary}"/>
  `,

  search: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${navBar(p, 28)}
    <!-- Big search bar -->
    <rect x="64" y="84" width="352" height="34" rx="10" fill="${p.surface}" stroke="${p.primary}" stroke-width="1.2"/>
    <circle cx="84" cy="101" r="6" fill="none" stroke="${p.primary}" stroke-width="1.8"/>
    <line x1="88.5" y1="105.5" x2="93" y2="110" stroke="${p.primary}" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="104" y="98" width="140" height="6" rx="3" fill="${p.ink}" opacity="0.8"/>
    <rect x="380" y="93" width="24" height="16" rx="4" fill="${p.ghostSoft}"/>
    <!-- Filter pills -->
    ${[0, 1, 2, 3, 4].map((i) => `
      <rect x="${64 + i * 62}" y="128" width="54" height="16" rx="8" fill="${i === 0 ? alpha(p.primary, 0.2) : p.surface}" stroke="${i === 0 ? p.primary : p.border}" stroke-width="0.8"/>
    `).join('')}
    <!-- Results grid -->
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 64 + col * 121;
      const y = 158 + row * 66;
      return `
        <rect x="${x}" y="${y}" width="110" height="56" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="0.8"/>
        <rect x="${x + 8}" y="${y + 8}" width="94" height="24" rx="4" fill="${alpha(i % 2 === 0 ? p.primary : p.secondary, 0.14)}"/>
        <rect x="${x + 8}" y="${y + 38}" width="58" height="4.5" rx="2" fill="${p.ink}" opacity="0.78"/>
        <rect x="${x + 8}" y="${y + 46}" width="38" height="3.5" rx="1.75" fill="${p.muted}"/>
      `;
    }).join('')}
  `,

  feed: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${sidebarShell(p, 0)}
    <!-- Composer / Feed cards -->
    <rect x="122" y="42" width="222" height="52" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    <circle cx="140" cy="60" r="9" fill="${alpha(p.primary, 0.4)}"/>
    <rect x="156" y="54" width="144" height="5" rx="2.5" fill="${p.muted}"/>
    <rect x="292" y="72" width="42" height="14" rx="4" fill="${p.primary}"/>
    ${[0, 1].map((i) => {
      const y = 104 + i * 94;
      return `
        <rect x="122" y="${y}" width="222" height="84" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
        <circle cx="140" cy="${y + 18}" r="8" fill="${alpha(i === 0 ? p.secondary : p.primary, 0.4)}"/>
        <rect x="154" y="${y + 13}" width="64" height="5" rx="2.5" fill="${p.ink}" opacity="0.85"/>
        <rect x="154" y="${y + 21}" width="40" height="3.5" rx="1.75" fill="${p.muted}"/>
        <rect x="134" y="${y + 34}" width="198" height="4" rx="2" fill="${p.ghost}"/>
        <rect x="134" y="${y + 42}" width="160" height="4" rx="2" fill="${p.muted}"/>
        <rect x="134" y="${y + 52}" width="198" height="22" rx="5" fill="${p.ghostSoft}"/>
      `;
    }).join('')}
    <!-- Right rail -->
    <rect x="356" y="42" width="106" height="106" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    <rect x="366" y="54" width="54" height="5" rx="2.5" fill="${p.ink}" opacity="0.85"/>
    ${[0, 1, 2, 3].map((r) => `
      <rect x="366" y="${70 + r * 18}" width="84" height="10" rx="3" fill="${p.ghostSoft}"/>
    `).join('')}
    <rect x="356" y="158" width="106" height="86" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    <rect x="366" y="170" width="60" height="5" rx="2.5" fill="${p.ink}" opacity="0.85"/>
    ${[0, 1, 2].map((r) => `
      <circle cx="374" cy="${190 + r * 18}" r="5.5" fill="${alpha(p.primary, 0.28)}"/>
      <rect x="385" y="${188 + r * 18}" width="44" height="4" rx="2" fill="${p.ghost}"/>
    `).join('')}
  `,

  profile: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    <rect x="0" y="28" width="480" height="72" fill="url(#${uid}-banner)"/>
    <circle cx="76" cy="100" r="28" fill="${p.bg}"/>
    <circle cx="76" cy="100" r="24" fill="${alpha(p.primary, 0.55)}" stroke="${p.primary}" stroke-width="1.5"/>
    <rect x="380" y="108" width="64" height="20" rx="6" fill="${p.primary}"/>
    <rect x="312" y="108" width="60" height="20" rx="6" fill="${p.surface2}" stroke="${p.border}" stroke-width="0.8"/>
    <rect x="48" y="138" width="112" height="10" rx="5" fill="${p.ink}" opacity="0.92"/>
    <rect x="48" y="154" width="194" height="4.5" rx="2.25" fill="${p.muted}"/>
    <rect x="48" y="168" width="54" height="5" rx="2.5" fill="${p.ghost}"/>
    <rect x="114" y="168" width="54" height="5" rx="2.5" fill="${p.ghost}"/>
    <line x1="48" y1="188" x2="444" y2="188" stroke="${p.border}" stroke-width="1"/>
    <rect x="48" y="186" width="48" height="2.5" fill="${p.primary}"/>
    ${[0, 1, 2].map((i) => `
      <rect x="${48 + i * 136}" y="202" width="124" height="82" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
      <rect x="${58 + i * 136}" y="212" width="104" height="40" rx="5" fill="${alpha([p.primary, p.secondary, p.tertiary][i], 0.16)}"/>
      <rect x="${58 + i * 136}" y="260" width="68" height="5" rx="2.5" fill="${p.ink}" opacity="0.78"/>
      <rect x="${58 + i * 136}" y="270" width="44" height="4" rx="2" fill="${p.muted}"/>
    `).join('')}
  `,

  empty: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${sidebarShell(p, 2)}
    <circle cx="292" cy="146" r="68" fill="url(#${uid}-glow)" opacity="0.35"/>
    <rect x="256" y="96" width="72" height="58" rx="14" fill="${p.surface}" stroke="${p.border}" stroke-width="1.2"/>
    <rect x="272" y="112" width="40" height="26" rx="6" fill="none" stroke="${p.primary}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <circle cx="292" cy="125" r="5" fill="${alpha(p.primary, 0.35)}"/>
    <rect x="216" y="172" width="152" height="10" rx="5" fill="${p.ink}" opacity="0.9"/>
    <rect x="196" y="190" width="192" height="4.5" rx="2.25" fill="${p.muted}"/>
    <rect x="220" y="199" width="144" height="4.5" rx="2.25" fill="${p.muted}"/>
    <rect x="234" y="218" width="116" height="24" rx="7" fill="${p.primary}"/>
  `,

  docs: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    <rect x="0" y="28" width="106" height="272" fill="${p.surface}"/>
    <line x1="106" y1="28" x2="106" y2="300" stroke="${p.border}" stroke-width="1"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `
      <rect x="${i % 3 === 0 ? 16 : 24}" y="${48 + i * 24}" width="${[52, 62, 48, 56, 58, 44, 50, 60][i]}" height="${i % 3 === 0 ? 5.5 : 4.2}" rx="2.2" fill="${i === 2 ? p.primary : i % 3 === 0 ? p.ink : p.muted}" opacity="${i === 2 ? 1 : 0.72}"/>
    `).join('')}
    <!-- Main prose -->
    <rect x="132" y="48" width="148" height="11" rx="5.5" fill="${p.ink}" opacity="0.92"/>
    ${lines(132, 69, [216, 198, 174], 4.2, 7, p.muted)}
    <!-- Code block -->
    <rect x="132" y="108" width="236" height="72" rx="8" fill="${p.isDark ? '#050508' : '#18181b'}" stroke="${p.border}" stroke-width="0.9"/>
    <circle cx="144" cy="119" r="2.2" fill="rgba(255,255,255,0.25)"/>
    <circle cx="152" cy="119" r="2.2" fill="rgba(255,255,255,0.25)"/>
    <rect x="144" y="132" width="62" height="4" rx="2" fill="${p.primary}"/>
    <rect x="212" y="132" width="90" height="4" rx="2" fill="rgba(255,255,255,0.35)"/>
    <rect x="156" y="143" width="110" height="4" rx="2" fill="${p.secondary}"/>
    <rect x="156" y="154" width="76" height="4" rx="2" fill="rgba(255,255,255,0.3)"/>
    <rect x="144" y="165" width="44" height="4" rx="2" fill="${p.primary}"/>
    ${lines(132, 194, [110, 218, 200, 168], 4.5, 8, p.ghost)}
    <rect x="132" y="248" width="236" height="32" rx="7" fill="${alpha(p.primary, 0.1)}" stroke="${alpha(p.primary, 0.3)}" stroke-width="0.8"/>
    <!-- Right TOC -->
    <line x1="388" y1="28" x2="388" y2="300" stroke="${p.borderSoft}" stroke-width="1"/>
    <rect x="400" y="50" width="44" height="4" rx="2" fill="${p.ink}" opacity="0.7"/>
    ${lines(400, 66, [58, 46, 54, 40, 50], 3.5, 10, p.muted)}
  `,

  changelog: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${navBar(p, 28)}
    <rect x="64" y="84" width="110" height="11" rx="5.5" fill="${p.ink}" opacity="0.92"/>
    <line x1="120" y1="114" x2="120" y2="288" stroke="${p.border}" stroke-width="1"/>
    ${[0, 1].map((i) => {
      const y = 114 + i * 94;
      return `
        <rect x="48" y="${y}" width="54" height="12" rx="6" fill="${alpha(i === 0 ? p.primary : p.secondary, 0.18)}"/>
        <circle cx="120" cy="${y + 6}" r="4.5" fill="${i === 0 ? p.primary : p.ghost}" stroke="${p.bg}" stroke-width="1.5"/>
        <rect x="142" y="${y}" width="176" height="8" rx="4" fill="${p.ink}" opacity="0.88"/>
        <rect x="142" y="${y + 16}" width="268" height="4" rx="2" fill="${p.muted}"/>
        <rect x="142" y="${y + 24}" width="220" height="4" rx="2" fill="${p.muted}"/>
        <rect x="142" y="${y + 36}" width="286" height="42" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
        <rect x="156" y="${y + 48}" width="120" height="18" rx="4" fill="${alpha(i === 0 ? p.primary : p.tertiary, 0.16)}"/>
        <rect x="286" y="${y + 50}" width="124" height="4" rx="2" fill="${p.ghost}"/>
        <rect x="286" y="${y + 59}" width="88" height="4" rx="2" fill="${p.muted}"/>
      `;
    }).join('')}
  `,

  command: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    <!-- Dimmed background dashboard -->
    <g opacity="0.28">
      ${sidebarShell(p, 0)}
      <rect x="122" y="48" width="336" height="58" rx="8" fill="${p.surface}"/>
      <rect x="122" y="120" width="162" height="120" rx="8" fill="${p.surface}"/>
      <rect x="296" y="120" width="162" height="120" rx="8" fill="${p.surface}"/>
    </g>
    <!-- Command Palette modal -->
    <rect x="108" y="64" width="264" height="190" rx="12" fill="${p.surface}" stroke="${p.primary}" stroke-width="1.2"/>
    <circle cx="128" cy="86" r="5.5" fill="none" stroke="${p.primary}" stroke-width="1.6"/>
    <line x1="132" y1="90" x2="136" y2="94" stroke="${p.primary}" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="144" y="83" width="118" height="6" rx="3" fill="${p.ink}" opacity="0.88"/>
    <line x1="108" y1="106" x2="372" y2="106" stroke="${p.border}" stroke-width="1"/>
    ${[0, 1, 2, 3, 4].map((i) => {
      const y = 114 + i * 26;
      const act = i === 0;
      return `
        ${act ? `<rect x="116" y="${y}" width="248" height="22" rx="6" fill="${alpha(p.primary, 0.18)}"/>` : ''}
        <rect x="126" y="${y + 7}" width="8" height="8" rx="2.5" fill="${act ? p.primary : p.ghost}"/>
        <rect x="142" y="${y + 8.5}" width="${[96, 118, 82, 108, 72][i]}" height="4.5" rx="2.2" fill="${act ? p.ink : p.muted}"/>
        <rect x="334" y="${y + 6}" width="22" height="10" rx="3" fill="${p.ghostSoft}"/>
      `;
    }).join('')}
  `,

  kanban: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${sidebarShell(p, 1)}
    <rect x="122" y="42" width="102" height="9" rx="4.5" fill="${p.ink}" opacity="0.9"/>
    <rect x="404" y="39" width="58" height="16" rx="5" fill="${p.primary}"/>
    ${[0, 1, 2].map((col) => {
      const x = 122 + col * 116;
      const counts = [3, 2, 3];
      return `
        <rect x="${x}" y="68" width="108" height="220" rx="8" fill="${p.ghostSoft}" stroke="${p.borderSoft}" stroke-width="0.8"/>
        <circle cx="${x + 14}" cy="82" r="3.5" fill="${[p.muted, p.primary, p.secondary][col]}"/>
        <rect x="${x + 22}" y="80" width="44" height="4.5" rx="2" fill="${p.ink}" opacity="0.8"/>
        ${Array.from({ length: counts[col] }).map((_, r) => {
          const y = 96 + r * 58;
          return `
            <rect x="${x + 6}" y="${y}" width="96" height="50" rx="6" fill="${p.surface}" stroke="${p.border}" stroke-width="0.8"/>
            <rect x="${x + 14}" y="${y + 10}" width="${[64, 72, 56][r]}" height="4.5" rx="2" fill="${p.ink}" opacity="0.82"/>
            <rect x="${x + 14}" y="${y + 20}" width="50" height="3.5" rx="1.75" fill="${p.muted}"/>
            <rect x="${x + 14}" y="${y + 33}" width="26" height="8" rx="4" fill="${alpha([p.primary, p.secondary, p.tertiary][(col + r) % 3], 0.22)}"/>
            <circle cx="${x + 88}" cy="${y + 37}" r="4.5" fill="${p.ghost}"/>
          `;
        }).join('')}
      `;
    }).join('')}
  `,

  chat: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${sidebarShell(p, 0)}
    <circle cx="290" cy="140" r="110" fill="url(#${uid}-glow)" opacity="0.22"/>
    <!-- User message -->
    <rect x="242" y="54" width="210" height="34" rx="10" fill="${alpha(p.primary, 0.18)}" stroke="${alpha(p.primary, 0.35)}" stroke-width="0.8"/>
    <rect x="256" y="64" width="166" height="4.5" rx="2.2" fill="${p.ink}" opacity="0.88"/>
    <rect x="256" y="73" width="124" height="4" rx="2" fill="${p.muted}"/>
    <!-- AI response -->
    <circle cx="136" cy="116" r="10" fill="${p.primary}"/>
    <rect x="154" y="106" width="266" height="84" rx="10" fill="${p.surface}" stroke="${p.border}" stroke-width="0.9"/>
    ${lines(168, 120, [224, 198, 212], 4.2, 7, p.ghost)}
    <rect x="168" y="152" width="234" height="26" rx="6" fill="${p.ghostSoft}"/>
    <rect x="178" y="160" width="90" height="4" rx="2" fill="${p.primary}"/>
    <rect x="178" y="168" width="144" height="3.5" rx="1.75" fill="${p.muted}"/>
    <!-- User follow-up -->
    <rect x="306" y="202" width="146" height="26" rx="10" fill="${alpha(p.primary, 0.18)}"/>
    <rect x="320" y="213" width="112" height="4.5" rx="2.2" fill="${p.ink}" opacity="0.85"/>
    <!-- Composer -->
    <rect x="126" y="246" width="326" height="38" rx="10" fill="${p.surface}" stroke="${p.border}" stroke-width="1"/>
    <rect x="142" y="262" width="126" height="4.5" rx="2.2" fill="${p.muted}"/>
    <rect x="418" y="253" width="24" height="24" rx="7" fill="${p.primary}"/>
  `,

  analytics: (p, uid, app) => `
    ${browserChrome(p, uid, app)}
    ${sidebarShell(p, 3)}
    <rect x="122" y="42" width="116" height="9" rx="4.5" fill="${p.ink}" opacity="0.9"/>
    <rect x="342" y="39" width="120" height="16" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="0.8"/>
    <!-- Big dual line chart -->
    <rect x="122" y="68" width="340" height="114" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    <rect x="136" y="80" width="76" height="5" rx="2.5" fill="${p.ink}" opacity="0.82"/>
    ${[0, 1, 2].map((i) => `<line x1="136" y1="${106 + i * 24}" x2="448" y2="${106 + i * 24}" stroke="${p.borderSoft}" stroke-width="1"/>`).join('')}
    <path d="M136,168 L136,144 L176,132 L216,140 L256,118 L296,124 L336,102 L376,110 L416,96 L448,90 L448,168 Z" fill="url(#${uid}-area)"/>
    <polyline points="136,144 176,132 216,140 256,118 296,124 336,102 376,110 416,96 448,90" fill="none" stroke="${p.primary}" stroke-width="2" stroke-linecap="round"/>
    <polyline points="136,158 176,152 216,146 256,150 296,138 336,142 376,128 416,132 448,122" fill="none" stroke="${p.secondary}" stroke-width="1.6" stroke-dasharray="4 3" stroke-linecap="round"/>
    <!-- Bottom bar + donut -->
    <rect x="122" y="192" width="210" height="96" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const h = [30, 50, 40, 62, 46, 56, 36, 48][i];
      return `<rect x="${138 + i * 23}" y="${274 - h}" width="13" height="${h}" rx="3" fill="${i === 3 || i === 5 ? p.primary : alpha(p.primary, 0.28)}"/>`;
    }).join('')}
    <rect x="342" y="192" width="120" height="96" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.85"/>
    <circle cx="402" cy="242" r="24" fill="none" stroke="${p.ghostSoft}" stroke-width="8"/>
    <circle cx="402" cy="242" r="24" fill="none" stroke="${p.primary}" stroke-width="8" stroke-dasharray="96 151" stroke-linecap="round" transform="rotate(-90 402 242)"/>
    <circle cx="402" cy="242" r="24" fill="none" stroke="${p.secondary}" stroke-width="8" stroke-dasharray="36 151" stroke-dashoffset="-96" stroke-linecap="round" transform="rotate(-90 402 242)"/>
  `,

  'mobile-home': (p, uid) =>
    phoneFrame(
      p,
      uid,
      `
      <rect x="12" y="30" width="54" height="6" rx="3" fill="${p.ink}" opacity="0.9"/>
      <circle cx="110" cy="33" r="9" fill="${alpha(p.primary, 0.35)}"/>
      <rect x="12" y="48" width="108" height="64" rx="12" fill="url(#${uid}-banner)"/>
      <rect x="22" y="62" width="46" height="6" rx="3" fill="#fff" opacity="0.92"/>
      <rect x="22" y="74" width="68" height="4" rx="2" fill="#fff" opacity="0.7"/>
      <rect x="22" y="88" width="40" height="14" rx="5" fill="#fff" opacity="0.9"/>
      <rect x="12" y="124" width="50" height="42" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.8"/>
      <rect x="70" y="124" width="50" height="42" rx="9" fill="${p.surface}" stroke="${p.border}" stroke-width="0.8"/>
      ${[0, 1].map((i) => `
        <rect x="12" y="${178 + i * 32}" width="108" height="26" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="0.75"/>
        <circle cx="26" cy="${191 + i * 32}" r="6" fill="${alpha(i === 0 ? p.primary : p.secondary, 0.4)}"/>
        <rect x="38" y="${187 + i * 32}" width="48" height="4" rx="2" fill="${p.ink}" opacity="0.8"/>
        <rect x="38" y="${194 + i * 32}" width="32" height="3" rx="1.5" fill="${p.muted}"/>
      `).join('')}
      `
    ),

  'mobile-paywall': (p, uid) =>
    phoneFrame(
      p,
      uid,
      `
      <rect x="0" y="0" width="132" height="86" fill="url(#${uid}-banner)"/>
      <circle cx="66" cy="52" r="18" fill="${alpha('#ffffff', 0.22)}" stroke="${alpha('#ffffff', 0.5)}" stroke-width="1"/>
      <rect x="26" y="96" width="80" height="8" rx="4" fill="${p.ink}" opacity="0.92"/>
      <rect x="36" y="109" width="60" height="4" rx="2" fill="${p.muted}"/>
      ${[0, 1, 2].map((i) => `
        <circle cx="20" cy="${128 + i * 14}" r="3" fill="${p.primary}"/>
        <rect x="28" y="${126 + i * 14}" width="${[72, 82, 64][i]}" height="4" rx="2" fill="${p.ghost}"/>
      `).join('')}
      <rect x="12" y="170" width="108" height="28" rx="8" fill="${alpha(p.primary, 0.16)}" stroke="${p.primary}" stroke-width="1.2"/>
      <rect x="22" y="179" width="42" height="4.5" rx="2" fill="${p.ink}"/>
      <rect x="86" y="179" width="24" height="4.5" rx="2" fill="${p.primary}"/>
      <rect x="12" y="204" width="108" height="22" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="0.8"/>
      <rect x="12" y="232" width="108" height="20" rx="10" fill="${p.primary}"/>
      `
    ),

  'mobile-onboarding': (p, uid) =>
    phoneFrame(
      p,
      uid,
      `
      <circle cx="66" cy="96" r="52" fill="url(#${uid}-glow)" opacity="0.5"/>
      <rect x="28" y="54" width="76" height="76" rx="20" fill="${p.surface}" stroke="${p.primary}" stroke-width="1.2"/>
      <rect x="44" y="70" width="44" height="44" rx="12" fill="url(#${uid}-banner)"/>
      <rect x="20" y="146" width="92" height="8" rx="4" fill="${p.ink}" opacity="0.92"/>
      <rect x="30" y="160" width="72" height="4" rx="2" fill="${p.muted}"/>
      <rect x="40" y="168" width="52" height="4" rx="2" fill="${p.muted}"/>
      <circle cx="56" cy="196" r="3" fill="${p.primary}"/>
      <circle cx="66" cy="196" r="3" fill="${p.ghost}"/>
      <circle cx="76" cy="196" r="3" fill="${p.ghost}"/>
      <rect x="14" y="216" width="104" height="24" rx="12" fill="${p.primary}"/>
      `
    ),
};

let seq = 0;

/**
 * Generates a crisp, self-contained inline SVG string representing a UI layout blueprint.
 * @param {string} layout - Blueprint key (e.g., 'hero-saas', 'pricing', 'dashboard', etc.)
 * @param {string[]} palette - Array of hex color codes from the item
 * @param {'dark'|'light'} theme - Visual theme
 * @param {string} [title] - Optional title for accessibility
 * @param {string} [app] - Optional app name shown subtly in chrome
 * @returns {string} SVG markup string
 */
export function renderBlueprintSvg(layout = 'hero-saas', palette = [], theme = 'dark', title = '', app = '') {
  const uid = `ob-bp-${++seq}`;
  const p = derivePalette(palette, theme);
  const draw = LAYOUTS[layout] || LAYOUTS['hero-saas'];
  const ariaLabel = escSvg(title ? `${title} — ${app || layout} UI blueprint` : `${layout} UI blueprint`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" role="img" aria-label="${ariaLabel}" preserveAspectRatio="xMidYMid slice" class="blueprint-svg">
  <defs>
    <radialGradient id="${uid}-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.primary}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${p.primary}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${uid}-glow2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.secondary}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${p.secondary}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}-area" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.primary}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${p.primary}" stop-opacity="0.02"/>
    </linearGradient>
    <linearGradient id="${uid}-banner" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.primary}"/>
      <stop offset="100%" stop-color="${p.secondary}"/>
    </linearGradient>
    <pattern id="${uid}-dots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="0.7" fill="${p.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)'}"/>
    </pattern>
  </defs>
  <rect width="480" height="300" fill="${p.bg}"/>
  <rect width="480" height="300" fill="url(#${uid}-dots)"/>
  ${draw(p, uid, app)}
</svg>`;
}

export const BLUEPRINT_KEYS = Object.keys(LAYOUTS);
