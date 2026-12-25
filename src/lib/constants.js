export const APP_NAME = 'OpenBin';
export const APP_VERSION = '1.0.0';
export const APP_TAGLINE = 'Free, open, zero-key UI design reference library — Web UI, REST API, MCP, and Agent Skill.';

export const SCREENSHOT_BASE = 'https://image.thum.io/get';

export function buildScreenshotUrl(targetUrl, { width = 1200, crop = 800, noanimate = true } = {}) {
  if (!targetUrl || typeof targetUrl !== 'string') return '';
  const clean = targetUrl.trim();
  const flags = [`width/${width}`];
  if (crop) flags.push(`crop/${crop}`);
  if (noanimate) flags.push('noanimate');
  return `${SCREENSHOT_BASE}/${flags.join('/')}/${clean}`;
}

export const CATEGORIES = [
  'Developer Tools',
  'SaaS',
  'AI',
  'Fintech',
  'Productivity',
  'Consumer',
  'E-commerce',
  'Social',
  'Design',
  'Education',
  'Media'
];

export const SCREEN_TYPES = [
  'Landing',
  'Pricing',
  'Dashboard',
  'Login / Signup',
  'Onboarding',
  'Checkout',
  'Settings',
  'Search',
  'Feed',
  'Profile',
  'Empty State',
  'Documentation',
  'Changelog',
  'Command Palette',
  'Billing',
  'Analytics',
  'Kanban / Board',
  'Chat / Assistant',
  'Paywall',
  'Marketplace'
];

export const SECTION_TYPES = [
  'Hero',
  'Navbar',
  'Pricing Table',
  'Feature Grid',
  'Bento Grid',
  'Social Proof',
  'Testimonials',
  'FAQ',
  'CTA',
  'Footer',
  'Comparison Table',
  'Stats Bar',
  'Interactive Demo',
  'Changelog List'
];

export const FLOW_TYPES = [
  'Onboarding',
  'Sign Up / Auth',
  'Pricing to Checkout',
  'First-Run Setup',
  'Upgrade / Paywall',
  'Search & Filter',
  'Command Palette',
  'Settings & Security',
  'Team Invite',
  'Publishing / Deploy',
  'Support & Feedback',
  'AI Prompting'
];

export const PLATFORMS = ['web', 'ios', 'android'];
export const THEMES = ['dark', 'light'];
