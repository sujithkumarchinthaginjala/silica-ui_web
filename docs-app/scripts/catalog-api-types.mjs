import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const typeFile = new URL('./types/core.d.ts', import.meta.resolve('silica-ui'));
const source = ts.createSourceFile('core.d.ts', readFileSync(typeFile, 'utf8'), ts.ScriptTarget.Latest, true);
const classes = {};

for (const declaration of source.statements) {
  if (!ts.isClassDeclaration(declaration) || !declaration.name?.text.startsWith('Sil')) continue;
  const members = {};
  for (const member of declaration.members) {
    if (!member.name || !member.type || !ts.isIdentifier(member.name)) continue;
    if (ts.isMethodDeclaration(member)) {
      const parameters = member.parameters.map(parameter => parameter.getText(source)).join(', ');
      members[member.name.text] = { kind: 'method', type: { text: `(${parameters}) => ${member.type.getText(source)}` } };
    } else if (ts.isPropertyDeclaration(member) || ts.isGetAccessorDeclaration(member)) {
      members[member.name.text] = { kind: 'field', type: { text: member.type.getText(source) } };
    }
  }
  classes[declaration.name.text] = members;
}

writeFileSync(new URL('../src/data/catalog-api-types.json', import.meta.url), JSON.stringify(classes, null, 2) + '\n');

const interfaces = new Map(source.statements.filter(ts.isInterfaceDeclaration).map(node => [node.name.text, node]));
const events = {};
for (const member of interfaces.get('SilicaElementEventMap')?.members ?? []) {
  if (!ts.isPropertySignature(member) || !member.type || !ts.isStringLiteral(member.name)) continue;
  const detail = ts.isTypeReferenceNode(member.type) ? member.type.typeArguments?.[0] : undefined;
  const shape = detail && interfaces.get(detail.getText(source));
  events[member.name.text] = {
    type: { text: member.type.getText(source) },
    ...(shape ? { description: `detail: { ${shape.members.map(field => field.getText(source).replace(/[;,]$/, '')).join('; ')} }` } : {}),
  };
}
writeFileSync(new URL('../src/data/catalog-event-types.json', import.meta.url), JSON.stringify(events, null, 2) + '\n');

const adapterFile = new URL('./types/adapters/react.d.ts', import.meta.resolve('silica-ui'));
const adapter = ts.createSourceFile('react.d.ts', readFileSync(adapterFile, 'utf8'), ts.ScriptTarget.Latest, true);
const props = {};
for (const statement of adapter.statements) {
  if (!ts.isVariableStatement(statement)) continue;
  for (const declaration of statement.declarationList.declarations) {
    if (!ts.isIdentifier(declaration.name) || !declaration.type || !ts.isTypeReferenceNode(declaration.type)) continue;
    const shape = declaration.type.typeArguments?.[1];
    if (!shape || !ts.isTypeLiteralNode(shape)) continue;
    props[declaration.name.text] = Object.fromEntries(shape.members.filter(member =>
      ts.isPropertySignature(member) && member.type && ts.isIdentifier(member.name)
    ).map(member => [member.name.text, member.type.getText(adapter)]));
  }
}
writeFileSync(new URL('../src/data/catalog-react-props.json', import.meta.url), JSON.stringify(props, null, 2) + '\n');

// The same interactive helper is shown as typed code or plain JavaScript.
const actionSource = readFileSync(new URL('../src/data/previewActions.ts', import.meta.url), 'utf8');
const plainActions = ts.transpileModule(actionSource, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: false } }).outputText;
writeFileSync(new URL('../src/data/previewActions.js', import.meta.url), '// Generated from previewActions.ts by npm run catalog:types.\n' + plainActions);

const packageFile = new URL('../package.json', import.meta.resolve('silica-ui'));
const packageManifest = JSON.parse(readFileSync(packageFile, 'utf8'));
const bundleFiles = ['all', 'tokens', 'styles', 'layout', 'utilities'];
const bundleSources = Object.fromEntries(bundleFiles.map(name => [
  name, readFileSync(new URL('./' + name + '.css', import.meta.resolve('silica-ui')), 'utf8'),
]));
const sizes = Object.fromEntries(bundleFiles.map(name => [name, Buffer.byteLength(bundleSources[name], 'utf8')]));
const classNames = source => [...new Set([...source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(sil-[\w-]+)/g)].map(match => match[1]))];
const classGroups = ['layout', 'utilities'].flatMap(name =>
  bundleSources[name].split(/\/\*\s*-{4}\s*(.*?)\s*-{4}\s*\*\//g).flatMap((part, index, parts) => {
    if (index % 2 === 0) return [];
    const classes = classNames(parts[index + 1] ?? '');
    return classes.length ? [{ bundle: name + '.css', label: part, classes }] : [];
  }),
);
const bundleReport = readFileSync(new URL('./docs/bundle-sizes.md', packageFile), 'utf8');
const registration = bundleReport.match(/\| Whole library registration \| ([\d.]+ KiB) \| ([\d.]+ KiB) \|/);
if (!registration) throw new Error('Missing whole-library measurements in the Silica UI bundle report.');
const registrationSize = { minified: registration[1], gzip: registration[2] };

const rawTokens = Object.fromEntries([...bundleSources.tokens.matchAll(/^\s*(--sil-raw-[\w-]+):\s*([^;]+);/gm)].map(match => [match[1].slice('--sil-raw-'.length), match[2].trim()]));
writeFileSync(new URL('../src/data/catalog-package.json', import.meta.url), JSON.stringify({
  version: packageManifest.version, sizes, registrationSize, classGroups, rawTokens,
}, null, 2) + '\n');

// Generate the route sitemap from the same source used by the component catalog.
const catalog = ts.createSourceFile('catalog.ts', readFileSync(new URL('../src/data/catalog.ts', import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
const componentIds = [];
const componentAliases = {};
function findComponents(node) {
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'component' && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) componentIds.push(node.arguments[0].text);
  if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === 'CATALOG_ALIASES' && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
    for (const property of node.initializer.properties) {
      if (ts.isPropertyAssignment(property) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) && ts.isStringLiteral(property.initializer)) {
        componentAliases[property.name.text] = property.initializer.text;
      }
    }
  }
  ts.forEachChild(node, findComponents);
}
findComponents(catalog);
const guides = JSON.parse(readFileSync(new URL('../src/data/guides.json', import.meta.url), 'utf8'));
const pages = ['/', '/getting-started', '/components', '/design-system', '/examples', '/guides', ...guides.map(guide => '/guides/' + guide.slug)];
const paths = [...pages, ...componentIds.map(id => '/components/' + id)];
writeFileSync(new URL('../src/data/catalog-routes.json', import.meta.url), JSON.stringify({ pages, componentAliases, componentSlugs: ['', ...componentIds, ...Object.keys(componentAliases), 'login'] }) + '\n');
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + paths.map(path => '  <url><loc>https://silica-ui.space' + path + '</loc></url>').join('\n') + '\n</urlset>\n');
