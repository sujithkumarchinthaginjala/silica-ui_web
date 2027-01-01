import catalogPackage from '../data/catalog-package.json';

export const PACKAGE_INFO = {
  name: 'silica-ui',
  version: catalogPackage.version,
  registrationSize: catalogPackage.registrationSize,
  license: 'MIT',
  description:
    'Framework-agnostic Spatial Optical Glass Web Components for Vanilla JS, React 18 & 19, Vue 3, and Angular 17+',
  repositoryUrl: 'https://github.com/sujithkumarchinthaginjala/silica-ui',
  homepageUrl: 'https://github.com/sujithkumarchinthaginjala/silica-ui#readme',
  issuesUrl: 'https://github.com/sujithkumarchinthaginjala/silica-ui/issues',
  npmUrl: 'https://www.npmjs.com/package/silica-ui',
  nodeEngines: '>=20',
  runtimeDependency: null,
} as const;
