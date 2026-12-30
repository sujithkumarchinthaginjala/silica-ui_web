import catalogRoutes from '../src/data/catalog-routes.json' with { type: 'json' };

const pages = new Set(catalogRoutes.pages);
const componentSlugs = new Set(catalogRoutes.componentSlugs);

function canonicalPage(pathname) {
  try {
    const path = pathname.split('/').map(segment => decodeURIComponent(segment).replaceAll('/', '%2F')).join('/').replace(/\/+$/, '') || '/';
    if (pages.has(path.toLowerCase())) return path.toLowerCase();
    const component = /^\/components\/(.*)$/i.exec(path);
    if (!component) return null;
    const slug = component[1].replaceAll('%2F', '/').replace(/\/+$/, '');
    if (!componentSlugs.has(slug)) return null;
    if (!slug || slug === 'login') return '/components';
    return '/components/' + (catalogRoutes.componentAliases[slug] ?? slug);
  } catch {
    return null;
  }
}

export async function onRequest(context) {
  const url = new URL(context.request.url);

  if (url.hostname.endsWith('.pages.dev')) {
    url.hostname = 'silica-ui.space';
    return Response.redirect(url.toString(), 301);
  }

  const canonical = canonicalPage(url.pathname);
  if (canonical && canonical !== url.pathname && ['GET', 'HEAD'].includes(context.request.method)) {
    url.pathname = canonical;
    return Response.redirect(url.toString(), 301);
  }
  const response = await context.next();
  if (response.status === 200 && response.headers.get('content-type')?.includes('text/html') && !canonical) {
    return new Response(response.body, { status: 404, headers: response.headers });
  }
  return response;
}
