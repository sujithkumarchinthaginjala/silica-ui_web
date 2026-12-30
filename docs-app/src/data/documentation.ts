import { matchRoutes } from 'react-router-dom';
import catalogRoutes from './catalog-routes.json';

export type DocumentationArea = 'getting-started' | 'components' | 'design-system' | 'examples' | 'guides';

export interface DocSection { id: string; label: string }

export const START_SECTIONS: DocSection[] = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'css-bundles', label: 'CSS bundles' },
  { id: 'theming', label: 'Theme & styling' },
  { id: 'events-and-helpers', label: 'Events and JavaScript helpers' },
];

export const DESIGN_SECTIONS: DocSection[] = [
  { id: 'theme-overview', label: 'Themes' },
  { id: 'colors', label: 'Colors & palettes' },
  { id: 'themes', label: 'Theme setup & tokens' },
  { id: 'css-bundles', label: 'CSS bundles' },
  { id: 'layout-utilities', label: 'Layout & utilities' },
  { id: 'css-class-reference', label: 'CSS class reference' },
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

const documentationRoutes = catalogRoutes.pages.filter(page => page !== '/').map(page => ({
  path: page === '/components' ? '/components/*' : page,
}));

export function isDocumentationArea(pathname: string) {
  const match = matchRoutes(documentationRoutes, pathname)?.[0];
  if (!match) return false;
  if (match.route.path !== '/components/*') return true;
  return catalogRoutes.componentSlugs.includes((match.params['*'] ?? '').replace(/\/+$/, ''));
}

