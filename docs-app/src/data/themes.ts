export const SILICA_THEMES = [
  {
    id: 'dark',
    name: 'Graphite',
    palette: 'graphite',
    scheme: 'Dark',
    description: 'Cool charcoal surfaces, soft lavender accents, and pale text. Suited to focused workspaces and data-rich interfaces.',
  },
  {
    id: 'light',
    name: 'Chalk',
    palette: 'chalk',
    scheme: 'Light',
    description: 'Clean, cool paper surfaces with indigo accents and dark text. Suited to bright, readable everyday interfaces.',
  },
  {
    id: 'atelier',
    name: 'Atelier',
    palette: 'atelier',
    scheme: 'Warm light',
    description: 'Warm parchment surfaces with terracotta accents. Suited to editorial, creative, and human-centered products.',
  },
  {
    id: 'nocturne',
    name: 'Nocturne',
    palette: 'nocturne',
    scheme: 'Warm dark',
    description: 'Deep green-charcoal surfaces with muted teal accents. Suited to calm, low-light and analytical workspaces.',
  },
] as const;

export type SilicaTheme = (typeof SILICA_THEMES)[number];
export type SilicaThemeId = SilicaTheme['id'];

// Bind the semantic roles used by the application HTML to its selected package palette.
export function exampleThemeColors(id: SilicaThemeId) {
  const { palette } = SILICA_THEMES.find(theme => theme.id === id) ?? SILICA_THEMES[0];
  return Object.fromEntries(['canvas', 'surface', 'line', 'text', 'muted'].map(role => [
    `--sil-${role}`, `var(--sil-raw-${palette}-${role})`,
  ]));
}

