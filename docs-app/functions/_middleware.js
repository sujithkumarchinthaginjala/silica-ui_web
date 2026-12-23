import catalogRoutes from '../src/data/catalog-routes.json' with { type: 'json' };

const pages = new Set(catalogRoutes.pages);
const componentSlugs = new Set(catalogRoutes.componentSlugs);

function isKnownPage(pathname) {
  try {
    const path = pathname.split('/').map(segment => decodeURIComponent(segment).replaceAll('/', '%2F')).join('/').replace(/\/+$/, '') || '/';
    if (pages.has(path.toLowerCase())) return true;
    const component = /^\/components\/(.*)$/i.exec(path);
    return component !== null && componentSlugs.has(component[1].replaceAll('%2F', '/').replace(/\/+$/, ''));
  } catch {
    return false;
  }
}

export async function onRequest(context) {
  const url = new URL(context.request.url);

  if (url.hostname.endsWith('.pages.dev')) {
    url.hostname = 'silica-ui.space';
    return Response.redirect(url.toString(), 301);
  }

  const response = await context.next();
  if (response.status === 200 && response.headers.get('content-type')?.includes('text/html') && !isKnownPage(url.pathname)) {
    return new Response(response.body, { status: 404, headers: response.headers });
  }
  return response;
}
