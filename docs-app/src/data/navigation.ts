import { CATALOG } from './catalog';
import guides from './guides.json';
import { START_SECTIONS, DESIGN_SECTIONS, EXAMPLE_SECTIONS, type DocSection } from './documentation';

interface SearchEntry {
  title: string;
  to: string;
  group: string;
  tag?: string;
  keywords: string;
}

function sections(path: string, group: string, items: DocSection[], keywords: Record<string, string> = {}): SearchEntry[] {
  return items.map(item => ({
    title: item.label, to: path + '#' + item.id, group, keywords: keywords[item.id] ?? '',
  }));
}

export const SEARCH_INDEX: SearchEntry[] = [
  { title: 'Home', to: '/', group: 'Overview', keywords: 'silica ui overview home gallery' },
  { title: 'Getting started', to: '/getting-started', group: 'Documentation', keywords: 'install npm setup react vue angular vanilla theming' },
  { title: 'Components', to: '/components', group: 'Documentation', keywords: 'catalog browse directory' },
  { title: 'Design system', to: '/design-system', group: 'Documentation', keywords: 'themes tokens colors typography spacing radii' },
  { title: 'Examples', to: '/examples', group: 'Documentation', keywords: 'workflows dashboard forms chat' },
  { title: 'Developer guides', to: '/guides', group: 'Guides', keywords: 'tutorials web components setup styling events forms' },
  ...guides.map(guide => ({ title: guide.title, to: '/guides/' + guide.slug, group: 'Guides', keywords: guide.description })),
  ...sections('/getting-started', 'Getting started', START_SECTIONS, {
    installation: 'npm pnpm yarn bun install package exports',
    usage: 'registration React Vue Angular HTML TypeScript',
    theming: 'setupTheme getThemeController getThemeInitScript SILICA_THEME_PREFERENCES storageKey system dark light atelier nocturne',
    'events-and-helpers': 'event detail Toast Snackbar registerIcons',
  }),
  ...sections('/design-system', 'Design system', DESIGN_SECTIONS, {
    'css-bundles': 'all.css tokens.css styles.css layout.css utilities.css cascade layers',
    'layout-utilities': 'flex stack row split grid gap card',
    'css-class-reference': 'sil-grid sil-stack sil-row sil-card-matte classes',
    colors: 'chalk graphite atelier nocturne colors palette',
    sizing: 'control height sm md lg',
  }),
  ...CATALOG.map(component => ({
    title: component.name,
    to: '/components/' + component.id,
    group: 'Components · ' + component.category,
    tag: '<' + component.tag + '>',
    keywords: component.tag + ' ' + component.summary + ' ' + component.category,
  })),
  ...sections('/examples', 'Examples', EXAMPLE_SECTIONS, {
    'dashboard-table': 'table sorting filter analytics chart',
    'settings-page': 'preferences toggles radio checkbox',
    'profile-onboarding': 'account form stepper signup',
    'form-validation': 'required validation input submit',
    'modal-notifications': 'dialog toast snackbar drawer',
    'support-workspace': 'chat prompt message reasoning tool-call assistant',
  }),
];
