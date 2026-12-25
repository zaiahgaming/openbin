// Curated Canva page section catalog for OpenBin.
// Each item conforms to SectionItem in src/lib/types.d.ts.

export const CANVA_SECTIONS = [
  {
    id: 'canva-sec-hero',
    kind: 'section',
    title: 'Canva Gradient Creative Hero',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    sourceUrl: 'https://www.canva.com',
    category: 'Design',
    sectionType: 'Hero',
    theme: 'light',
    elements: ['Cyan-to-Violet Gradient Headline', 'Centered Display H1', 'Dual CTA Row', 'Floating Design Previews', 'Template Category Chips'],
    tags: ['hero', 'canva', 'gradient', 'creative', 'light', 'templates'],
    layout: 'hero-saas',
    palette: ['#FFFFFF', '#F4F5F7', '#00C4CC', '#7D2AE8', '#0E1318'],
    typography: { heading: 'Canva Sans', body: 'Inter' },
    summary: 'Signature bright hero framing a bold cyan-to-violet gradient headline above rounded floating collage cards of decks, posters, social posts, and videos.',
    uxTakeaways: [
      'Reserve the signature cyan-to-violet gradient exclusively for the headline accent and primary CTA to keep surrounding cards calm.',
      'Surround the hero copy with recognizable output artifacts (slides, reels, flyers) so visitors grasp product breadth in under two seconds.'
    ],
    popularity: 97,
    updatedAt: '2026-12-20'
  },
  {
    id: 'canva-sec-bento-grid',
    kind: 'section',
    title: 'Canva Visual Suite Bento Grid',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    sourceUrl: 'https://www.canva.com/features/',
    category: 'Design',
    sectionType: 'Bento Grid',
    theme: 'light',
    elements: ['Asymmetric Pastel Tiles', 'Docs & Whiteboards Cards', 'Presentations Tile', 'Video & Print Mockups', 'Inline Explore Links'],
    tags: ['bento', 'canva', 'visual-suite', 'pastel', 'light', 'grid'],
    layout: 'dashboard',
    palette: ['#FFFFFF', '#F2E7FE', '#00C4CC', '#7D2AE8', '#0E1318'],
    typography: { heading: 'Canva Sans', body: 'Inter' },
    summary: 'Color-coded asymmetric bento grid giving each Canva Visual Suite surface—Docs, Presentations, Whiteboards, Video, and Print—its own distinct rounded tile and UI vignette.',
    uxTakeaways: [
      'Assign subtle, distinct pastel backgrounds per product pillar so multi-product suites stay visually scannable without clutter.',
      'Pair every tile with one cropped in-app artifact rather than long feature descriptions.'
    ],
    popularity: 95,
    updatedAt: '2026-12-19'
  },
  {
    id: 'canva-sec-feature-grid',
    kind: 'section',
    title: 'Canva Magic Studio AI Feature Grid',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    sourceUrl: 'https://www.canva.com/magic-studio/',
    category: 'Design',
    sectionType: 'Feature Grid',
    theme: 'dark',
    elements: ['AI Sparkle Badges', '3-Column Capability Cards', 'Before/After Visual Frames', 'Prompt Hint Pills'],
    tags: ['feature-grid', 'canva', 'ai', 'magic-studio', 'dark', 'cards'],
    layout: 'dashboard',
    palette: ['#0E1318', '#1A1F2E', '#7D2AE8', '#00C4CC', '#F4F5F7'],
    typography: { heading: 'Canva Sans', body: 'Inter' },
    summary: 'High-contrast dark feature grid showcasing Magic Design, Magic Write, Magic Eraser, and Magic Switch with glowing violet-cyan badges and cropped before/after previews.',
    uxTakeaways: [
      'Lead each AI card with a concrete verb-driven outcome ("Erase distractions", "Switch formats") instead of model jargon.',
      'Use a darker canvas for AI generation bands to create visual drama and make colorful output previews pop.'
    ],
    popularity: 94,
    updatedAt: '2026-12-18'
  },
  {
    id: 'canva-sec-pricing-table',
    kind: 'section',
    title: 'Canva Free, Pro & Teams Pricing Table',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    sourceUrl: 'https://www.canva.com/pricing/',
    category: 'Design',
    sectionType: 'Pricing Table',
    theme: 'light',
    elements: ['Billing Toggle (Monthly/Yearly)', '3-Tier Plan Cards', 'Most Popular Badge', 'Crown Pro Icons', 'Primary Violet CTAs'],
    tags: ['pricing-table', 'canva', 'tiers', 'freemium', 'light', 'saas'],
    layout: 'pricing',
    palette: ['#FFFFFF', '#F4F5F7', '#5B3FE5', '#7D2AE8', '#0E1318'],
    typography: { heading: 'Canva Sans', body: 'Inter' },
    summary: 'Conversion-focused three-column pricing strip separating Free, Pro, and Teams with a crisp annual savings toggle, golden crown markers, and a soft-bordered recommended Pro card.',
    uxTakeaways: [
      'Highlight annual savings directly inside the billing toggle pill to nudge self-serve upgrades toward yearly commitments.',
      'Anchor every Pro-only benefit with a tiny recognizable glyph (the Pro crown) consistent with the in-editor upsell experience.'
    ],
    popularity: 93,
    updatedAt: '2026-12-17'
  },
  {
    id: 'canva-sec-comparison-table',
    kind: 'section',
    title: 'Canva Plan Feature Comparison Matrix',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    sourceUrl: 'https://www.canva.com/pricing/',
    category: 'Design',
    sectionType: 'Comparison Table',
    theme: 'light',
    elements: ['Sticky Plan Header Bar', 'Grouped Category Rows', 'Quota Counters', 'Check/Dash Glyphs', 'Tooltip Help Icons'],
    tags: ['comparison', 'table', 'canva', 'pricing', 'sticky', 'light'],
    layout: 'pricing',
    palette: ['#FFFFFF', '#F8F9FA', '#5B3FE5', '#00C4CC', '#0E1318'],
    typography: { heading: 'Canva Sans', body: 'Inter' },
    summary: 'Structured feature comparison matrix grouping Design, AI Tools, Brand Controls, and Storage quotas under a sticky header row for effortless Free vs. Pro vs. Enterprise evaluation.',
    uxTakeaways: [
      'Keep plan headers and primary CTAs pinned during vertical scroll so buyers never lose column context.',
      'Combine concise quota numbers (storage GB, AI uses, brand kits) with subtle info tooltips to avoid bloated cell heights.'
    ],
    popularity: 89,
    updatedAt: '2026-12-15'
  },
  {
    id: 'canva-sec-interactive-demo',
    kind: 'section',
    title: 'Canva Magic Switch Interactive Demo',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    sourceUrl: 'https://www.canva.com/magic-studio/',
    category: 'Design',
    sectionType: 'Interactive Demo',
    theme: 'light',
    elements: ['Format Switcher Tabs', 'Live Canvas Preview', 'Before/After Slider', 'Prompt Input Pill', 'Try It CTA'],
    tags: ['demo', 'interactive', 'canva', 'magic-switch', 'live-preview', 'light'],
    layout: 'docs',
    palette: ['#F4F5F7', '#FFFFFF', '#00C4CC', '#7D2AE8', '#0E1318'],
    typography: { heading: 'Canva Sans', body: 'Inter' },
    summary: 'Hands-on marketing sandbox letting visitors switch a single poster between Presentation, Instagram Story, Doc, and Email Header formats right on the landing page.',
    uxTakeaways: [
      'Let prospective users trigger one signature "aha" transformation without signing up to prove immediate time savings.',
      'Keep the interactive controls to 3–4 tactile pills so the live preview stays the unmistakable focal point.'
    ],
    popularity: 92,
    updatedAt: '2026-12-16'
  },
  {
    id: 'canva-sec-social-proof',
    kind: 'section',
    title: 'Canva Enterprise & Global Teams Logo Cloud',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    sourceUrl: 'https://www.canva.com/teams/',
    category: 'Design',
    sectionType: 'Social Proof',
    theme: 'light',
    elements: ['Trusted Headline Stat', 'Monochrome Logo Strip', 'Subtle Hairline Dividers', 'Customer Story Link'],
    tags: ['social-proof', 'canva', 'logos', 'enterprise', 'teams', 'light'],
    layout: 'hero-saas',
    palette: ['#FFFFFF', '#F4F5F7', '#5B3FE5', '#0E1318', '#5E6673'],
    typography: { heading: 'Canva Sans', body: 'Inter' },
    summary: 'Clean horizontal proof band pairing Canva’s global adoption eyebrow statement with optically balanced enterprise wordmarks and a direct link to team case studies.',
    uxTakeaways: [
      'Normalize partner wordmarks to a unified monochrome tint so enterprise proof reinforces trust without competing against vibrant design previews.',
      'Pair the logo strip with a concrete scale metric ("Trusted by 95% of Fortune 500") to add immediate credibility.'
    ],
    popularity: 88,
    updatedAt: '2026-12-14'
  },
  {
    id: 'canva-sec-footer',
    kind: 'section',
    title: 'Canva Multi-Column Product Sitemap Footer',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    sourceUrl: 'https://www.canva.com',
    category: 'Design',
    sectionType: 'Footer',
    theme: 'light',
    elements: ['5-Column Directory Links', 'App Store Badges', 'Language Selector Dropdown', 'Social Icon Row', 'Legal Copyright Bar'],
    tags: ['footer', 'canva', 'sitemap', 'enterprise', 'directory', 'light'],
    layout: 'docs',
    palette: ['#FFFFFF', '#F4F5F7', '#0E1318', '#7D2AE8', '#5E6673'],
    typography: { heading: 'Canva Sans', body: 'Inter' },
    summary: 'Well-organized light sitemap footer categorizing Features, Explore, Community, Download, and Plans across balanced columns above a locale switcher and compact legal bar.',
    uxTakeaways: [
      'Group large creative platforms into clear task-oriented columns (Features vs. Plans vs. Download) so SEO and human navigation both stay clean.',
      'Place the language selector and social icons on the bottom utility row to anchor global accessibility consistently across pages.'
    ],
    popularity: 86,
    updatedAt: '2026-12-12'
  }
];
