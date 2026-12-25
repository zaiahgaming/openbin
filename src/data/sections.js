// Curated page section catalog for OpenBin.
// Each item conforms to SectionItem in src/lib/types.d.ts.

export const RAW_SECTIONS = [
  // --- Hero ---
  {
    id: 'sec-linear-hero',
    kind: 'section',
    title: 'Linear Dark Product Hero',
    app: 'Linear',
    appUrl: 'https://linear.app',
    sourceUrl: 'https://linear.app',
    category: 'Developer Tools',
    sectionType: 'Hero',
    theme: 'dark',
    elements: ['Announcement Pill', 'Display Headline', 'Subhead', 'Primary CTA', 'Perspective App Frame'],
    tags: ['hero', 'dark', 'saas', 'product-led', 'hairline'],
    layout: 'hero-saas',
    palette: ['#08090A', '#141517', '#5E6AD2', '#F7F8F8', '#8A8F98'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Atmospheric dark hero pairing ultra-tight display typography with an elevated perspective frame of the live issue tracker.',
    uxTakeaways: [
      'Anchor the primary CTA right beside a quiet secondary link ("New: Linear Agent →") to protect focus.',
      'Let subtle radial lighting guide the eye directly onto the product UI.'
    ],
    popularity: 99,
    updatedAt: '2026-11-14'
  },
  {
    id: 'sec-stripe-hero',
    kind: 'section',
    title: 'Stripe Mesh Gradient Hero',
    app: 'Stripe',
    appUrl: 'https://stripe.com',
    sourceUrl: 'https://stripe.com',
    category: 'Fintech',
    sectionType: 'Hero',
    theme: 'light',
    elements: ['Diagonal Mesh Canvas', 'Large Display H1', 'Dual CTA Row', 'Layered Phone & Dashboard Cards'],
    tags: ['hero', 'mesh-gradient', 'fintech', 'light', 'diagonal'],
    layout: 'hero-saas',
    palette: ['#FFFFFF', '#F6F9FC', '#635BFF', '#0A2540', '#00D4FF'],
    typography: { heading: 'Plus Jakarta Sans', body: 'Inter' },
    summary: 'Signature diagonal mesh gradient behind authoritative deep-navy typography and overlapping live checkout previews.',
    uxTakeaways: [
      'Keep complex color gradients strictly behind the headline zone while product UI rests on crisp neutral white.',
      'Break the horizontal viewport edge slightly with the UI card to invite scrolling.'
    ],
    popularity: 98,
    updatedAt: '2026-11-16'
  },
  {
    id: 'sec-anthropic-hero',
    kind: 'section',
    title: 'Claude Warm Editorial Hero',
    app: 'Anthropic',
    appUrl: 'https://anthropic.com',
    sourceUrl: 'https://www.anthropic.com/claude',
    category: 'AI',
    sectionType: 'Hero',
    theme: 'light',
    elements: ['Editorial Serif H1', 'Warm Parchment Surface', 'Inline Prompt Box', 'Terracotta Accent'],
    tags: ['hero', 'editorial', 'serif', 'warm', 'ai'],
    layout: 'chat',
    palette: ['#FAF9F5', '#F0EEE6', '#D97757', '#141413', '#6A6963'],
    typography: { heading: 'Newsreader', body: 'Inter' },
    summary: 'Calm humanist AI hero combining serif display type, warm off-white paper surface, and an immediate interactive prompt card.',
    uxTakeaways: [
      'Differentiate from generic neon-purple AI templates with warm editorial paper tones.',
      'Give visitors an instant "Try it now" prompt box right inside the hero card.'
    ],
    popularity: 95,
    updatedAt: '2026-11-12'
  },

  // --- Navbar ---
  {
    id: 'sec-vercel-navbar',
    kind: 'section',
    title: 'Vercel Sticky Frosted Navbar',
    app: 'Vercel',
    appUrl: 'https://vercel.com',
    sourceUrl: 'https://vercel.com',
    category: 'Developer Tools',
    sectionType: 'Navbar',
    theme: 'dark',
    elements: ['Geometric Logo', 'Dropdown Triggers', 'Auth Links', 'Primary Sign Up Pill', '1px Bottom Border'],
    tags: ['navbar', 'header', 'sticky', 'minimal', 'dark'],
    layout: 'hero-saas',
    palette: ['#000000', '#111111', '#EDEDED', '#888888', '#222222'],
    typography: { heading: 'Geist', body: 'Geist' },
    summary: 'Razor-thin 64px top bar using backdrop blur, 5 concise menu links, and balanced Login / Contact / Sign Up actions.',
    uxTakeaways: [
      'Limit top-level links to 5–6 concise single-word labels to prevent wrapping on smaller laptops.',
      'Use a crisp 1px translucent hairline border that appears smoothly once scrolled.'
    ],
    popularity: 94,
    updatedAt: '2026-11-08'
  },
  {
    id: 'sec-framer-navbar',
    kind: 'section',
    title: 'Framer Floating Pill Navbar',
    app: 'Framer',
    appUrl: 'https://framer.com',
    sourceUrl: 'https://www.framer.com',
    category: 'Design',
    sectionType: 'Navbar',
    theme: 'dark',
    elements: ['Translucent Pill Shell', 'Compact Brand Mark', 'Nav Links', 'Bright Blue CTA'],
    tags: ['navbar', 'floating', 'pill', 'glassmorphism', 'dark'],
    layout: 'hero-saas',
    palette: ['#000000', '#141414', '#0099FF', '#FFFFFF', '#999999'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Compact detached navigation bar wrapped in a dark frosted glass pill with a single vivid blue action button.',
    uxTakeaways: [
      'Floating pill headers preserve edge-to-edge hero immersion on visual design platforms.',
      'Keep internal horizontal padding tight and uniform so the pill feels intentionally sculpted.'
    ],
    popularity: 93,
    updatedAt: '2026-11-05'
  },

  // --- Pricing Table ---
  {
    id: 'sec-vercel-pricing-table',
    kind: 'section',
    title: 'Vercel Three-Column Pricing Table',
    app: 'Vercel',
    appUrl: 'https://vercel.com',
    sourceUrl: 'https://vercel.com/pricing',
    category: 'Developer Tools',
    sectionType: 'Pricing Table',
    theme: 'dark',
    elements: ['Hobby/Pro/Enterprise Cards', 'Highlighted Border', 'Checkmark List', 'Action Buttons'],
    tags: ['pricing-table', 'tiers', 'saas', 'dark'],
    layout: 'pricing',
    palette: ['#000000', '#0F0F0F', '#0070F3', '#EDEDED', '#888888'],
    typography: { heading: 'Geist', body: 'Geist' },
    summary: 'Architectural three-tier pricing strip leading with concise persona descriptions before expandable quota rows.',
    uxTakeaways: [
      'Align card heights and bottom CTA buttons along a consistent horizontal grid baseline.',
      'Differentiate the recommended tier subtly with border contrast and an inverted primary button.'
    ],
    popularity: 94,
    updatedAt: '2026-11-02'
  },
  {
    id: 'sec-openai-pricing-table',
    kind: 'section',
    title: 'OpenAI Minimal Plan Cards',
    app: 'OpenAI',
    appUrl: 'https://openai.com',
    sourceUrl: 'https://openai.com/chatgpt/pricing/',
    category: 'AI',
    sectionType: 'Pricing Table',
    theme: 'light',
    elements: ['Audience Toggle', 'Rounded Tier Cards', 'Large Price Figures', 'Pill Buttons', 'Capability List'],
    tags: ['pricing-table', 'ai', 'light', 'minimal'],
    layout: 'pricing',
    palette: ['#FFFFFF', '#F9F9F9', '#0D0D0D', '#10A37F', '#676767'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Clean rounded card pricing layout using an audience segmented toggle (`Personal` / `Business`) to keep visible options limited to three.',
    uxTakeaways: [
      'Start every upgraded tier list with "Everything in [Previous], plus:" to cut reading fatigue in half.',
      'Soft 16px rounded borders create gentle grouping without heavy drop shadows.'
    ],
    popularity: 93,
    updatedAt: '2026-11-10'
  },

  // --- Feature Grid ---
  {
    id: 'sec-linear-feature-grid',
    kind: 'section',
    title: 'Linear 3-Column Feature Pillars',
    app: 'Linear',
    appUrl: 'https://linear.app',
    sourceUrl: 'https://linear.app/features',
    category: 'Developer Tools',
    sectionType: 'Feature Grid',
    theme: 'dark',
    elements: ['Cropped UI Visuals', 'Bold Lead-In Copy', 'Muted Body Copy', 'Hairline Dividers'],
    tags: ['feature-grid', 'dark', 'ui-cards', 'saas'],
    layout: 'dashboard',
    palette: ['#08090A', '#141517', '#5E6AD2', '#F7F8F8', '#8A8F98'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Clean three-column horizontal feature band where every card pairs a crisp micro-UI frame with a single bolded value statement.',
    uxTakeaways: [
      'Use crisp mini-UI illustrations rather than generic stock icons for SaaS feature grids.',
      'Cap descriptions at two lines so adjacent cards align cleanly.'
    ],
    popularity: 95,
    updatedAt: '2026-10-30'
  },
  {
    id: 'sec-stripe-feature-grid',
    kind: 'section',
    title: 'Stripe Modular Product Suite Grid',
    app: 'Stripe',
    appUrl: 'https://stripe.com',
    sourceUrl: 'https://stripe.com',
    category: 'Fintech',
    sectionType: 'Feature Grid',
    theme: 'light',
    elements: ['Product Icon Badges', 'Two-Line Titles', 'Inline Learn More Links', 'Vertical Accent Bar'],
    tags: ['feature-grid', 'fintech', 'icons', 'light'],
    layout: 'dashboard',
    palette: ['#FFFFFF', '#F6F9FC', '#635BFF', '#0A2540', '#425466'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Highly scannable modular product grid using crisp dual-tone geometric badges to unify Payments, Billing, Connect, and Tax.',
    uxTakeaways: [
      'Consistent tiny left vertical accent bars give flat white feature blocks unmistakable structural rhythm.',
      'Include a concise inline link on every card for deep-dive product discovery.'
    ],
    popularity: 91,
    updatedAt: '2026-10-22'
  },

  // --- Bento Grid ---
  {
    id: 'sec-apple-bento',
    kind: 'section',
    title: 'Apple Hardware Spec Bento Grid',
    app: 'Apple',
    appUrl: 'https://apple.com',
    sourceUrl: 'https://www.apple.com',
    category: 'Consumer',
    sectionType: 'Bento Grid',
    theme: 'dark',
    elements: ['Asymmetric Rounded Tiles', 'Macro Photography', 'Oversized Metrics', 'Minimal Corner Labels'],
    tags: ['bento', 'hardware', 'dark', 'metrics', 'grid'],
    layout: 'analytics',
    palette: ['#000000', '#161617', '#2997FF', '#F5F5F7', '#86868B'],
    typography: { heading: 'SF Pro Display', body: 'SF Pro Text' },
    summary: 'Iconic asymmetric bento grid mixing 2x2 hero tiles with compact stat tiles highlighting battery life, chip speed, and display luminance.',
    uxTakeaways: [
      'Vary card spans (`2×1`, `1×1`, `1×2`) deliberately so the eye finds one clear anchor first.',
      'Give every bento tile one crisp focal idea—never cram paragraphs into small cells.'
    ],
    popularity: 98,
    updatedAt: '2026-11-15'
  },
  {
    id: 'sec-supabase-bento',
    kind: 'section',
    title: 'Supabase Platform Bento Grid',
    app: 'Supabase',
    appUrl: 'https://supabase.com',
    sourceUrl: 'https://supabase.com',
    category: 'Developer Tools',
    sectionType: 'Bento Grid',
    theme: 'dark',
    elements: ['Database Card', 'Auth Tile', 'Edge Functions Code', 'Realtime Cursors', 'Storage Preview'],
    tags: ['bento', 'developer', 'dark', 'emerald'],
    layout: 'dashboard',
    palette: ['#1C1C1C', '#232323', '#3ECF8E', '#EDEDED', '#8A8A8A'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Developer-focused asymmetric bento grid uniting Postgres, Auth, Storage, Realtime, and Edge Functions inside hairline-bordered dark tiles.',
    uxTakeaways: [
      'Add subtle hover glow borders to interactive bento tiles so developers feel tactile responsiveness.',
      'Show miniature live visualizations inside each tile rather than repetitive text bullets.'
    ],
    popularity: 96,
    updatedAt: '2026-11-11'
  },
  {
    id: 'sec-resend-bento',
    kind: 'section',
    title: 'Resend Developer DX Bento Section',
    app: 'Resend',
    appUrl: 'https://resend.com',
    sourceUrl: 'https://resend.com',
    category: 'Developer Tools',
    sectionType: 'Bento Grid',
    theme: 'dark',
    elements: ['Webhook Log Card', 'Deliverability Gauge', 'React Email Preview', 'Subtle Borders'],
    tags: ['bento', 'email', 'dx', 'dark', 'minimal'],
    layout: 'dashboard',
    palette: ['#000000', '#0F0F10', '#5EEAD4', '#FFFFFF', '#A1A1AA'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Ultra-refined dark bento pairing tiny live status logs, deliverability badges, and code previews inside low-contrast bordered cells.',
    uxTakeaways: [
      'Use subtle gradient text masks exclusively on concise section headlines.',
      'Keep inner tile padding generous (24–32px) so dark interfaces breathe.'
    ],
    popularity: 92,
    updatedAt: '2026-11-04'
  },

  // --- Social Proof ---
  {
    id: 'sec-vercel-logo-cloud',
    kind: 'section',
    title: 'Vercel Enterprise Monochrome Logo Strip',
    app: 'Vercel',
    appUrl: 'https://vercel.com',
    sourceUrl: 'https://vercel.com',
    category: 'Developer Tools',
    sectionType: 'Social Proof',
    theme: 'dark',
    elements: ['Muted White Wordmarks', 'Horizontal Grid', 'Subtle Divider Rules', 'Eyebrow Label'],
    tags: ['social-proof', 'logos', 'enterprise', 'dark'],
    layout: 'hero-saas',
    palette: ['#000000', '#0A0A0A', '#FFFFFF', '#737373', '#222222'],
    typography: { heading: 'Geist', body: 'Geist' },
    summary: 'Clean monochrome logo row framed between delicate horizontal hairlines giving enterprise credibility without visual noise.',
    uxTakeaways: [
      'Desaturate partner logos to a unified opacity (~65%) so competing brand colors never clash.',
      'Optically normalize logo heights rather than using identical CSS widths.'
    ],
    popularity: 90,
    updatedAt: '2026-10-28'
  },
  {
    id: 'sec-notion-logo-proof',
    kind: 'section',
    title: 'Notion Trusted Teams Logo Cloud',
    app: 'Notion',
    appUrl: 'https://notion.so',
    sourceUrl: 'https://www.notion.so',
    category: 'Productivity',
    sectionType: 'Social Proof',
    theme: 'light',
    elements: ['Centered Eyebrow Text', 'Two-Row Logo Grid', 'Case Study Link'],
    tags: ['social-proof', 'logos', 'light', 'saas'],
    layout: 'hero-saas',
    palette: ['#FFFFFF', '#F7F6F3', '#111111', '#787774', '#E9E9E7'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Calm white logo matrix placing well-known consumer and tech brands directly below the hero mockup with a subtle customer stories link.',
    uxTakeaways: [
      'Include a compact arrow link ("Read customer stories →") so high-intent buyers can verify proof immediately.',
      'Space logos evenly on a strict CSS grid for tidy mobile wrapping.'
    ],
    popularity: 88,
    updatedAt: '2026-10-19'
  },

  // --- Testimonials ---
  {
    id: 'sec-raycast-testimonials',
    kind: 'section',
    title: 'Raycast Community Quote Wall',
    app: 'Raycast',
    appUrl: 'https://raycast.com',
    sourceUrl: 'https://raycast.com',
    category: 'Developer Tools',
    sectionType: 'Testimonials',
    theme: 'dark',
    elements: ['Masonry Quote Cards', 'Real Avatars', 'Role & Handle', 'Subtle Hover Border'],
    tags: ['testimonials', 'quotes', 'masonry', 'dark', 'community'],
    layout: 'feed',
    palette: ['#111113', '#1C1C20', '#FF6363', '#FFFFFF', '#A1A1AA'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Authentic multi-column quote grid sourcing sharp, specific practitioner praise rather than vague corporate blurbs.',
    uxTakeaways: [
      'Pair every quote with a real role/handle to signal authenticity immediately.',
      'Keep quotes short (1–3 sentences) and bold the sharpest phrase for skimmers.'
    ],
    popularity: 92,
    updatedAt: '2026-11-01'
  },
  {
    id: 'sec-posthog-testimonials',
    kind: 'section',
    title: 'PostHog Honest Engineer Testimonials',
    app: 'PostHog',
    appUrl: 'https://posthog.com',
    sourceUrl: 'https://posthog.com',
    category: 'Developer Tools',
    sectionType: 'Testimonials',
    theme: 'light',
    elements: ['Paper Card Quotes', 'Company Logo Tag', 'Avatar Badge', 'Bold Accent Highlights'],
    tags: ['testimonials', 'playful', 'light', 'developer'],
    layout: 'feed',
    palette: ['#F3F4EF', '#FFFFFF', '#F54E00', '#151515', '#5C5C57'],
    typography: { heading: 'IBM Plex Sans', body: 'IBM Plex Sans' },
    summary: 'Conversational engineering quotes printed on crisp off-white cards with playful borders that reinforce PostHog’s candid voice.',
    uxTakeaways: [
      'Short, candid quotes mentioning concrete workflows convert engineers better than polished PR statements.',
      'Maintain uniform border weights and generous line height for comfortable scanning.'
    ],
    popularity: 87,
    updatedAt: '2026-10-21'
  },

  // --- FAQ ---
  {
    id: 'sec-stripe-faq',
    kind: 'section',
    title: 'Stripe Clean Pricing FAQ Accordion',
    app: 'Stripe',
    appUrl: 'https://stripe.com',
    sourceUrl: 'https://stripe.com/pricing',
    category: 'Fintech',
    sectionType: 'FAQ',
    theme: 'light',
    elements: ['Accordion Rows', 'Plus/Minus Icons', 'Divider Hairlines', 'Two-Column Header'],
    tags: ['faq', 'accordion', 'pricing', 'light', 'minimal'],
    layout: 'settings',
    palette: ['#FFFFFF', '#F6F9FC', '#635BFF', '#0A2540', '#425466'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Minimal two-column FAQ pairing a sticky left section title with clean single-line expandable questions on the right.',
    uxTakeaways: [
      'Put the top 5–7 real billing objections directly below the pricing table.',
      'Keep answers under 45 words and link out to full docs for edge cases.'
    ],
    popularity: 88,
    updatedAt: '2026-10-16'
  },
  {
    id: 'sec-notion-faq',
    kind: 'section',
    title: 'Notion Billing & Security FAQ',
    app: 'Notion',
    appUrl: 'https://notion.so',
    sourceUrl: 'https://www.notion.so/pricing',
    category: 'Productivity',
    sectionType: 'FAQ',
    theme: 'light',
    elements: ['Full-Width Accordions', 'Smooth Chevron Rotate', 'Inline Support Link'],
    tags: ['faq', 'accordion', 'light', 'support'],
    layout: 'settings',
    palette: ['#FFFFFF', '#F7F6F3', '#111111', '#2383E2', '#787774'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Calm centered accordion list addressing seats, guest access, education discounts, and data export guarantees.',
    uxTakeaways: [
      'Default all items collapsed except optionally the #1 most asked billing question.',
      'End the FAQ section with a friendly link to contact support.'
    ],
    popularity: 85,
    updatedAt: '2026-10-08'
  },

  // --- CTA ---
  {
    id: 'sec-linear-cta',
    kind: 'section',
    title: 'Linear Bottom Conversion CTA',
    app: 'Linear',
    appUrl: 'https://linear.app',
    sourceUrl: 'https://linear.app',
    category: 'Developer Tools',
    sectionType: 'CTA',
    theme: 'dark',
    elements: ['Centered Headline', 'Primary Light Pill', 'Secondary Outline Pill', 'Subtle Top Rule'],
    tags: ['cta', 'conversion', 'dark', 'minimal'],
    layout: 'hero-saas',
    palette: ['#08090A', '#141517', '#F7F8F8', '#5E6AD2', '#8A8F98'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Confident closing CTA band reducing decision friction to two balanced actions: `Get started` and `Talk to sales`.',
    uxTakeaways: [
      'Give the final conversion band ample vertical breathing room so it lands with quiet confidence.',
      'Repeat the exact same verb used in your hero CTA for visual consistency.'
    ],
    popularity: 92,
    updatedAt: '2026-11-03'
  },
  {
    id: 'sec-cal-cta',
    kind: 'section',
    title: 'Cal.com Inline Link Claim CTA',
    app: 'Cal.com',
    appUrl: 'https://cal.com',
    sourceUrl: 'https://cal.com',
    category: 'SaaS',
    sectionType: 'CTA',
    theme: 'light',
    elements: ['Prefixed URL Input', 'Username Field', 'Claim Link Button', 'Soft Card Container'],
    tags: ['cta', 'username', 'conversion', 'light', 'saas'],
    layout: 'hero-saas',
    palette: ['#FFFFFF', '#F4F4F5', '#111827', '#6B7280', '#E5E7EB'],
    typography: { heading: 'Cal Sans', body: 'Inter' },
    summary: 'High-converting personalized CTA allowing visitors to claim their `cal.com/name` handle immediately inside a rounded container.',
    uxTakeaways: [
      'Letting users claim a personalized handle triggers instant endowment effect and higher signup rates.',
      'Show the fixed domain prefix inside the input so users immediately understand the result.'
    ],
    popularity: 93,
    updatedAt: '2026-10-29'
  },

  // --- Footer ---
  {
    id: 'sec-vercel-footer',
    kind: 'section',
    title: 'Vercel Structured Multi-Column Footer',
    app: 'Vercel',
    appUrl: 'https://vercel.com',
    sourceUrl: 'https://vercel.com',
    category: 'Developer Tools',
    sectionType: 'Footer',
    theme: 'dark',
    elements: ['Link Columns', 'System Status Dot', 'Theme Switcher', 'Brand Triangle Mark', 'Legal Row'],
    tags: ['footer', 'sitemap', 'status', 'dark', 'minimal'],
    layout: 'docs',
    palette: ['#000000', '#0A0A0A', '#0070F3', '#EDEDED', '#888888'],
    typography: { heading: 'Geist', body: 'Geist' },
    summary: 'Tidy 4-column sitemap footer anchored by a live "All systems normal" indicator pill and compact light/dark/system theme toggle.',
    uxTakeaways: [
      'Include a real live status dot inside developer product footers to signal operational reliability.',
      'Keep footer link columns balanced (5–8 links each) to maintain visual symmetry.'
    ],
    popularity: 91,
    updatedAt: '2026-10-25'
  },
  {
    id: 'sec-stripe-footer',
    kind: 'section',
    title: 'Stripe Enterprise Directory Footer',
    app: 'Stripe',
    appUrl: 'https://stripe.com',
    sourceUrl: 'https://stripe.com',
    category: 'Fintech',
    sectionType: 'Footer',
    theme: 'light',
    elements: ['Country/Language Selector', 'Product Directory', 'Developer Links', 'Legal Copyright'],
    tags: ['footer', 'enterprise', 'directory', 'light'],
    layout: 'docs',
    palette: ['#F6F9FC', '#FFFFFF', '#0A2540', '#635BFF', '#425466'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Clean angled light-slate sitemap organizing 30+ product links into unmistakable scannable headings with locale selector left.',
    uxTakeaways: [
      'Pin brand mark and country/language selector top-left on dense enterprise footers.',
      'Use subtle slate background tint (#F6F9FC) to ground the end of the page clearly.'
    ],
    popularity: 88,
    updatedAt: '2026-10-12'
  },

  // --- Comparison Table ---
  {
    id: 'sec-figma-comparison',
    kind: 'section',
    title: 'Figma Sticky-Header Feature Comparison',
    app: 'Figma',
    appUrl: 'https://figma.com',
    sourceUrl: 'https://www.figma.com/pricing/',
    category: 'Design',
    sectionType: 'Comparison Table',
    theme: 'light',
    elements: ['Sticky Plan Header', 'Grouped Feature Rows', 'Check/Dash Glyphs', 'Tooltip Info Icons'],
    tags: ['comparison', 'table', 'pricing', 'sticky', 'light'],
    layout: 'pricing',
    palette: ['#FFFFFF', '#F7F7F7', '#0D99FF', '#1E1E1E', '#6E6E6E'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Detailed feature comparison matrix with a sticky tier header bar and crisp tooltip icons explaining technical differences.',
    uxTakeaways: [
      'Always stick the plan name + CTA header while scrolling long comparison matrices.',
      'Use muted dashes instead of harsh red X icons for unavailable lower-tier features.'
    ],
    popularity: 90,
    updatedAt: '2026-10-26'
  },
  {
    id: 'sec-turso-comparison',
    kind: 'section',
    title: 'Turso Usage Quota Comparison Table',
    app: 'Turso',
    appUrl: 'https://turso.tech',
    sourceUrl: 'https://turso.tech/pricing',
    category: 'Developer Tools',
    sectionType: 'Comparison Table',
    theme: 'dark',
    elements: ['Numeric Rows', 'Overage Pricing', 'Tier Columns', 'Alternating Row Tint'],
    tags: ['comparison', 'quotas', 'dark', 'pricing'],
    layout: 'pricing',
    palette: ['#0A1916', '#102722', '#4FF8D2', '#F0FDF9', '#7EA39A'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Developer-friendly quota matrix highlighting read/write limits and overage rates with tabular numerals for rapid scanning.',
    uxTakeaways: [
      'Right-align or tabular-align numbers across tier columns so differences jump out instantly.',
      'Keep alternating row shading subtle (2–4% opacity) for effortless eye tracking.'
    ],
    popularity: 84,
    updatedAt: '2026-10-05'
  },

  // --- Stats Bar ---
  {
    id: 'sec-shopify-stats',
    kind: 'section',
    title: 'Shopify Global Commerce Stats Bar',
    app: 'Shopify',
    appUrl: 'https://shopify.com',
    sourceUrl: 'https://www.shopify.com',
    category: 'E-commerce',
    sectionType: 'Stats Bar',
    theme: 'dark',
    elements: ['4-Column Metric Row', 'Oversized Numerals', 'Muted Unit Labels', 'Vertical Hairlines'],
    tags: ['stats', 'metrics', 'proof', 'dark', 'commerce'],
    layout: 'analytics',
    palette: ['#000000', '#111613', '#95BF47', '#FFFFFF', '#A1A7A3'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'High-impact proof bar stacking four massive metrics (countries, merchants, GMV, uptime) separated by razor-thin vertical rules.',
    uxTakeaways: [
      'Cap stats bars to 3–4 headline numbers to maintain maximum memorability.',
      'Pair bold tabular numbers with concise 2–4 word lowercase captions.'
    ],
    popularity: 91,
    updatedAt: '2026-11-01'
  },
  {
    id: 'sec-stripe-stats',
    kind: 'section',
    title: 'Stripe Global Scale Metrics Band',
    app: 'Stripe',
    appUrl: 'https://stripe.com',
    sourceUrl: 'https://stripe.com',
    category: 'Fintech',
    sectionType: 'Stats Bar',
    theme: 'dark',
    elements: ['Dark Navy Globe Band', 'Cyan Accent Rules', 'Four KPI Columns', 'Subhead Description'],
    tags: ['stats', 'scale', 'globe', 'fintech', 'dark'],
    layout: 'analytics',
    palette: ['#0A2540', '#112E4D', '#00D4FF', '#FFFFFF', '#ADBDCC'],
    typography: { heading: 'Plus Jakarta Sans', body: 'Inter' },
    summary: 'Deep-navy architectural band reinforcing global payment reliability with cyan-bordered KPI figures over a subtle animated globe.',
    uxTakeaways: [
      'Use a tiny 16px colored left border beside each stat number to add structure without boxing it.',
      'Place global scale stats midway down the page to bridge product features and enterprise trust.'
    ],
    popularity: 94,
    updatedAt: '2026-11-07'
  },

  // --- Interactive Demo ---
  {
    id: 'sec-tailwind-demo',
    kind: 'section',
    title: 'Tailwind CSS Live Code-to-UI Demo',
    app: 'Tailwind CSS',
    appUrl: 'https://tailwindcss.com',
    sourceUrl: 'https://tailwindcss.com',
    category: 'Developer Tools',
    sectionType: 'Interactive Demo',
    theme: 'light',
    elements: ['Syntax Code Pane', 'Live Rendered Card', 'State Tabs', 'Responsive Handle'],
    tags: ['demo', 'interactive', 'code', 'live-preview', 'light'],
    layout: 'docs',
    palette: ['#FFFFFF', '#F8FAFC', '#0EA5E9', '#0F172A', '#64748B'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Signature side-by-side live code block driving a real UI preview so developers immediately feel utility-first ergonomics.',
    uxTakeaways: [
      'Let users toggle tabs (Layout, Typography, Dark Mode) to explore the demo without leaving the page.',
      'Highlight the exact line of code mutating as the preview animates.'
    ],
    popularity: 95,
    updatedAt: '2026-11-04'
  },
  {
    id: 'sec-resend-code-demo',
    kind: 'section',
    title: 'Resend Multi-Language SDK Demo',
    app: 'Resend',
    appUrl: 'https://resend.com',
    sourceUrl: 'https://resend.com',
    category: 'Developer Tools',
    sectionType: 'Interactive Demo',
    theme: 'dark',
    elements: ['Language Icon Tabs', 'Copy Code Button', 'Status Response Preview', 'Dark Glass Window'],
    tags: ['demo', 'sdk', 'code-switcher', 'dark', 'api'],
    layout: 'docs',
    palette: ['#000000', '#0F0F10', '#5EEAD4', '#FFFFFF', '#A1A1AA'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Sleek API code card letting engineers switch instantly between Node.js, Python, Go, Ruby, and cURL with one-click copy.',
    uxTakeaways: [
      'Include at least 4–6 popular language tabs directly in the card header.',
      'Remember the user’s selected language tab across all code demos on the page.'
    ],
    popularity: 94,
    updatedAt: '2026-11-09'
  },

  // --- Changelog List ---
  {
    id: 'sec-linear-changelog-list',
    kind: 'section',
    title: 'Linear Chronological Changelog List',
    app: 'Linear',
    appUrl: 'https://linear.app',
    sourceUrl: 'https://linear.app/changelog',
    category: 'Developer Tools',
    sectionType: 'Changelog List',
    theme: 'dark',
    elements: ['Sticky Date Column', 'Annotated Screenshots', 'Release Title', 'Bullet Improvements'],
    tags: ['changelog', 'timeline', 'release-notes', 'dark'],
    layout: 'changelog',
    palette: ['#08090A', '#141517', '#5E6AD2', '#F7F8F8', '#8A8F98'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Editorial release timeline anchoring crisp dates left against rich screenshot-led feature writeups right.',
    uxTakeaways: [
      'Keep release titles descriptive of user benefit, not internal ticket IDs.',
      'Embed high-DPI cropped UI visuals directly inside each entry.'
    ],
    popularity: 95,
    updatedAt: '2026-11-08'
  },
  {
    id: 'sec-raycast-changelog-list',
    kind: 'section',
    title: 'Raycast Versioned Changelog Stream',
    app: 'Raycast',
    appUrl: 'https://raycast.com',
    sourceUrl: 'https://www.raycast.com/changelog',
    category: 'Developer Tools',
    sectionType: 'Changelog List',
    theme: 'dark',
    elements: ['Version Badge', 'Video Loop Card', 'Fixes Accordion', 'Share Link'],
    tags: ['changelog', 'versioning', 'video', 'dark'],
    layout: 'changelog',
    palette: ['#0E0E10', '#18181B', '#FF6363', '#FFFFFF', '#A1A1AA'],
    typography: { heading: 'Inter', body: 'Inter' },
    summary: 'Polished macOS product release feed blending bold version pills, short auto-playing feature clips, and collapsible minor-fix lists.',
    uxTakeaways: [
      'Collapse minor bugfix lists behind clean accordions so flagship updates stand tall.',
      'Make every release entry directly linkable for easy sharing on social or Slack.'
    ],
    popularity: 91,
    updatedAt: '2026-11-04'
  }
];
