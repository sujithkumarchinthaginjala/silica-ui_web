import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CSS_BUNDLES, CSS_CLASS_GROUPS, usedCssClasses } from '../data/cssBundles';
import { CatalogCode, useClientReady } from './DocumentationPreview';
import { CheckIcon, CopyIcon, PlusIcon, SearchIcon } from './Icons';
import { copyToClipboard } from '../utils/clipboard';

export function CssBundleLinks() {
  return (
    <div className="css-bundle-links">
      {CSS_BUNDLES.map(bundle => <Link key={bundle.id} to={`/design-system#css-${bundle.id}`}><code>{bundle.file}</code></Link>)}
    </div>
  );
}

export function CssBundleImports({ registration }: { registration?: string }) {
  const interactive = useClientReady();
  const [mode, setMode] = useState<'full' | 'modular' | 'tokens'>('full');
  const imports = mode === 'full' ? "import 'silica-ui/all.css';" : mode === 'modular'
    ? "import 'silica-ui/styles.css';\nimport 'silica-ui/layout.css';\nimport 'silica-ui/utilities.css';"
    : "import 'silica-ui/tokens.css';";
  return <div className="css-bundle-imports">
    <div className="catalog-framework-tabs" role="group" aria-label="CSS import strategy">
      {([['full', 'Full bundle'], ['modular', 'Modular bundles'], ['tokens', 'Tokens only']] as const).map(([id, label]) => <button key={id} type="button" disabled={!interactive} aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>)}
    </div>
    <CatalogCode language="ts" filename="main.js" code={`${imports}${registration ? `\nimport 'silica-ui/register/${registration}';` : ''}`} />
    <p>{mode === 'full' ? 'Recommended for the examples on this site.' : mode === 'modular' ? 'Use styles.css for tokens and base defaults, then add layout and utilities as needed.' : 'Use tokens.css for component-only projects and custom application styles. Layout and utility classes require their respective bundles.'}</p>
  </div>;
}

export function CssBundleInventory() {
  return <div className="css-bundle-inventory">
    {CSS_BUNDLES.map(bundle => <article className="css-bundle-entry" id={`css-${bundle.id}`} key={bundle.id}>
      <div><h3><code>{bundle.file}</code></h3><span>{(bundle.bytes / 1024).toFixed(1)} KiB</span></div>
      <p>{bundle.description}</p>
      <CatalogCode language="ts" filename="Import" code={`import 'silica-ui/${bundle.file}';`} />
    </article>)}
  </div>;
}

const CLASS_BUNDLES = ['layout.css', 'utilities.css'] as const;
const classCount = (groups: typeof CSS_CLASS_GROUPS) => new Set(groups.flatMap(group => group.classes)).size;

function groupName(label: string) {
  const name = label.replace(/\s*\([^)]*\)/g, '')
    .replace('Silica Opposite-Diagonal Radii', 'Corner radii')
    .replace('Silica Typography Presets', 'Typography presets')
    .replace('Display, Sizing & Responsive Visibility', 'Display, sizing & visibility')
    .replace('Interactive States, Focus, Motion & Opacity', 'Interaction & motion');
  return name[0].toUpperCase() + name.slice(1).toLowerCase();
}

export function CssClassReference() {
  const [query, setQuery] = useState('');
  const interactive = useClientReady();
  const [filter, setFilter] = useState<'all' | typeof CLASS_BUNDLES[number]>('all');
  const [copied, setCopied] = useState<string | null>(null);
  const term = query.trim().toLowerCase().replace(/^\./, '');
  const groups = CSS_CLASS_GROUPS.filter(group => filter === 'all' || group.bundle === filter).map(group => ({ ...group, classes: group.classes.filter(name => name.includes(term) || group.label.toLowerCase().includes(term) || groupName(group.label).toLowerCase().includes(term) || group.bundle.includes(term)) })).filter(group => group.classes.length);
  const bundles = CLASS_BUNDLES.map(bundle => ({ bundle, groups: groups.filter(group => group.bundle === bundle) })).filter(bundle => bundle.groups.length);

  async function copyClass(name: string) {
    if (await copyToClipboard(name, `Copied ${name}`)) setCopied(name);
  }

  return <div className="css-class-reference" id="css-class-reference">
    <h3>CSS class reference</h3>
    <p>Browse {classCount(CSS_CLASS_GROUPS)} packaged classes. Select a class to copy its name.</p>
    <div className="css-directory-toolbar">
      <div className="css-directory-filters" role="group" aria-label="Filter CSS bundles">
        {(['all', ...CLASS_BUNDLES] as const).map(bundle => <button key={bundle} type="button" disabled={!interactive} aria-pressed={filter === bundle} onClick={() => setFilter(bundle)}>{bundle === 'all' ? 'All' : bundle}<span>{classCount(CSS_CLASS_GROUPS.filter(group => bundle === 'all' || group.bundle === bundle))}</span></button>)}
      </div>
      <label className="css-directory-search">
        <SearchIcon />
        <input type="search" disabled={!interactive} aria-label="Search CSS classes" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search classes…" />
      </label>
    </div>
    <div className="css-directory" data-single={bundles.length === 1 || undefined}>
      {bundles.map(({ bundle, groups: bundleGroups }) => <section key={bundle} className="css-directory-bundle" aria-label={`${bundle} classes`}>
        <div className="css-directory-heading"><code>{bundle}</code><span aria-live="polite">{classCount(bundleGroups)} {classCount(bundleGroups) === 1 ? 'class' : 'classes'}</span></div>
        {bundleGroups.map(group => <details key={group.label} open={term ? true : undefined}>
          <summary><strong>{groupName(group.label)}</strong><span>{group.classes.length}</span><PlusIcon /></summary>
          <div className="css-class-list">{group.classes.map(name => <button type="button" disabled={!interactive} key={name} aria-label={`Copy ${name}`} title={`Copy ${name}`} onClick={() => void copyClass(name)}><code>.{name}</code>{copied === name ? <CheckIcon /> : <CopyIcon />}</button>)}</div>
        </details>)}
      </section>)}
      {!groups.length && <div className="css-directory-empty">No matching CSS classes. <button type="button" onClick={() => { setQuery(''); setFilter('all'); }}>Clear filters</button></div>}
    </div>
  </div>;
}

export function ExampleCssClasses({ markup }: { markup: string }) {
  const classes = usedCssClasses(markup);
  if (!classes.length) return null;
  return <div className="example-css-classes">
    <Link to="/design-system#css-class-reference">CSS classes used</Link>
    {classes.map(name => <code key={name}>.{name}</code>)}
  </div>;
}
