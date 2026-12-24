import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { CATALOG } from './data/catalog';

export { getPageMeta } from './utils/seo';

export const PRERENDER_ROUTES = [
  { pathname: '/getting-started', moduleId: 'src/pages/GettingStartedPage.tsx' },
  { pathname: '/components', moduleId: 'src/pages/ComponentCatalog.tsx' },
  { pathname: '/design-system', moduleId: 'src/pages/DesignSystemPage.tsx' },
  { pathname: '/examples', moduleId: 'src/pages/ExamplesPage.tsx' },
  ...CATALOG.map(component => ({
    pathname: `/components/${component.id}`,
    moduleId: 'src/pages/ComponentCatalog.tsx',
  })),
];

export async function renderPage(pathname: string) {
  const { prelude } = await prerender(
    <StaticRouter location={pathname}><App /></StaticRouter>,
    { onError(error) { throw error; } },
  );
  return new Response(prelude).text();
}
