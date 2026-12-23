import catalogPackage from './catalog-package.json';

export const CSS_BUNDLES = [
  { id: 'all', file: 'all.css', description: 'All tokens, base styles, layout primitives and utilities in one import.', bytes: catalogPackage.sizes.all },
  { id: 'tokens', file: 'tokens.css', description: 'Shared CSS variables and all four theme palettes, without base styles.', bytes: catalogPackage.sizes.tokens },
  { id: 'styles', file: 'styles.css', description: 'Tokens plus minimal box sizing, root background, text and font defaults.', bytes: catalogPackage.sizes.styles },
  { id: 'layout', file: 'layout.css', description: 'Containers, stacks, rows, responsive grids, spacing and positioning.', bytes: catalogPackage.sizes.layout },
  { id: 'utilities', file: 'utilities.css', description: 'Theme-aware surfaces, typography, borders, radii, motion and accessibility helpers.', bytes: catalogPackage.sizes.utilities },
] as const;

export const CSS_CLASS_GROUPS = catalogPackage.classGroups;

export const rawValue = (name: string) => (catalogPackage.rawTokens as Record<string, string>)[name] ?? '';

const utilityClasses = new Set(CSS_CLASS_GROUPS.flatMap(group => group.classes));

export function usedCssClasses(markup: string) {
  return [...new Set([...markup.matchAll(/\bclass="([^"]*)"/g)].flatMap(match => match[1].split(/\s+/)))].filter(name => utilityClasses.has(name));
}
