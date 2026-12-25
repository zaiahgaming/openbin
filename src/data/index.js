import { buildScreenshotUrl } from '../lib/constants.js';
import { RAW_SCREENS } from './screens.js';
import { RAW_FLOWS } from './flows.js';
import { RAW_SECTIONS } from './sections.js';
import { CANVA_SCREENS } from './canva-screens.js';
import { CANVA_FLOWS } from './canva-flows.js';
import { CANVA_SECTIONS } from './canva-sections.js';

export const SCREENS = [...RAW_SCREENS, ...CANVA_SCREENS].map((screen) => ({
  ...screen,
  screenshotUrl: buildScreenshotUrl(screen.sourceUrl, {
    width: screen.platform === 'web' ? 1200 : 600,
    crop: screen.platform === 'web' ? 800 : 1200,
    noanimate: true
  })
}));

export const FLOWS = [...RAW_FLOWS, ...CANVA_FLOWS].map((flow) => ({
  ...flow,
  stepCount: flow.steps.length,
  steps: flow.steps.map((step) => ({
    ...step,
    screenshotUrl: buildScreenshotUrl(step.url, {
      width: flow.platform === 'web' ? 1200 : 600,
      crop: flow.platform === 'web' ? 800 : 1200,
      noanimate: true
    })
  }))
}));

export const SECTIONS = [...RAW_SECTIONS, ...CANVA_SECTIONS].map((section) => ({
  ...section,
  screenshotUrl: buildScreenshotUrl(section.sourceUrl, {
    width: 1200,
    crop: 800,
    noanimate: true
  })
}));

export function getCatalogStats() {
  const byPlatform = {};
  const byTheme = {};
  const byCategory = {};

  const tally = (map, key) => {
    if (!key) return;
    map[key] = (map[key] || 0) + 1;
  };

  for (const item of SCREENS) {
    tally(byPlatform, item.platform);
    tally(byTheme, item.theme);
    tally(byCategory, item.category);
  }

  for (const item of FLOWS) {
    tally(byPlatform, item.platform);
    tally(byTheme, item.theme);
    tally(byCategory, item.category);
  }

  for (const item of SECTIONS) {
    tally(byTheme, item.theme);
    tally(byCategory, item.category);
  }

  return {
    total: SCREENS.length + FLOWS.length + SECTIONS.length,
    byKind: {
      screen: SCREENS.length,
      flow: FLOWS.length,
      section: SECTIONS.length
    },
    byPlatform,
    byTheme,
    byCategory
  };
}
