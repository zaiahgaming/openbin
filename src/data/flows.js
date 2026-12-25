// Curated multi-step UX flow catalog for OpenBin.
// Each item conforms to FlowItem in src/lib/types.d.ts.

export const RAW_FLOWS = [
  {
    id: 'linear-first-run-onboarding',
    kind: 'flow',
    title: 'Linear First-Run Workspace Setup',
    app: 'Linear',
    appUrl: 'https://linear.app',
    category: 'Developer Tools',
    platform: 'web',
    flowType: 'Onboarding',
    theme: 'dark',
    stepCount: 4,
    frictionScore: 2,
    tags: ['onboarding', 'setup', 'workspace', 'dark', 'keyboard'],
    palette: ['#08090A', '#141517', '#5E6AD2', '#F7F8F8', '#8A8F98'],
    summary: 'Linear guides new engineering teams through workspace creation, theme selection, teammate invites, and keyboard shortcut orientation in under 60 seconds.',
    uxTakeaways: [
      'Show a subtle step counter without forcing users into a rigid modal wall.',
      'Let teams pick their preferred theme and density live so the product feels personal immediately.',
      'End onboarding with a real interactive command palette prompt rather than a static tour.'
    ],
    steps: [
      {
        step: 1,
        title: 'Create Workspace URL',
        screenType: 'Onboarding',
        url: 'https://linear.app/login',
        description: 'User names the workspace and claims a slug with live availability validation.',
        uiElements: ['Text Input', 'Slug Preview', 'Continue Button', 'Step Dots'],
        layout: 'onboarding',
        tip: 'Auto-generate the URL slug from the workspace name to remove repetitive typing.'
      },
      {
        step: 2,
        title: 'Choose Interface Theme',
        screenType: 'Onboarding',
        url: 'https://linear.app/features',
        description: 'Side-by-side mini UI previews let users pick Light or Dark mode immediately.',
        uiElements: ['Theme Cards', 'Radio Indicator', 'Continue CTA', 'Skip Link'],
        layout: 'onboarding',
        tip: 'Live-apply the chosen theme to the onboarding screen itself for instant delight.'
      },
      {
        step: 3,
        title: 'Invite Core Team',
        screenType: 'Onboarding',
        url: 'https://linear.app/features',
        description: 'Clean multi-email input with a one-click copyable invite link fallback.',
        uiElements: ['Email Tags Input', 'Copy Link Button', 'Do This Later Link'],
        layout: 'onboarding',
        tip: 'Always offer a clearly visible "I’ll do this later" escape hatch on team invite steps.'
      },
      {
        step: 4,
        title: 'Press Cmd+K Quickstart',
        screenType: 'Command Palette',
        url: 'https://linear.app/method',
        description: 'Drops the user directly into an active workspace with a gentle `⌘K` coach mark.',
        uiElements: ['Command Overlay', 'Sample Issues', 'Shortcut Badges'],
        layout: 'command',
        tip: 'Pre-populate 3 realistic sample issues so the workspace never feels sterile on day one.'
      }
    ],
    popularity: 98,
    updatedAt: '2026-11-12'
  },
  {
    id: 'stripe-pricing-to-checkout',
    kind: 'flow',
    title: 'Stripe Pricing Selection to Hosted Checkout',
    app: 'Stripe',
    appUrl: 'https://stripe.com',
    category: 'Fintech',
    platform: 'web',
    flowType: 'Pricing to Checkout',
    theme: 'light',
    stepCount: 4,
    frictionScore: 2,
    tags: ['pricing', 'checkout', 'payments', 'conversion', 'light'],
    palette: ['#FFFFFF', '#F6F9FC', '#635BFF', '#0A2540', '#00D4FF'],
    summary: 'High-conversion flow transitioning seamlessly from transparent pricing comparison into an express-wallet-enabled hosted checkout and confirmation receipt.',
    uxTakeaways: [
      'Preserve selected plan metadata cleanly across the entire transition into checkout.',
      'Surface Apple Pay and Link above card entry to shorten mobile checkout by 70%.'
    ],
    steps: [
      {
        step: 1,
        title: 'Compare Plan Options',
        screenType: 'Pricing',
        url: 'https://stripe.com/pricing',
        description: 'Two-column split highlights transparent pay-as-you-go fees vs custom volume pricing.',
        uiElements: ['Plan Cards', 'Fee Breakdown', 'Get Started CTA'],
        layout: 'pricing',
        tip: 'Anchor pricing with one unmistakable primary number per card.'
      },
      {
        step: 2,
        title: 'Review Itemized Summary',
        screenType: 'Checkout',
        url: 'https://stripe.com/payments/checkout',
        description: 'Left-hand summary pane locks product title, billing interval, tax, and total.',
        uiElements: ['Order Summary', 'Promo Toggle', 'Currency Switcher'],
        layout: 'checkout',
        tip: 'Collapse promo code inputs behind a subtle link to reduce hesitation.'
      },
      {
        step: 3,
        title: 'Express Pay or Card Entry',
        screenType: 'Checkout',
        url: 'https://stripe.com/payments/checkout',
        description: 'Single-page payment form validates card number, brand icon, and CVC inline.',
        uiElements: ['Express Wallet Pills', 'Card Field', 'Billing Address', 'Pay Button'],
        layout: 'checkout',
        tip: 'Auto-advance focus from card number to expiry date to CVC cleanly.'
      },
      {
        step: 4,
        title: 'Instant Receipt & Redirect',
        screenType: 'Dashboard',
        url: 'https://stripe.com/docs/payments',
        description: 'Reassuring confirmation screen with downloadable receipt and clear next-step button.',
        uiElements: ['Success Checkmark', 'Receipt Link', 'Return to App CTA'],
        layout: 'dashboard',
        tip: 'Auto-email the PDF receipt and link directly to the newly unlocked feature.'
      }
    ],
    popularity: 97,
    updatedAt: '2026-11-10'
  },
  {
    id: 'clerk-signup-auth',
    kind: 'flow',
    title: 'Clerk Social-First Sign Up & Passkey Auth',
    app: 'Clerk',
    appUrl: 'https://clerk.com',
    category: 'Developer Tools',
    platform: 'web',
    flowType: 'Sign Up / Auth',
    theme: 'dark',
    stepCount: 3,
    frictionScore: 1,
    tags: ['auth', 'oauth', 'otp', 'passkey', 'dark'],
    palette: ['#131316', '#1C1C21', '#6C47FF', '#FFFFFF', '#9CA3AF'],
    summary: 'Ultra-low-friction authentication progression using one-click OAuth providers, email-first step splitting, and auto-submitting 6-digit OTP verification.',
    uxTakeaways: [
      'Auto-submit the verification step as soon as the 6th OTP digit is typed or pasted.',
      'Support full clipboard paste into split digit boxes so email codes work in one tap.'
    ],
    steps: [
      {
        step: 1,
        title: 'OAuth or Email Entry',
        screenType: 'Login / Signup',
        url: 'https://clerk.com',
        description: 'Centered card displaying Google/GitHub SSO icons above a single email field.',
        uiElements: ['OAuth Buttons', 'Email Input', 'Continue CTA'],
        layout: 'auth',
        tip: 'Never ask for password confirmation twice on modern signup flows.'
      },
      {
        step: 2,
        title: '6-Digit Email Verification',
        screenType: 'Login / Signup',
        url: 'https://clerk.com/docs',
        description: 'Focused OTP verification screen with clear masked email address and resend timer.',
        uiElements: ['OTP Digit Inputs', 'Resend Countdown', 'Change Email Link'],
        layout: 'auth',
        tip: 'Show the exact sender domain to help users search spam folders if delayed.'
      },
      {
        step: 3,
        title: 'Passkey Enrollment Prompt',
        screenType: 'Settings',
        url: 'https://clerk.com/docs',
        description: 'Optional post-signup prompt inviting biometric passkey registration for faster returns.',
        uiElements: ['Passkey Icon', 'Enable Button', 'Maybe Later Link'],
        layout: 'onboarding',
        tip: 'Offer passkeys right after the first successful login when user trust is highest.'
      }
    ],
    popularity: 95,
    updatedAt: '2026-11-08'
  },
  {
    id: 'vercel-deploy-flow',
    kind: 'flow',
    title: 'Vercel Git Import to Live Production Deploy',
    app: 'Vercel',
    appUrl: 'https://vercel.com',
    category: 'Developer Tools',
    platform: 'web',
    flowType: 'Publishing / Deploy',
    theme: 'dark',
    stepCount: 4,
    frictionScore: 2,
    tags: ['deploy', 'git', 'ci-cd', 'publishing', 'dark'],
    palette: ['#000000', '#0F0F0F', '#0070F3', '#EDEDED', '#50E3C2'],
    summary: 'Signature developer flow taking a Git repository from one-click import through automatic framework detection, live build streaming, and celebratory preview launch.',
    uxTakeaways: [
      'Auto-detect build commands and framework presets so zero config is needed for the happy path.',
      'Celebrate the first successful deployment with a live thumbnail screenshot of the deployed URL.'
    ],
    steps: [
      {
        step: 1,
        title: 'Import Git Repository',
        screenType: 'Search',
        url: 'https://vercel.com/new',
        description: 'Searchable list of connected GitHub/GitLab repositories with instant Import buttons.',
        uiElements: ['Search Field', 'Provider Switcher', 'Repo Rows', 'Import Button'],
        layout: 'search',
        tip: 'Sort repositories by most recently pushed so the active project sits right on top.'
      },
      {
        step: 2,
        title: 'Configure Project & Env Vars',
        screenType: 'Settings',
        url: 'https://vercel.com/docs',
        description: 'Pre-filled framework preset with collapsible build overrides and .env paste support.',
        uiElements: ['Framework Badge', 'Env Key/Value Rows', 'Deploy CTA'],
        layout: 'settings',
        tip: 'Let users paste an entire `.env` file into the first field to auto-populate every variable.'
      },
      {
        step: 3,
        title: 'Live Build Log Stream',
        screenType: 'Dashboard',
        url: 'https://vercel.com/docs/deployments',
        description: 'Expandable real-time build log accordion paired with elapsed duration counter.',
        uiElements: ['Log Terminal', 'Status Spinner', 'Elapsed Timer'],
        layout: 'dashboard',
        tip: 'Auto-expand error lines in red while keeping routine install logs collapsed.'
      },
      {
        step: 4,
        title: 'Live Preview Celebration',
        screenType: 'Dashboard',
        url: 'https://vercel.com',
        description: 'Confetti-accented success card showing the generated live preview thumbnail and domain CTA.',
        uiElements: ['Live Thumbnail', 'Visit Button', 'Add Domain Link'],
        layout: 'hero-saas',
        tip: 'Pair the live preview thumbnail with immediate next steps (Add Domain, Enable Analytics).'
      }
    ],
    popularity: 96,
    updatedAt: '2026-11-11'
  },
  {
    id: 'openai-prompt-to-artifact',
    kind: 'flow',
    title: 'OpenAI Prompt Refinement & Iteration Flow',
    app: 'OpenAI',
    appUrl: 'https://openai.com',
    category: 'AI',
    platform: 'web',
    flowType: 'AI Prompting',
    theme: 'dark',
    stepCount: 3,
    frictionScore: 1,
    tags: ['ai', 'prompting', 'chat', 'streaming', 'dark'],
    palette: ['#212121', '#2F2F2F', '#10A37F', '#ECECEC', '#9B9B9B'],
    summary: 'Conversational AI flow covering zero-state starter prompts, real-time token streaming with stop/edit controls, and inline follow-up refinement.',
    uxTakeaways: [
      'Always provide a Stop Generating button inside the composer slot while output is streaming.',
      'Allow editing previous user prompts inline to branch explorations cleanly.'
    ],
    steps: [
      {
        step: 1,
        title: 'Zero-State Starter Chips',
        screenType: 'Chat / Assistant',
        url: 'https://openai.com/chatgpt',
        description: 'Centered prompt box framed by 4 concise task starter suggestions.',
        uiElements: ['Prompt Composer', 'Starter Chips', 'Attachment Button', 'Model Picker'],
        layout: 'chat',
        tip: 'Write starter chips as concrete verbs ("Summarize a PDF", "Draft an outline").'
      },
      {
        step: 2,
        title: 'Streaming Response & Actions',
        screenType: 'Chat / Assistant',
        url: 'https://openai.com/chatgpt',
        description: 'Incremental markdown output with copyable code fences and quick reaction toolbar.',
        uiElements: ['Streaming Cursor', 'Copy Button', 'Regenerate Icon', 'Stop Control'],
        layout: 'chat',
        tip: 'Keep auto-scroll smart—pause scrolling immediately if the user scrolls upward to read.'
      },
      {
        step: 3,
        title: 'Targeted Follow-Up Edit',
        screenType: 'Chat / Assistant',
        url: 'https://openai.com/chatgpt',
        description: 'User edits tone or requests shorter output while preserving full thread context.',
        uiElements: ['Inline Edit Trigger', 'Thread Branch Arrows', 'Share Link'],
        layout: 'chat',
        tip: 'Show quiet 1/2 branch arrows when a prompt is regenerated so earlier drafts are never lost.'
      }
    ],
    popularity: 97,
    updatedAt: '2026-11-15'
  },
  {
    id: 'headspace-trial-paywall',
    kind: 'flow',
    title: 'Headspace Onboarding to Transparent Paywall',
    app: 'Headspace',
    appUrl: 'https://headspace.com',
    category: 'Consumer',
    platform: 'ios',
    flowType: 'Upgrade / Paywall',
    theme: 'light',
    stepCount: 4,
    frictionScore: 2,
    tags: ['paywall', 'trial', 'ios', 'wellness', 'conversion'],
    palette: ['#F9F4F2', '#FFFFFF', '#0061EF', '#F47D31', '#2C2A29'],
    summary: 'Gold-standard mobile subscription flow that personalizes wellness goals before presenting a reassuring trial timeline paywall.',
    uxTakeaways: [
      'A visual 3-step trial timeline (`Today → Reminder → Charge`) dramatically builds subscriber trust.',
      'Pre-select the annual plan while clearly displaying its equivalent monthly price.'
    ],
    steps: [
      {
        step: 1,
        title: 'Personalize Primary Goal',
        screenType: 'Onboarding',
        url: 'https://www.headspace.com',
        description: 'Warm illustrated question cards capture whether the user wants sleep, calm, or focus.',
        uiElements: ['Goal Cards', 'Progress Bar', 'Continue Button'],
        layout: 'mobile-onboarding',
        tip: 'Keep each personalization screen focused on one question.'
      },
      {
        step: 2,
        title: 'Tailored Plan Summary',
        screenType: 'Onboarding',
        url: 'https://www.headspace.com',
        description: 'Brief summary screen reflects back the user’s selected focus areas and streak rhythm.',
        uiElements: ['Checklist Summary', 'Illustration', 'Next CTA'],
        layout: 'mobile-onboarding',
        tip: 'Echoing user choices right before a paywall reinforces personal relevance.'
      },
      {
        step: 3,
        title: 'Free Trial Timeline Paywall',
        screenType: 'Paywall',
        url: 'https://www.headspace.com',
        description: 'Vertical timeline explains Day 1 unlock, Day 5 reminder notification, and Day 7 renewal.',
        uiElements: ['Vertical Timeline', 'Annual/Monthly Toggle', 'Start Free Trial CTA'],
        layout: 'mobile-paywall',
        tip: 'Make the dismiss `×` button cleanly accessible to prevent resentment and App Store friction.'
      },
      {
        step: 4,
        title: 'Native Purchase Sheet',
        screenType: 'Checkout',
        url: 'https://www.headspace.com',
        description: 'OS-native Apple/Google subscription confirmation sheet completes checkout in one tap.',
        uiElements: ['OS Bottom Sheet', 'Face ID Prompt', 'Confirmation Badge'],
        layout: 'checkout',
        tip: 'Immediately launch the user’s first 3-minute meditation after purchase.'
      }
    ],
    popularity: 94,
    updatedAt: '2026-11-05'
  },
  {
    id: 'airbnb-search-filter-flow',
    kind: 'flow',
    title: 'Airbnb Destination Search & Faceted Filtering',
    app: 'Airbnb',
    appUrl: 'https://airbnb.com',
    category: 'Consumer',
    platform: 'web',
    flowType: 'Search & Filter',
    theme: 'light',
    stepCount: 4,
    frictionScore: 2,
    tags: ['search', 'filters', 'marketplace', 'travel', 'light'],
    palette: ['#FFFFFF', '#F7F7F7', '#FF385C', '#222222', '#717171'],
    summary: 'Classic marketplace search flow breaking location, dates, and guest count into a clean segmented pill before layering rich price histograms and map sync.',
    uxTakeaways: [
      'Include a live result count on the Filters modal button ("Show 214 places") to prevent dead-end zero-result searches.',
      'Sync list hover states directly with map price pins.'
    ],
    steps: [
      {
        step: 1,
        title: 'Expand Segmented Search Pill',
        screenType: 'Search',
        url: 'https://www.airbnb.com',
        description: 'Focused dropdown expands Where, Check-in/out calendar, and Guests steppers cleanly.',
        uiElements: ['Search Pill', 'Date Range Picker', 'Guest Counters', 'Search Button'],
        layout: 'search',
        tip: 'Offer flexible date chips (±1, ±3 days) to widen inventory naturally.'
      },
      {
        step: 2,
        title: 'Browse Category Icon Strip',
        screenType: 'Search',
        url: 'https://www.airbnb.com',
        description: 'Horizontal scrollable icon rail filters stays by architecture or vibe instantly.',
        uiElements: ['Icon Strip', 'Listing Cards', 'Price Toggle'],
        layout: 'search',
        tip: 'Persist the active category underline cleanly across page scrolls.'
      },
      {
        step: 3,
        title: 'Refine with Price Histogram Modal',
        screenType: 'Search',
        url: 'https://www.airbnb.com',
        description: 'Overlay modal pairs a live price distribution bar chart with draggable range sliders.',
        uiElements: ['Histogram Chart', 'Range Slider', 'Amenity Checkboxes', 'Show Count Button'],
        layout: 'settings',
        tip: 'Update the primary button count live as users toggle checkboxes.'
      },
      {
        step: 4,
        title: 'Inspect Split Map & Cards',
        screenType: 'Search',
        url: 'https://www.airbnb.com',
        description: 'Split-screen view displays price-pin map right alongside scrollable photo cards.',
        uiElements: ['Interactive Map', 'Price Pins', 'Card Carousel', 'Favorite Heart'],
        layout: 'search',
        tip: 'Highlight hovered cards and matching map pins simultaneously.'
      }
    ],
    popularity: 95,
    updatedAt: '2026-11-09'
  },
  {
    id: 'raycast-command-palette-flow',
    kind: 'flow',
    title: 'Raycast Search-to-Action Command Flow',
    app: 'Raycast',
    appUrl: 'https://raycast.com',
    category: 'Developer Tools',
    platform: 'web',
    flowType: 'Command Palette',
    theme: 'dark',
    stepCount: 3,
    frictionScore: 1,
    tags: ['command-palette', 'keyboard', 'productivity', 'dark'],
    palette: ['#18181B', '#232327', '#FF6363', '#FFFFFF', '#A1A1AA'],
    summary: 'Three-step keyboard-only launcher workflow demonstrating fuzzy command filtering, secondary action menus, and inline parameter execution.',
    uxTakeaways: [
      'Consistent footer hints eliminate the need for onboarding manuals.',
      'Supporting `⌘K` inside the command palette itself unlocks deep contextual actions without clutter.'
    ],
    steps: [
      {
        step: 1,
        title: 'Trigger Global Overlay',
        screenType: 'Command Palette',
        url: 'https://raycast.com',
        description: 'Pressing shortcut opens centered translucent launcher focused immediately on input.',
        uiElements: ['Search Input', 'Recent Items', 'Category Badges'],
        layout: 'command',
        tip: 'Pre-select the first result row automatically so pressing Enter always executes.'
      },
      {
        step: 2,
        title: 'Open Contextual Action Menu',
        screenType: 'Command Palette',
        url: 'https://raycast.com/manual',
        description: 'Secondary popover displays item-specific actions (Copy Link, Delete, Open in Tab).',
        uiElements: ['Action Popover', 'Shortcut Badges', 'Filter Input'],
        layout: 'command',
        tip: 'Group destructive actions at the bottom of the popover with subtle red hover states.'
      },
      {
        step: 3,
        title: 'Inline Toast Confirmation',
        screenType: 'Command Palette',
        url: 'https://raycast.com',
        description: 'Minimal bottom HUD toast confirms execution before dismissing smoothly.',
        uiElements: ['HUD Toast', 'Checkmark Icon', 'Undo Shortcut'],
        layout: 'command',
        tip: 'Keep confirmation HUDs visible for 1.5s and dismiss immediately on next keystroke.'
      }
    ],
    popularity: 93,
    updatedAt: '2026-11-02'
  },
  {
    id: 'notion-team-invite',
    kind: 'flow',
    title: 'Notion Workspace Team Invite & Permissions',
    app: 'Notion',
    appUrl: 'https://notion.so',
    category: 'Productivity',
    platform: 'web',
    flowType: 'Team Invite',
    theme: 'light',
    stepCount: 3,
    frictionScore: 2,
    tags: ['invite', 'permissions', 'team', 'collaboration', 'light'],
    palette: ['#FFFFFF', '#F7F6F3', '#2383E2', '#37352F', '#787774'],
    summary: 'Clean collaboration flow turning email invites, shareable links, and role permissions into a compact single-modal experience.',
    uxTakeaways: [
      'Separate role selection (Member, Guest, Admin) cleanly beside each invitee email.',
      'Include one-click domain auto-join options for company email addresses.'
    ],
    steps: [
      {
        step: 1,
        title: 'Open Share / Invite Popover',
        screenType: 'Settings',
        url: 'https://www.notion.so/product',
        description: 'Top-right Share trigger opens a compact dialog for emails and link sharing.',
        uiElements: ['Email Input', 'Role Dropdown', 'Copy Link CTA'],
        layout: 'settings',
        tip: 'Show existing collaborators right below the input so users avoid duplicate invites.'
      },
      {
        step: 2,
        title: 'Assign Access Roles',
        screenType: 'Settings',
        url: 'https://www.notion.so/pricing',
        description: 'Clear dropdown compares Full Access, Can Edit, Can Comment, and Can View.',
        uiElements: ['Role Menu', 'Permission Subtext', 'Domain Toggle'],
        layout: 'settings',
        tip: 'Add a one-line permission explanation beneath every role label.'
      },
      {
        step: 3,
        title: 'Manage Active Members',
        screenType: 'Settings',
        url: 'https://www.notion.so/pricing',
        description: 'Searchable member table tracks pending invites with resend/revoke controls.',
        uiElements: ['Member Table', 'Pending Badge', 'Search Bar', 'Export CSV'],
        layout: 'dashboard',
        tip: 'Display pending invite dates clearly so admins know when to nudge teammates.'
      }
    ],
    popularity: 88,
    updatedAt: '2026-10-20'
  },
  {
    id: 'stripe-security-settings',
    kind: 'flow',
    title: 'Stripe API Key Rotation & Security Flow',
    app: 'Stripe',
    appUrl: 'https://stripe.com',
    category: 'Fintech',
    platform: 'web',
    flowType: 'Settings & Security',
    theme: 'light',
    stepCount: 4,
    frictionScore: 3,
    tags: ['security', 'api-keys', 'settings', 'fintech', 'light'],
    palette: ['#FFFFFF', '#F7FAFC', '#635BFF', '#0A2540', '#DF1B41'],
    summary: 'Deliberate, safe security workflow preventing accidental production outages during secret API key rotation and 2FA verification.',
    uxTakeaways: [
      'Introduce intentional friction (grace period expiry picker + re-auth) only on high-risk security actions.',
      'Let developers overlap old and new keys temporarily for zero-downtime rollouts.'
    ],
    steps: [
      {
        step: 1,
        title: 'Locate Secret Key',
        screenType: 'Settings',
        url: 'https://stripe.com/docs/keys',
        description: 'Developer dashboard separates Publishable and Secret keys with masked prefixes.',
        uiElements: ['Key Table', 'Overflow Menu', 'Last Used Column'],
        layout: 'settings',
        tip: 'Show "Last used 2 minutes ago" to warn engineers before revoking an active production key.'
      },
      {
        step: 2,
        title: 'Select Grace Period Window',
        screenType: 'Settings',
        url: 'https://stripe.com/docs/keys',
        description: 'Modal asks how long the old key should remain valid (Immediately, 1 hr, 24 hrs, 7 days).',
        uiElements: ['Duration Dropdown', 'Warning Callout', 'Confirm CTA'],
        layout: 'settings',
        tip: 'Default to a safe grace period (24 hours) rather than immediate hard revocation.'
      },
      {
        step: 3,
        title: 'Step-Up 2FA Confirmation',
        screenType: 'Login / Signup',
        url: 'https://stripe.com/docs/keys',
        description: 'Security checkpoint requires authenticator code or passkey tap.',
        uiElements: ['2FA Input', 'Passkey Button', 'Cancel Link'],
        layout: 'auth',
        tip: 'Never re-prompt for a password when the user already has a hardware key or passkey enrolled.'
      },
      {
        step: 4,
        title: 'Reveal & Copy New Token',
        screenType: 'Settings',
        url: 'https://stripe.com/docs/keys',
        description: 'One-time modal shows the fresh token with copy confirmation and audit badge.',
        uiElements: ['Copy Button', 'One-Time Warning', 'Done CTA'],
        layout: 'settings',
        tip: 'Provide a clear notice that the secret key will never be displayed again.'
      }
    ],
    popularity: 89,
    updatedAt: '2026-10-18'
  },
  {
    id: 'supabase-first-run-setup',
    kind: 'flow',
    title: 'Supabase Project Creation to First Table',
    app: 'Supabase',
    appUrl: 'https://supabase.com',
    category: 'Developer Tools',
    platform: 'web',
    flowType: 'First-Run Setup',
    theme: 'dark',
    stepCount: 4,
    frictionScore: 2,
    tags: ['first-run', 'database', 'setup', 'dark', 'dx'],
    palette: ['#1C1C1C', '#232323', '#3ECF8E', '#EDEDED', '#8A8A8A'],
    summary: 'Streamlined database provisioning flow pairing region selection, strong password generation, and immediate SQL quickstart templates.',
    uxTakeaways: [
      'Include a one-click secure password generator directly beside database credential inputs.',
      'Provide copy-paste connection strings right on the provisioning screen.'
    ],
    steps: [
      {
        step: 1,
        title: 'Create New Project',
        screenType: 'Onboarding',
        url: 'https://supabase.com/dashboard',
        description: 'Compact form captures project name, generated Postgres password, and nearest region.',
        uiElements: ['Name Input', 'Password Generator', 'Region Select', 'Create CTA'],
        layout: 'onboarding',
        tip: 'Auto-select the lowest-latency region based on user location.'
      },
      {
        step: 2,
        title: 'Provisioning Skeleton Screen',
        screenType: 'Dashboard',
        url: 'https://supabase.com/docs',
        description: 'Shows API credentials and SDK install snippets while the database warms up.',
        uiElements: ['Progress Status', 'API URL Copy', 'Quickstart Tabs'],
        layout: 'dashboard',
        tip: 'Make wait screens productive by surfacing next-step CLI commands.'
      },
      {
        step: 3,
        title: 'Pick SQL Starter Template',
        screenType: 'Documentation',
        url: 'https://supabase.com/docs',
        description: 'Quickstart cards offer ready-made schemas (SaaS Starter, Blog, Vector Store).',
        uiElements: ['Template Cards', 'SQL Preview', 'Run Button'],
        layout: 'docs',
        tip: 'Let users run a working schema in one click instead of staring at zero tables.'
      },
      {
        step: 4,
        title: 'Inspect Live Table Editor',
        screenType: 'Dashboard',
        url: 'https://supabase.com',
        description: 'Spreadsheet-like Postgres table view confirms rows immediately.',
        uiElements: ['Data Grid', 'Add Row CTA', 'RLS Status Badge'],
        layout: 'dashboard',
        tip: 'Highlight Row-Level Security status right in the table header to prevent accidental exposure.'
      }
    ],
    popularity: 92,
    updatedAt: '2026-10-30'
  },
  {
    id: 'intercom-support-feedback',
    kind: 'flow',
    title: 'Intercom In-App Help & Feedback Flow',
    app: 'Intercom',
    appUrl: 'https://intercom.com',
    category: 'SaaS',
    platform: 'web',
    flowType: 'Support & Feedback',
    theme: 'light',
    stepCount: 3,
    frictionScore: 1,
    tags: ['support', 'feedback', 'widget', 'chat', 'light'],
    palette: ['#FFFFFF', '#F7F7F5', '#1F1E1D', '#FF5600', '#2E7D32'],
    summary: 'Self-service-first support flow combining instant help-center search, AI answers with source links, and warm human escalation.',
    uxTakeaways: [
      'Always keep human escalation one click away inside AI support widgets to avoid dead-end loops.',
      'Display expected response time directly beneath the Send Message CTA.'
    ],
    steps: [
      {
        step: 1,
        title: 'Launch Widget & Search Help',
        screenType: 'Search',
        url: 'https://www.intercom.com',
        description: 'Compact bottom-right launcher displays greeting, instant article search, and recent tickets.',
        uiElements: ['Widget Card', 'Search Input', 'Quick Links', 'Ask Question CTA'],
        layout: 'chat',
        tip: 'Keep help articles searchable right inside the widget so users never lose page context.'
      },
      {
        step: 2,
        title: 'Instant AI Answer with Citations',
        screenType: 'Chat / Assistant',
        url: 'https://www.intercom.com',
        description: 'Conversational answer cites linked docs and asks if the issue is resolved.',
        uiElements: ['Source Pills', 'Helpful? Buttons', 'Talk to Human CTA'],
        layout: 'chat',
        tip: 'Require explicit confirmation ("Did that solve it?") before closing a support thread.'
      },
      {
        step: 3,
        title: 'Escalate & Rate Experience',
        screenType: 'Chat / Assistant',
        url: 'https://www.intercom.com',
        description: 'Hands full transcript smoothly to an agent and ends with a single emoji CSAT rating.',
        uiElements: ['Reply Time Badge', 'Emoji Rating Row', 'Transcript Download'],
        layout: 'chat',
        tip: 'Never force users to repeat context already provided to the AI assistant.'
      }
    ],
    popularity: 86,
    updatedAt: '2026-10-14'
  },
  {
    id: 'duolingo-gamified-onboarding',
    kind: 'flow',
    title: 'Duolingo Try-Before-Signup Onboarding',
    app: 'Duolingo',
    appUrl: 'https://duolingo.com',
    category: 'Education',
    platform: 'ios',
    flowType: 'Onboarding',
    theme: 'light',
    stepCount: 5,
    frictionScore: 1,
    tags: ['onboarding', 'gamification', 'ios', 'education', 'light'],
    palette: ['#FFFFFF', '#F7F7F7', '#58CC02', '#1CB0F6', '#4B4B4B'],
    summary: 'Industry-benchmark "value before account" onboarding flow that hooks learners with a 60-second lesson before asking for an email.',
    uxTakeaways: [
      'Delay account creation until *after* the user experiences a genuine win.',
      'Celebrate micro-completions with tactile progress bar motion and concise encouragement.'
    ],
    steps: [
      {
        step: 1,
        title: 'Pick Target Language',
        screenType: 'Onboarding',
        url: 'https://www.duolingo.com',
        description: 'Simple flag-and-label card list with immediate single-tap progression.',
        uiElements: ['Flag Cards', 'Progress Bar', 'Continue Button'],
        layout: 'mobile-onboarding',
        tip: 'Show learner count subtly beneath popular options for instant social proof.'
      },
      {
        step: 2,
        title: 'Set Daily Commitment Goal',
        screenType: 'Onboarding',
        url: 'https://www.duolingo.com',
        description: 'Selectable pacing cards (5, 10, 15, 20 min/day) with friendly intensity labels.',
        uiElements: ['Goal Cards', 'Time Label', 'Recommended Tag'],
        layout: 'mobile-onboarding',
        tip: 'Highlight a low, achievable default ("10 min/day · Regular") to protect early retention.'
      },
      {
        step: 3,
        title: 'Complete First Interactive Lesson',
        screenType: 'Onboarding',
        url: 'https://www.duolingo.com/learn',
        description: 'Tap-to-translate word bank delivers an instant victory moment with zero typing.',
        uiElements: ['Word Chips', 'Audio Button', 'Check CTA', 'Streak Bar'],
        layout: 'mobile-onboarding',
        tip: 'Ensure the very first interactive exercise is effortless and fast to win.'
      },
      {
        step: 4,
        title: 'Celebrate First Streak',
        screenType: 'Onboarding',
        url: 'https://www.duolingo.com',
        description: 'Animated flame badge locks in the user’s Day 1 streak milestone.',
        uiElements: ['Streak Counter', 'Day Dots', 'Continue CTA'],
        layout: 'mobile-onboarding',
        tip: 'Visualize the weekly streak bar with Day 1 already lit up to spark commitment.'
      },
      {
        step: 5,
        title: 'Save Progress (Signup Prompt)',
        screenType: 'Login / Signup',
        url: 'https://www.duolingo.com',
        description: 'Account creation is framed as protecting earned progress rather than a gate.',
        uiElements: ['Create Profile CTA', 'Later Link', 'Social Sign-In'],
        layout: 'auth',
        tip: 'Frame signup around saving *their* streak and earned XP.'
      }
    ],
    popularity: 98,
    updatedAt: '2026-11-16'
  },
  {
    id: 'shopify-storefront-checkout',
    kind: 'flow',
    title: 'Shopify Mobile Cart to Express Checkout',
    app: 'Shopify',
    appUrl: 'https://shopify.com',
    category: 'E-commerce',
    platform: 'ios',
    flowType: 'Pricing to Checkout',
    theme: 'light',
    stepCount: 3,
    frictionScore: 1,
    tags: ['ecommerce', 'checkout', 'cart', 'ios', 'light'],
    palette: ['#FFFFFF', '#F5F5F5', '#5A31F4', '#1A1A1A', '#707070'],
    summary: 'Frictionless mobile commerce progression from slide-out cart drawer into express Shop Pay / Apple Pay confirmation.',
    uxTakeaways: [
      'Include a free-shipping progress bar directly inside the cart drawer to lift AOV subtly.',
      'Pre-fill shipping and payment details via express wallets to cut typing to zero.'
    ],
    steps: [
      {
        step: 1,
        title: 'Slide-Out Cart Drawer',
        screenType: 'Checkout',
        url: 'https://www.shopify.com/checkout',
        description: 'Clean drawer showing product thumbnails, quantity steppers, and free-shipping bar.',
        uiElements: ['Shipping Meter', 'Qty Steppers', 'Subtotal Row', 'Checkout Button'],
        layout: 'checkout',
        tip: 'Update totals instantaneously when adjusting quantities.'
      },
      {
        step: 2,
        title: 'Express Wallet Payment',
        screenType: 'Checkout',
        url: 'https://www.shopify.com/checkout',
        description: 'One-tap Shop Pay / Apple Pay buttons sit above compact fallback email/card inputs.',
        uiElements: ['Wallet Pills', 'Collapsible Summary', 'Address Fields'],
        layout: 'checkout',
        tip: 'Keep order summary collapsed by default on mobile to surface payment buttons faster.'
      },
      {
        step: 3,
        title: 'Live Order Tracking Confirmation',
        screenType: 'Dashboard',
        url: 'https://www.shopify.com',
        description: 'Confirmation card embeds a delivery map preview and SMS tracking toggle.',
        uiElements: ['Order Number', 'Map Preview', 'Track Order CTA'],
        layout: 'mobile-home',
        tip: 'Turn post-purchase thank-you screens into clear shipping expectation dashboards.'
      }
    ],
    popularity: 93,
    updatedAt: '2026-10-29'
  },
  {
    id: 'perplexity-research-search',
    kind: 'flow',
    title: 'Perplexity Multi-Turn Research & Citation Flow',
    app: 'Perplexity',
    appUrl: 'https://perplexity.ai',
    category: 'AI',
    platform: 'web',
    flowType: 'Search & Filter',
    theme: 'dark',
    stepCount: 3,
    frictionScore: 1,
    tags: ['ai', 'search', 'research', 'citations', 'dark'],
    palette: ['#191A1A', '#202222', '#20B8CD', '#E8E8E6', '#8D9393'],
    summary: 'Answer-engine research workflow combining source focus toggles, clickable citation verification, and seamless follow-up thread chaining.',
    uxTakeaways: [
      'Show retrieved source cards horizontally before rendering answer paragraphs.',
      'Suggest 3 concise follow-up questions to reward curiosity.'
    ],
    steps: [
      {
        step: 1,
        title: 'Select Focus Mode & Query',
        screenType: 'Search',
        url: 'https://www.perplexity.ai',
        description: 'Minimal search box lets users scope queries to Web, Academic, Writing, or Code.',
        uiElements: ['Focus Dropdown', 'Prompt Input', 'Pro Toggle', 'Submit Arrow'],
        layout: 'search',
        tip: 'Default to the broadest helpful mode (`Web`) while tucking niche scopes into a dropdown.'
      },
      {
        step: 2,
        title: 'Scan Sources & Synthesized Answer',
        screenType: 'Search',
        url: 'https://www.perplexity.ai',
        description: 'Compact source strip sits directly above scannable answer prose with footnote pills.',
        uiElements: ['Source Cards', 'Citation Numbers', 'Answer Sections'],
        layout: 'search',
        tip: 'Highlight the hovered citation badge and corresponding source card simultaneously.'
      },
      {
        step: 3,
        title: 'Branch with Follow-Up Prompts',
        screenType: 'Chat / Assistant',
        url: 'https://www.perplexity.ai',
        description: 'Sticky bottom follow-up bar paired with 3 clickable suggested refinement questions.',
        uiElements: ['Related Prompts', 'Follow-Up Input', 'Share Thread CTA'],
        layout: 'chat',
        tip: 'Label the sticky follow-up composer clearly as "Ask follow-up" so users know context persists.'
      }
    ],
    popularity: 94,
    updatedAt: '2026-11-13'
  },
  {
    id: 'cal-booking-flow',
    kind: 'flow',
    title: 'Cal.com Public Link to Confirmed Meeting',
    app: 'Cal.com',
    appUrl: 'https://cal.com',
    category: 'SaaS',
    platform: 'web',
    flowType: 'First-Run Setup',
    theme: 'light',
    stepCount: 3,
    frictionScore: 1,
    tags: ['scheduling', 'booking', 'calendar', 'saas', 'light'],
    palette: ['#FFFFFF', '#F4F4F5', '#111827', '#6B7280', '#10B981'],
    summary: 'Clean three-step booking flow demonstrating how inline calendar selection, minimal guest inputs, and immediate calendar invites remove email ping-pong.',
    uxTakeaways: [
      'Highlight available dates cleanly with bold circle backgrounds so users skip unavailable weeks effortlessly.',
      'Pre-check timezone automatically with a 12h/24h toggle right above the time list.'
    ],
    steps: [
      {
        step: 1,
        title: 'Pick Date & Time Slot',
        screenType: 'Landing',
        url: 'https://cal.com',
        description: 'Single card merges host avatar, monthly calendar, and scrollable available time buttons.',
        uiElements: ['Calendar Grid', 'Time Slot Pills', 'Timezone Picker'],
        layout: 'dashboard',
        tip: 'Keep duration and meeting platform icons clearly visible in the left summary column.'
      },
      {
        step: 2,
        title: 'Enter Guest Details',
        screenType: 'Checkout',
        url: 'https://cal.com',
        description: 'Compact form asks only for Name, Email, and optional agenda notes.',
        uiElements: ['Name Input', 'Email Field', 'Notes Textarea', 'Confirm Button'],
        layout: 'auth',
        tip: 'Let users click Back to switch time slots without clearing their typed notes.'
      },
      {
        step: 3,
        title: 'Calendar Confirmation Card',
        screenType: 'Empty State',
        url: 'https://cal.com',
        description: 'Calm summary confirming video link, date/time, and quick add-to-calendar icons.',
        uiElements: ['Success Check', 'Meeting Summary', 'Add to Calendar Icons'],
        layout: 'empty',
        tip: 'Offer Google, Outlook, and `.ics` download buttons cleanly in one row.'
      }
    ],
    popularity: 90,
    updatedAt: '2026-10-28'
  },
  {
    id: 'spotify-upgrade-paywall',
    kind: 'flow',
    title: 'Spotify Free to Premium Upgrade Flow',
    app: 'Spotify',
    appUrl: 'https://spotify.com',
    category: 'Media',
    platform: 'ios',
    flowType: 'Upgrade / Paywall',
    theme: 'dark',
    stepCount: 3,
    frictionScore: 2,
    tags: ['paywall', 'upgrade', 'music', 'ios', 'dark'],
    palette: ['#121212', '#242424', '#1ED760', '#FFFFFF', '#FFD2D7'],
    summary: 'Contextual upgrade experience turning ad-free and offline listening perks into scannable color-coded mobile plan cards.',
    uxTakeaways: [
      'Highlight concrete playback unlocks (offline downloads, unlimited skips, high audio) ahead of billing terms.',
      'Reassure subscribers with plain-language `Cancel anytime` copy immediately beneath the CTA.'
    ],
    steps: [
      {
        step: 1,
        title: 'Contextual Feature Gate',
        screenType: 'Paywall',
        url: 'https://www.spotify.com/premium/',
        description: 'Lightweight modal explains the blocked feature (offline download) and offers upgrade.',
        uiElements: ['Headline', 'Benefit Icon', 'Explore Premium CTA', 'Dismiss Link'],
        layout: 'mobile-paywall',
        tip: 'Tie the paywall headline directly to the exact action the user just tapped.'
      },
      {
        step: 2,
        title: 'Compare Plan Cards',
        screenType: 'Paywall',
        url: 'https://www.spotify.com/premium/',
        description: 'Stacked dark cards differentiate Individual, Duo, Family, and Student tiers clearly.',
        uiElements: ['Plan Badges', 'Price Lines', 'Bullet Lists', 'Try Free Button'],
        layout: 'mobile-paywall',
        tip: 'Keep feature bullets short and uniform across all plan cards.'
      },
      {
        step: 3,
        title: 'Complete Subscription',
        screenType: 'Checkout',
        url: 'https://www.spotify.com/premium/',
        description: 'Minimal payment summary lists next billing date, tax, and cancellation instructions.',
        uiElements: ['Summary Card', 'Payment Selector', 'Start Trial CTA'],
        layout: 'checkout',
        tip: 'Show the exact calendar date of the first renewal charge.'
      }
    ],
    popularity: 91,
    updatedAt: '2026-10-24'
  },
  {
    id: 'figma-publish-share',
    kind: 'flow',
    title: 'Figma Design File Review & Share Flow',
    app: 'Figma',
    appUrl: 'https://figma.com',
    category: 'Design',
    platform: 'web',
    flowType: 'Publishing / Deploy',
    theme: 'light',
    stepCount: 3,
    frictionScore: 1,
    tags: ['share', 'publish', 'collaboration', 'design', 'light'],
    palette: ['#FFFFFF', '#F5F5F5', '#0D99FF', '#1E1E1E', '#9747FF'],
    summary: 'Seamless sharing and library publishing workflow connecting canvas comments, link permissions, and semantic version notes.',
    uxTakeaways: [
      'Separate Quick Share links from formal Team Library publishing to keep routine reviews effortless.',
      'Pre-highlight modified components when publishing design system updates.'
    ],
    steps: [
      {
        step: 1,
        title: 'Open Share Modal',
        screenType: 'Settings',
        url: 'https://www.figma.com',
        description: 'Prominent blue Share button opens invite box, link permission dropdown, and copy action.',
        uiElements: ['Invite Input', 'Link Scope Select', 'Copy Link Button'],
        layout: 'settings',
        tip: 'Confirm link copying inline with a brief checkmark state on the button.'
      },
      {
        step: 2,
        title: 'Review Library Diffs',
        screenType: 'Changelog',
        url: 'https://www.figma.com',
        description: 'Shows visual thumbnails of added, modified, and removed design components.',
        uiElements: ['Checkbox List', 'Component Thumbnails', 'Version Note Input'],
        layout: 'changelog',
        tip: 'Encourage brief release notes so consuming designers understand breaking changes.'
      },
      {
        step: 3,
        title: 'Publish & Notify Teams',
        screenType: 'Dashboard',
        url: 'https://www.figma.com',
        description: 'Non-blocking bottom-right toast confirms publication while teammates receive update pills.',
        uiElements: ['Progress Toast', 'Update Banner', 'Inspect Diff CTA'],
        layout: 'dashboard',
        tip: 'Let users review component diffs before accepting updates into active files.'
      }
    ],
    popularity: 92,
    updatedAt: '2026-10-27'
  },
  {
    id: 'v0-prompt-to-code',
    kind: 'flow',
    title: 'v0 Prompt-to-Component Generation Flow',
    app: 'v0',
    appUrl: 'https://v0.dev',
    category: 'AI',
    platform: 'web',
    flowType: 'AI Prompting',
    theme: 'dark',
    stepCount: 3,
    frictionScore: 1,
    tags: ['ai', 'ui', 'codegen', 'preview', 'dark'],
    palette: ['#0A0A0A', '#141414', '#EDEDED', '#3B82F6', '#737373'],
    summary: 'Iterative generative UI loop moving from natural-language prompt or screenshot attachment to live interactive preview and one-click code export.',
    uxTakeaways: [
      'Render live interactive previews directly beside the prompt history for instant visual critique.',
      'Provide a single CLI install command alongside raw JSX/TSX copy actions.'
    ],
    steps: [
      {
        step: 1,
        title: 'Describe UI or Attach Screenshot',
        screenType: 'Chat / Assistant',
        url: 'https://v0.dev',
        description: 'Minimal dark prompt input welcomes text descriptions or pasted reference mockups.',
        uiElements: ['Prompt Box', 'Image Upload', 'Starter Chips'],
        layout: 'chat',
        tip: 'Seed the landing view with forkable community creations to shorten time-to-first-win.'
      },
      {
        step: 2,
        title: 'Iterate on Split Preview/Code',
        screenType: 'Chat / Assistant',
        url: 'https://v0.dev',
        description: 'Split-pane workbench updates the live rendered preview smoothly during follow-up edits.',
        uiElements: ['Preview / Code Tabs', 'Viewport Toggle', 'Version History'],
        layout: 'chat',
        tip: 'Include desktop/mobile viewport toggle icons right inside the preview chrome.'
      },
      {
        step: 3,
        title: 'Copy CLI Command or Deploy',
        screenType: 'Documentation',
        url: 'https://v0.dev',
        description: 'One-click actions export clean component code via shadcn CLI or deploy directly.',
        uiElements: ['Copy CLI Pill', 'Download Zip', 'Deploy Button'],
        layout: 'docs',
        tip: 'Keep code export non-destructive and framework-standard.'
      }
    ],
    popularity: 95,
    updatedAt: '2026-11-12'
  },
  {
    id: 'slack-team-invite-flow',
    kind: 'flow',
    title: 'Slack Workspace Invite & Channel Routing',
    app: 'Slack',
    appUrl: 'https://slack.com',
    category: 'SaaS',
    platform: 'web',
    flowType: 'Team Invite',
    theme: 'light',
    stepCount: 3,
    frictionScore: 2,
    tags: ['invite', 'slack', 'channels', 'saas', 'light'],
    palette: ['#FFFFFF', '#F8F8F8', '#4A154B', '#1D1C1D', '#1264A3'],
    summary: 'Thoughtful team onboarding flow that routes invited teammates directly into relevant starter channels so day one feels welcoming and organized.',
    uxTakeaways: [
      'Let admins assign default starter channels during the invite step rather than after signup.',
      'Surface a domain-based invite link option for rapid company-wide rollouts.'
    ],
    steps: [
      {
        step: 1,
        title: 'Enter Emails or Share Link',
        screenType: 'Settings',
        url: 'https://slack.com',
        description: 'Clean modal supports multi-email pasting and a toggleable shareable invite URL.',
        uiElements: ['Email Chip Input', 'Link Copy Button', 'Customize Link'],
        layout: 'settings',
        tip: 'Auto-parse comma-separated email lists pasted from spreadsheets.'
      },
      {
        step: 2,
        title: 'Assign Default Channels',
        screenType: 'Settings',
        url: 'https://slack.com',
        description: 'Optional dropdown picks `#general`, `#design`, or team-specific onboarding channels.',
        uiElements: ['Channel Chips', 'Role Selector', 'Send Invites CTA'],
        layout: 'settings',
        tip: 'Pre-select `#general` and `#random` safely to reduce setup clicks.'
      },
      {
        step: 3,
        title: 'Track Invite Acceptance',
        screenType: 'Dashboard',
        url: 'https://slack.com',
        description: 'Summary confirmation displays sent status with a quick link to manage pending members.',
        uiElements: ['Success Banner', 'Pending List', 'Done Button'],
        layout: 'dashboard',
        tip: 'Include a one-click "Invite more people" button right next to Done.'
      }
    ],
    popularity: 87,
    updatedAt: '2026-10-15'
  }
];
