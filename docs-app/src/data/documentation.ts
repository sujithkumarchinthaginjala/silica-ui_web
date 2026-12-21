export type DocumentationArea = 'getting-started' | 'components' | 'design-system' | 'examples';

export interface DocSection { id: string; label: string }

export const START_SECTIONS: DocSection[] = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'theming', label: 'Theme & styling' },
];

export const DESIGN_SECTIONS: DocSection[] = [
  { id: 'live-tokens', label: 'Live tokens' },
  { id: 'theme-overview', label: 'Themes' },
  { id: 'colors', label: 'Colors & palettes' },
  { id: 'themes', label: 'Theme setup & tokens' },
  { id: 'typography', label: 'Typography' },
  { id: 'spacing', label: 'Spacing scale' },
  { id: 'border-radius', label: 'Border radius' },
  { id: 'elevation', label: 'Elevation & contours' },
  { id: 'sizing', label: 'Component sizing' },
  { id: 'motion', label: 'Motion & transitions' },
];

export const EXAMPLE_SECTIONS: DocSection[] = [
  { id: 'dashboard-table', label: 'Analytics dashboard' },
  { id: 'settings-page', label: 'SaaS workspace settings' },
  { id: 'profile-onboarding', label: 'Organization onboarding' },
  { id: 'form-validation', label: 'Project intake form' },
  { id: 'modal-notifications', label: 'Infrastructure management' },
  { id: 'support-workspace', label: 'AI & support workspace' },
];

export function isDocumentationArea(pathname: string) {
  const route = pathname.replace(/\/+$/, '');
  return route === '/components' || route.startsWith('/components/') ||
    route === '/getting-started' || route === '/design-system' || route === '/examples';
}

