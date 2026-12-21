import { CATALOG } from './catalog';

export type ComponentCategory =
  | 'Actions'
  | 'Form Controls'
  | 'Layout'
  | 'Data Display'
  | 'Navigation'
  | 'Overlays'
  | 'Feedback';

export interface ComponentNavEntry {
  id: string;
  name: string;
  tag: string;
  category: ComponentCategory;
  summary: string;
  keywords: string;
}

export const COMPONENT_CATEGORIES_ORDER: ComponentCategory[] = [
  'Actions',
  'Form Controls',
  'Layout',
  'Data Display',
  'Navigation',
  'Overlays',
  'Feedback',
];

export const COMPONENT_NAV_LIST: ComponentNavEntry[] = [
  {
    id: 'button',
    name: 'Button',
    tag: 'sil-button',
    category: 'Actions',
    summary: 'Matte action control with asymmetric corners, loading spinner, and 36/44/52 px heights.',
    keywords: 'primary secondary ghost danger accent loading disabled click submit',
  },
  {
    id: 'input',
    name: 'Input',
    tag: 'sil-input',
    category: 'Form Controls',
    summary: 'Form-associated field with 10 types, trailing state bar, password strength meter, and raised dial/date/time popovers.',
    keywords: 'text email password search number tel url date time textarea validation dial-code calendar',
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    tag: 'sil-checkbox',
    category: 'Form Controls',
    summary: 'Form-associated checkbox with crystalline check, indeterminate state, badge, and card variant.',
    keywords: 'checked indeterminate required badge description card form validation',
  },
  {
    id: 'radio',
    name: 'Radio',
    tag: 'sil-radio',
    category: 'Form Controls',
    summary: 'Form-associated radiogroup with roving tabindex, card options, and collapsible nested checkboxes.',
    keywords: 'sil-radio-group orientation cards collapsible nested selection',
  },
  {
    id: 'toggle',
    name: 'Switch',
    tag: 'sil-switch',
    category: 'Form Controls',
    summary: 'Form-associated optical switch with capsule and rail shapes, drag-to-toggle, and droplet stretch.',
    keywords: 'switch capsule rail label-position drag checked required',
  },
  {
    id: 'dropdown',
    name: 'Select',
    tag: 'sil-select',
    category: 'Form Controls',
    summary: 'Select menu with raised contour overlay, sequential stack reveal, liquid fill, and keyboard navigation.',
    keywords: 'select menu popover option data-meta fill-direction stamp accent',
  },
  {
    id: 'card',
    name: 'Card',
    tag: 'sil-card',
    category: 'Layout',
    summary: 'Matte structural container with index notch, media/header/footer slots, selectable state, and container-responsive layout.',
    keywords: 'glass elevated recessed accent tone horizontal interactive selectable loading',
  },
  {
    id: 'accordion',
    name: 'Accordion',
    tag: 'sil-accordion',
    category: 'Data Display',
    summary: 'Split-deck and flush disclosure stack with hover glide, morph reticle, and WAI-ARIA navigation.',
    keywords: 'sil-accordion-item separated flush multiple open meta disclosure',
  },
  {
    id: 'carousel',
    name: 'Carousel',
    tag: 'sil-carousel',
    category: 'Data Display',
    summary: 'Swipeable slide deck with loop mode, autoplay progress filament, and keyboard scrub controls.',
    keywords: 'sil-carousel-slide autoplay loop swipe index slider',
  },
  {
    id: 'tabs',
    name: 'Tabs',
    tag: 'sil-tabs',
    category: 'Navigation',
    summary: 'Horizontal and vertical tab bar with gliding selection lens, bottom index bar, and segmented mode.',
    keywords: 'sil-tab-panel orientation horizontal vertical segmented roving tabindex',
  },
  {
    id: 'stepper',
    name: 'Stepper',
    tag: 'sil-stepper',
    category: 'Navigation',
    summary: 'Multi-step workflow deck with linear enforcement, split/inline layouts, and error/completed states.',
    keywords: 'sil-step sil-step-panel wizard linear vertical split inline progress',
  },
  {
    id: 'modal',
    name: 'Dialog',
    tag: 'sil-dialog',
    category: 'Overlays',
    summary: 'Top-layer native dialog with 1:1 trigger-to-modal morph, multi-view height morphing, and pull-to-rewind.',
    keywords: 'sil-dialog-view dialog sheet center persistent tone contour',
  },
  {
    id: 'snackbar',
    name: 'Snackbar',
    tag: 'sil-snackbar',
    category: 'Feedback',
    summary: 'Split-chassis status bar with 1.5px decay filament, shutter replace, and programmatic Snackbar facade.',
    keywords: 'notification banner bottom-center bottom-left inline duration',
  },
  {
    id: 'toast',
    name: 'Toast',
    tag: 'sil-toast',
    category: 'Feedback',
    summary: 'Kinetic toast blade with stack deck fan-out, swipe dismissal, and Toast.promise() async morphing.',
    keywords: 'sil-toast-stack promise async morph deck expanded notification',
  },
];

