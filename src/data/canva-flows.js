// Curated multi-step Canva UX flows for OpenBin.
// Each item conforms to FlowItem in src/lib/types.d.ts.

export const CANVA_FLOWS = [
  {
    id: 'canva-flow-template-to-export',
    kind: 'flow',
    title: 'Canva Template Discovery to Export',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    category: 'Design Tools',
    platform: 'web',
    flowType: 'Template to Export',
    theme: 'light',
    stepCount: 5,
    frictionScore: 2,
    tags: ['templates', 'editor', 'export', 'design', 'canva', 'light'],
    palette: ['#FFFFFF', '#F4F5F6', '#7D2AE8', '#00C4CC', '#0E1318'],
    summary: 'Signature end-to-end creation loop moving from searchable visual templates into inline canvas editing, real-time asset styling, Magic Resize preview, and multi-format export.',
    uxTakeaways: [
      'Surface visual template previews with instant hover zoom and Pro crown badges before users enter the editor.',
      'Default the Share & Download popover to the format best suited for the current canvas (PNG for social, PDF Print for flyers).',
      'Keep Magic Resize and Brand Style swaps one click away so blank-canvas anxiety disappears.'
    ],
    steps: [
      {
        step: 1,
        title: 'Search & Filter Template Gallery',
        screenType: 'Search',
        url: 'https://www.canva.com/templates/',
        description: 'Faceted masonry gallery lets users narrow thousands of templates by format, style, theme, color, and free vs Pro tier.',
        uiElements: ['Search Bar', 'Filter Pills', 'Color Swatches', 'Template Cards', 'Pro Crown Badge'],
        layout: 'search',
        tip: 'Pair text search with visual color-swatch and aspect-ratio filters so non-designers find on-tone layouts fast.'
      },
      {
        step: 2,
        title: 'Preview & Launch Selected Template',
        screenType: 'Dashboard',
        url: 'https://www.canva.com/create/presentations/',
        description: 'Quick-view modal shows all pages in the template deck, matching dimensions, and a single Customize CTA.',
        uiElements: ['Multi-Page Strip', 'Dimensions Badge', 'Customize CTA', 'Related Templates'],
        layout: 'hero-saas',
        tip: 'Let users preview every page of a multi-slide template inside the modal before committing to a new file.'
      },
      {
        step: 3,
        title: 'Swap Copy, Photos & Palette on Canvas',
        screenType: 'Dashboard',
        url: 'https://www.canva.com/features/',
        description: 'Focused drag-and-drop canvas with collapsible left rail for Elements, Uploads, Text, and instant Brand Styles.',
        uiElements: ['Left Tool Rail', 'Floating Context Bar', 'Snap Guides', 'Zoom Slider', 'Page Strip'],
        layout: 'dashboard',
        tip: 'Reveal formatting controls in a contextual top toolbar only for the selected element type to keep chrome calm.'
      },
      {
        step: 4,
        title: 'Preview Format & Resize Options',
        screenType: 'Settings',
        url: 'https://www.canva.com/features/magic-resize/',
        description: 'Quick popover lets creators inspect export resolution, transparent background toggles, and multi-channel resize targets.',
        uiElements: ['File Type Dropdown', 'Quality Slider', 'Size Multiplier', 'Page Selector'],
        layout: 'settings',
        tip: 'Label each file type with a one-line use case ("PNG · Best for complex images and illustrations") to reduce guesswork.'
      },
      {
        step: 5,
        title: 'Export & Share Confirmation',
        screenType: 'Dashboard',
        url: 'https://www.canva.com/download/',
        description: 'Progress bar animates rendering while surfacing instant share links, QR codes, and social publishing shortcuts.',
        uiElements: ['Download Progress Bar', 'Share Link Copy', 'Publish Channels', 'Done Toast'],
        layout: 'dashboard',
        tip: 'Use the brief export render window to offer high-intent secondary actions like Copy View Link or Order Prints.'
      }
    ],
    popularity: 96,
    updatedAt: '2026-12-20'
  },
  {
    id: 'canva-flow-magic-studio',
    kind: 'flow',
    title: 'Canva Magic Studio AI Design Generation',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    category: 'AI',
    platform: 'web',
    flowType: 'AI Generation',
    theme: 'light',
    stepCount: 4,
    frictionScore: 1,
    tags: ['ai', 'magic-studio', 'prompting', 'generation', 'canva', 'light'],
    palette: ['#FFFFFF', '#F3E8FF', '#7D2AE8', '#00C4CC', '#0E1318'],
    summary: 'Low-friction generative design flow that turns a plain-language prompt or uploaded photo into editable, multi-option layouts with one-click AI refinement tools.',
    uxTakeaways: [
      'Generate a diverse grid of 4–6 editable layouts rather than a single flattened image so users keep full creative control.',
      'Pair prompt input with tappable style chips (Minimalist, Playful, Corporate) to eliminate prompt-engineering paralysis.',
      'Keep destructive AI edits (Magic Eraser, Background Remover) cleanly reversible with instant before/after toggles.'
    ],
    steps: [
      {
        step: 1,
        title: 'Enter Prompt or Upload Source Media',
        screenType: 'Chat / Assistant',
        url: 'https://www.canva.com/magic/',
        description: 'Gradient-accented composer invites a short description, media upload, or quick starter chip to jumpstart generation.',
        uiElements: ['Prompt Input', 'Media Upload Button', 'Starter Chips', 'Format Picker'],
        layout: 'chat',
        tip: 'Keep starter prompts concrete and outcome-oriented ("Pitch deck for a sustainable coffee roaster").'
      },
      {
        step: 2,
        title: 'Select Generated Layout Variation',
        screenType: 'Search',
        url: 'https://www.canva.com/features/ai-image-generator/',
        description: 'Responsive card grid showcases multiple freshly composed options with consistent subject matter and distinct visual moods.',
        uiElements: ['Variation Grid', 'Category Tabs', 'Style Dropdown', 'Regenerate Button'],
        layout: 'search',
        tip: 'Allow filtering generated results by Style and Headline simultaneously without losing the original prompt.'
      },
      {
        step: 3,
        title: 'Refine Details with Magic Edit & Eraser',
        screenType: 'Dashboard',
        url: 'https://www.canva.com/features/magic-eraser/',
        description: 'Interactive brush overlay lets users remove distracting objects or swap localized areas directly on the generated asset.',
        uiElements: ['Brush Size Slider', 'Erase Overlay', 'Before/After Toggle', 'Undo/Redo Stack'],
        layout: 'dashboard',
        tip: 'Display subtle shimmering feedback during inpainting so the canvas feels responsive without jarring spinners.'
      },
      {
        step: 4,
        title: 'Polish & Open in Full Editor',
        screenType: 'Dashboard',
        url: 'https://www.canva.com/features/background-remover/',
        description: 'One-click Background Remover and final layout handoff convert the AI output into standard editable layers.',
        uiElements: ['Customize CTA', 'Background Remover Pill', 'Layer Outline', 'Download Button'],
        layout: 'hero-saas',
        tip: 'Bridge AI output straight into standard text and vector layers so users never feel locked into a black-box image.'
      }
    ],
    popularity: 95,
    updatedAt: '2026-12-22'
  },
  {
    id: 'canva-flow-brand-kit-share',
    kind: 'flow',
    title: 'Canva Brand Kit Setup & Team Share',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    category: 'Productivity',
    platform: 'web',
    flowType: 'Brand Setup & Sharing',
    theme: 'light',
    stepCount: 5,
    frictionScore: 2,
    tags: ['brand-kit', 'collaboration', 'teams', 'permissions', 'canva', 'light'],
    palette: ['#FFFFFF', '#F4F5F6', '#7D2AE8', '#00C4CC', '#0E1318'],
    summary: 'Structured governance flow allowing design leads to centralize logos, color palettes, typography scales, and approval rules before inviting teammates to collaborate.',
    uxTakeaways: [
      'Group brand assets into scannable cards (Logos, Colors, Fonts, Voice) with inline drag-and-drop upload targets.',
      'Separate role permissions (Can edit, Can comment, Can view) clearly inside the share popover alongside public link rules.',
      'Offer a one-click "Apply Brand Guidelines" lock so non-designers stay on-brand without slowing down.'
    ],
    steps: [
      {
        step: 1,
        title: 'Upload Primary & Alternate Logos',
        screenType: 'Settings',
        url: 'https://www.canva.com/brand/',
        description: 'Dedicated dropzone organizes full-color, monochrome, and icon marks with automatic background contrast previews.',
        uiElements: ['Logo Dropzone', 'SVG/PNG Badges', 'Dark/Light Preview Toggle', 'Guidelines Note'],
        layout: 'settings',
        tip: 'Preview uploaded logos on both light and dark checkerboards so white wordmarks never appear invisible.'
      },
      {
        step: 2,
        title: 'Define Color Palettes & Typography',
        screenType: 'Settings',
        url: 'https://www.canva.com/brand/',
        description: 'Color swatch rows support hex paste and grouping, paired with Heading, Subheading, and Body font selectors.',
        uiElements: ['Hex Swatch Picker', 'Palette Group Header', 'Font Hierarchy Selectors', 'Upload Font CTA'],
        layout: 'settings',
        tip: 'Let users define semantic palette groups ("Primary", "Accent", "Neutrals") so editors pick colors by intent.'
      },
      {
        step: 3,
        title: 'Configure Brand Controls & Approvals',
        screenType: 'Settings',
        url: 'https://www.canva.com/teams/',
        description: 'Admin toggles restrict off-brand colors or fonts and require optional design lead approval before publishing.',
        uiElements: ['Permission Toggles', 'Approval Switch', 'Admin Badge', 'Save Indicator'],
        layout: 'settings',
        tip: 'Default guardrails to gentle warnings rather than hard locks unless an organization explicitly enables strict mode.'
      },
      {
        step: 4,
        title: 'Invite Team Members & Assign Roles',
        screenType: 'Settings',
        url: 'https://www.canva.com/teams/',
        description: 'Compact invite modal handles bulk email entry, CSV import, copyable team link, and per-member role dropdowns.',
        uiElements: ['Email Chips Input', 'Role Dropdown', 'Copy Invite Link', 'Pending List'],
        layout: 'onboarding',
        tip: 'Surface existing workspace members with avatars below the input to avoid duplicate team invitations.'
      },
      {
        step: 5,
        title: 'Share Brand Template Folder',
        screenType: 'Dashboard',
        url: 'https://www.canva.com/templates/',
        description: 'Team hub displays approved templates ready for immediate use with comment threads and activity status.',
        uiElements: ['Template Folder Grid', 'Share Popover', 'Access Level Badge', 'Activity Feed'],
        layout: 'dashboard',
        tip: 'Pin the three most frequently reused team templates at the top of the workspace home feed.'
      }
    ],
    popularity: 92,
    updatedAt: '2026-12-18'
  },
  {
    id: 'canva-flow-pro-upgrade',
    kind: 'flow',
    title: 'Canva Pro Upgrade & Trial Paywall',
    app: 'Canva',
    appUrl: 'https://www.canva.com',
    category: 'Design Tools',
    platform: 'ios',
    flowType: 'Upgrade / Paywall',
    theme: 'light',
    stepCount: 4,
    frictionScore: 2,
    tags: ['paywall', 'upgrade', 'trial', 'ios', 'canva', 'conversion'],
    palette: ['#FFFFFF', '#F8F5FF', '#7D2AE8', '#00C4CC', '#0E1318'],
    summary: 'High-trust mobile upgrade flow triggered contextually by a Pro crown feature, pairing visual value previews with a transparent annual vs monthly trial toggle.',
    uxTakeaways: [
      'Trigger paywalls at the exact moment of high intent (exporting with Background Remover or Magic Resize), not on app launch.',
      'Reassure subscribers with an explicit cancellation reminder and clear trial-end billing date.',
      'Keep the dismiss control clearly accessible so free-tier users return cleanly to their draft without losing work.'
    ],
    steps: [
      {
        step: 1,
        title: 'Contextual Pro Feature Gate',
        screenType: 'Home',
        url: 'https://www.canva.com/pro/',
        description: 'User taps a crown-badged asset or Magic Resize inside the mobile editor, opening a friendly feature preview card.',
        uiElements: ['Pro Crown Badge', 'Feature Preview Image', 'Try Pro Free CTA', 'Remove Watermark Link'],
        layout: 'mobile-home',
        tip: 'Always show a live watermarked preview of the Pro asset inside the canvas so users feel its value before paying.'
      },
      {
        step: 2,
        title: 'Compare Pro Benefits & Billing Cadence',
        screenType: 'Paywall',
        url: 'https://www.canva.com/pricing/',
        description: 'Focused vertical paywall lists key unlocks (100M+ assets, Brand Kits, Magic Studio) above an Annual/Monthly switcher.',
        uiElements: ['Annual Savings Pill', 'Plan Toggle', 'Benefit Checklist', 'Dismiss Button', 'Start Free Trial CTA'],
        layout: 'mobile-paywall',
        tip: 'Pre-select the Annual plan while displaying the effective monthly rate prominently for effortless comparison.'
      },
      {
        step: 3,
        title: 'Transparent Trial Timeline Breakdown',
        screenType: 'Paywall',
        url: 'https://www.canva.com/pro/',
        description: 'Three-step vertical timeline details immediate full access, optional pre-renewal reminder, and first billing date.',
        uiElements: ['Vertical Timeline', 'Reminder Badge', 'Cancel Anytime Copy', 'Restore Purchases Link'],
        layout: 'mobile-paywall',
        tip: 'Include a clear Restore Purchases link and renewal date right above the native checkout trigger.'
      },
      {
        step: 4,
        title: 'Native Store Checkout & Instant Unlock',
        screenType: 'Checkout',
        url: 'https://www.canva.com/download/',
        description: 'iOS native bottom sheet confirms subscription via Face ID and immediately removes watermarks on the active draft.',
        uiElements: ['OS Purchase Sheet', 'Face ID Indicator', 'Success Confetti', 'Continue Editing CTA'],
        layout: 'checkout',
        tip: 'Preserve the exact canvas state and auto-apply the gated feature the moment purchase confirmation succeeds.'
      }
    ],
    popularity: 93,
    updatedAt: '2026-12-21'
  }
];
