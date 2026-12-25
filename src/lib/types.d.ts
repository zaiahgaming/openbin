export type Platform = 'web' | 'ios' | 'android';
export type Theme = 'light' | 'dark';
export type ContentKind = 'screen' | 'flow' | 'section';

export interface DesignTokens {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  radius: string;
  fontHeading: string;
  fontBody: string;
  fontMono?: string;
}

export interface ScreenItem {
  id: string;
  kind: 'screen';
  title: string;
  app: string;
  appUrl: string;
  sourceUrl: string;
  category: string;
  platform: Platform;
  screenType: string;
  theme: Theme;
  elements: string[];
  patterns: string[];
  tags: string[];
  layout: string; // Blueprint key: 'hero-saas' | 'pricing' | 'dashboard' | 'auth' | 'onboarding' | 'checkout' | 'settings' | 'search' | 'feed' | 'profile' | 'empty' | 'docs' | 'changelog' | 'command' | 'kanban' | 'chat' | 'analytics' | 'mobile-home' | 'mobile-paywall' | 'mobile-onboarding'
  palette: string[];
  typography: { heading: string; body: string; mono?: string };
  tokens: DesignTokens;
  layoutNotes: string;
  uxTakeaways: string[];
  popularity: number; // 1-100
  updatedAt: string;
  screenshotUrl?: string; // computed at runtime from sourceUrl via zero-key thum.io
}

export interface FlowStep {
  step: number;
  title: string;
  screenType: string;
  url: string;
  description: string;
  uiElements: string[];
  layout: string;
  tip: string;
  screenshotUrl?: string;
}

export interface FlowItem {
  id: string;
  kind: 'flow';
  title: string;
  app: string;
  appUrl: string;
  category: string;
  platform: Platform;
  flowType: string;
  theme: Theme;
  stepCount: number;
  frictionScore: number; // 1 (effortless) - 10 (high friction)
  tags: string[];
  palette: string[];
  summary: string;
  uxTakeaways: string[];
  steps: FlowStep[];
  popularity: number;
  updatedAt: string;
}

export interface SectionItem {
  id: string;
  kind: 'section';
  title: string;
  app: string;
  appUrl: string;
  sourceUrl: string;
  category: string;
  sectionType: string;
  theme: Theme;
  elements: string[];
  tags: string[];
  layout: string;
  palette: string[];
  typography: { heading: string; body: string };
  summary: string;
  uxTakeaways: string[];
  popularity: number;
  updatedAt: string;
  screenshotUrl?: string;
}

export interface CollectionComment {
  id: string;
  targetType: ContentKind | 'collection';
  targetId: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  items: Array<{ kind: ContentKind; id: string; addedAt: string; note?: string }>;
  comments: CollectionComment[];
  createdAt: string;
  updatedAt: string;
}

export interface SearchResult<T> {
  query: string;
  total: number;
  limit: number;
  offset: number;
  facets: Record<string, Record<string, number>>;
  items: T[];
}

export interface LiveInspectResult {
  url: string;
  finalUrl: string;
  title: string;
  description: string;
  favicon: string;
  ogImage: string | null;
  themeColor: string | null;
  screenshotUrl: string;
  screenshotMobileUrl: string;
  palette: string[];
  fonts: string[];
  headings: Array<{ level: number; text: string }>;
  meta: Record<string, string>;
  linksCount: number;
  cssTokens: string;
  fetchedAt: string;
}