export interface SearchEntry {
  title: string;
  to: string;
  group: string;
  tag?: string;
  keywords: string;
}

export const SEARCH_INDEX: SearchEntry[] = [
  {
    title: 'Home',
    to: '/',
    group: 'Overview',
    keywords: 'silica ui overview home matte contour',
  },
  {
    title: 'Getting Started',
    to: '/getting-started',
    group: 'Getting Started',
    keywords: 'install npm setup react vue angular vanilla theming customization',
  },
  {
    title: 'Installation & Package Exports',
    to: '/getting-started#installation',
    group: 'Getting Started',
    keywords: 'npm install silica-ui package exports styles.css tokens.css react vue angular',
  },
  {
    title: 'Theme Configuration',
    to: '/getting-started#theming',
    group: 'Getting Started',
    keywords: 'data-theme light dark chalk graphite localStorage',
  },
  {
    title: 'Design System',
    to: '/design-system',
    group: 'Foundations',
    keywords: 'colors typography spacing radius elevation tokens sizing motion',
  },
  {
    title: 'Colors & Chalk / Graphite Palettes',
    to: '/design-system#colors',
    group: 'Foundations',
    keywords: 'chalk graphite palette hex accent canvas surface raised contour',
  },
  {
    title: 'Asymmetric Border Radius & Elevation',
    to: '/design-system#elevation',
    group: 'Foundations',
    keywords: 'radius-sm radius-card raised contour membrane solid-edges',
  },
  {
    title: '36 / 44 / 52 px Control Sizing',
    to: '/design-system#sizing',
    group: 'Foundations',
    keywords: 'sm 36 md 44 lg 52 controlSizes height',
  },
  {
    title: 'Components Directory',
    to: '/components',
    group: 'Components',
    keywords: 'all components browse filter directory',
  },
  ...CATALOG.map((c) => ({
    title: c.name,
    to: `/components/${c.id}`,
    group: `Components · ${c.category}`,
    tag: `<${c.tag}>`,
    keywords: `${c.tag} ${c.summary} ${c.category}`,
  })),
  {
    title: 'Real-World Examples',
    to: '/examples',
    group: 'Examples',
    keywords: 'settings profile dashboard table dialog toast form validation',
  },
  {
    title: 'Settings & Preferences',
    to: '/examples#settings-page',
    group: 'Examples',
    keywords: 'settings toggles radio cards nested checkboxes modal confirm',
  },
  {
    title: 'Dashboard & Data Table Filtering',
    to: '/examples#dashboard-table',
    group: 'Examples',
    keywords: 'table filter search checkbox indeterminate selection sheet modal',
  },
  {
    title: 'AI & Support Workspace',
    to: '/examples#support-workspace',
    group: 'Examples',
    keywords: 'chat support prompt composer reasoning tool call menu assistant',
  },
];

export const SIDEBAR_STATIC_GROUPS = [
  {
    id: 'getting-started',
    label: 'Getting Started',
    items: [
      { label: 'Introduction', to: '/getting-started' },
      { label: 'Installation', to: '/getting-started#installation' },
      { label: 'Framework Setup', to: '/getting-started#usage' },
      { label: 'Theme Configuration', to: '/getting-started#theming' },
      { label: 'Customization', to: '/getting-started#theming' },
    ],
  },
  {
    id: 'foundations',
    label: 'Design System',
    items: [
      { label: 'Overview', to: '/design-system' },
      { label: 'Colors & Themes', to: '/design-system#colors' },
      { label: 'Typography', to: '/design-system#typography' },
      { label: 'Spacing & Sizing', to: '/design-system#sizing' },
      { label: 'Border Radius', to: '/design-system#border-radius' },
      { label: 'Elevation & Contours', to: '/design-system#elevation' },
      { label: 'Motion & Transitions', to: '/design-system#motion' },
      { label: 'Token Reference', to: '/design-system#themes' },
    ],
  },
] as const;

export const EXAMPLES_NAV_ITEMS = [
  { label: 'All Examples', to: '/examples' },
  { label: 'Settings & Profile', to: '/examples#settings-page' },
  { label: 'Onboarding Stepper', to: '/examples#profile-onboarding' },
  { label: 'Dashboard & Table Filter', to: '/examples#dashboard-table' },
  { label: 'Dialog & Notifications', to: '/examples#modal-notifications' },
  { label: 'Form Validation', to: '/examples#form-validation' },
  { label: 'AI & Support Workspace', to: '/examples#support-workspace' },
] as const;
