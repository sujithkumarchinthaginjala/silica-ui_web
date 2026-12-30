import { mkdir, mkdtemp, readFile, realpath, rm, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const outDir = resolve('dist');
const manifestPath = join(outDir, '.vite', 'manifest.json');
const headSlot = /<!--page-meta:start-->[\s\S]*?<!--page-meta:end-->/;
const contentSlot = /<!--route-content:start-->[\s\S]*?<!--route-content:end-->/;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function renderHead(meta, includeCanonical) {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const canonical = escapeHtml(meta.canonical);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    ...(includeCanonical ? [
      `<link rel="canonical" href="${canonical}" />`,
      `<meta property="og:url" content="${canonical}" />`,
      `<meta name="robots" content="${meta.robots}" />`,
    ] : []),
  ].join('\n    ');
}

function routeStyles(manifest, moduleId, template) {
  const visited = new Set();
  const styles = new Set();
  function collect(id) {
    if (visited.has(id)) return;
    visited.add(id);
    const chunk = manifest[id];
    if (!chunk) throw new Error('Missing client build manifest entry for ' + id);
    for (const imported of chunk.imports ?? []) collect(imported);
    for (const file of chunk.css ?? []) styles.add(file);
  }
  collect(moduleId);
  return [...styles].filter(file => !template.includes(`href="/${file}"`))
    .map(file => `<link rel="stylesheet" crossorigin href="/${escapeHtml(file)}" />`).join('\n    ');
}

await build({ build: { manifest: true } });
const indexPath = join(outDir, 'index.html');
const template = await readFile(indexPath, 'utf8');
if (!headSlot.test(template) || !contentSlot.test(template) || !template.includes('<div id="root">')) {
  throw new Error('Missing pre-render template slots');
}
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

const cacheDir = resolve('.vite');
await mkdir(cacheDir, { recursive: true });
const serverOut = await mkdtemp(join(cacheDir, 'prerender-'));
try {
  await build({
    configFile: false,
    plugins: [react()],
    ssr: { noExternal: ['silica-ui', 'gsap', 'lenis'] },
    build: {
      ssr: 'src/entry-prerender.tsx',
      outDir: serverOut,
      copyPublicDir: false,
      rollupOptions: { output: { entryFileNames: 'entry.mjs', chunkFileNames: '[name]-[hash].mjs' } },
    },
  });
  const { renderPage, getPageMeta, PRERENDER_ROUTES } = await import(pathToFileURL(join(serverOut, 'entry.mjs')).href);
  for (const { pathname, moduleId } of PRERENDER_ROUTES) {
    const content = await renderPage(pathname);
    const styles = routeStyles(manifest, moduleId, template);
    const html = template
      .replace(headSlot, () => renderHead(getPageMeta(pathname), true))
      .replace('</head>', () => '  ' + styles + '\n  </head>')
      .replace('<div id="root">', `<div id="root" data-prerendered="${escapeHtml(pathname)}">`)
      .replace(contentSlot, () => content);
    const output = pathname === '/' ? indexPath : join(outDir, pathname.slice(1) + '.html');
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, html);
    console.log('Pre-rendered ' + pathname);
  }

  // A dedicated fallback keeps the homepage out of missing-URL responses on Pages.
  const missing = getPageMeta('/404', 'Page not found', 'The requested Silica UI page does not exist.');
  const renderPageContent = await renderPage('/404');
  const errorPage = template
    .replace(headSlot, () => renderHead(missing, false) + '\n    <meta name="robots" content="noindex, follow" />')
    .replace('</head>', () => '  ' + routeStyles(manifest, 'src/pages/NotFoundPage.tsx', template) + '\n  </head>')
    .replace(contentSlot, () => renderPageContent);
  await writeFile(join(outDir, '404.html'), errorPage);
  await unlink(manifestPath);
} finally {
  const target = await realpath(serverOut);
  if (dirname(target) === await realpath(cacheDir)) await rm(target, { recursive: true, force: true });
}
