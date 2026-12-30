import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { CATALOG } from './data/catalog';
import guides from './data/guides.json';

export { getPageMeta } from './utils/seo';

export const PRERENDER_ROUTES = [
  { pathname: '/', moduleId: 'src/pages/HomePage.tsx' },
  { pathname: '/getting-started', moduleId: 'src/pages/GettingStartedPage.tsx' },
  { pathname: '/components', moduleId: 'src/pages/ComponentCatalog.tsx' },
  { pathname: '/design-system', moduleId: 'src/pages/DesignSystemPage.tsx' },
  { pathname: '/examples', moduleId: 'src/pages/ExamplesPage.tsx' },
  { pathname: '/guides', moduleId: 'src/pages/GuidePage.tsx' },
  ...guides.map(guide => ({ pathname: '/guides/' + guide.slug, moduleId: 'src/pages/GuidePage.tsx' })),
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
