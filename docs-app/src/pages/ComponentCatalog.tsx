import { lazy, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import 'silica-ui/register';
import { ArrowRightIcon } from '../components/Icons';
import { DocumentationShell, OnThisPage } from '../components/DocumentationShell';
import { CATALOG, CATALOG_ALIASES, CATALOG_CATEGORIES, CATALOG_VERSION, catalogMatches, type CatalogComponent } from '../data/catalog';
import { componentApi } from '../data/catalogApi';
import { ExampleCard, FrameworkCode, PackageInstall, useClientReady } from '../components/DocumentationPreview';
import { CssBundleImports, ExampleCssClasses } from '../components/CssBundleReference';
import { usePageMeta } from '../utils/seo';

const NotFoundPage = lazy(() => import('./NotFoundPage'));


function Overview({ query }: { query: string }) {
  const [params, setParams] = useSearchParams();
  const interactive = useClientReady();
  const category = params.get('category') ?? 'All';
  const matching = CATALOG.filter(entry => catalogMatches(entry, query));
  const visible = matching.filter(entry => category === 'All' || entry.category === category);
  function selectCategory(next: string) {
    const updated = new URLSearchParams(params);
    if (next === 'All') updated.delete('category'); else updated.set('category', next);
    setParams(updated, { replace: true });
  }
  return (
    <main className="catalog-overview" id="catalog-main">
      <div className="catalog-page-intro">
        <h1>Components</h1>
        <p>{CATALOG.length} component families in v{CATALOG_VERSION}. Browse live examples, framework code and API references. Compose them with the new CSS layout and utility bundles.</p>
      </div>
      <div className="catalog-filter-row" role="group" aria-label="Filter by category">
        {['All', ...CATALOG_CATEGORIES].map(item => (
          <button type="button" key={item} disabled={!interactive} aria-pressed={category === item} onClick={() => selectCategory(item)}>{item}</button>
        ))}
      </div>
      {visible.length === 0 && <div className="catalog-empty"><h2>No matching components</h2><p>Try another search or category.</p><button onClick={() => setParams({})}>Clear filters</button></div>}
      {CATALOG_CATEGORIES.map(group => {
        const entries = visible.filter(entry => entry.category === group);
        if (!entries.length) return null;
        return (
          <section key={group} className="catalog-group">
            <h2>{group}</h2>
            <ul className="catalog-index-list">
              {entries.map(entry => (
                <li key={entry.id}>
                  <Link to={`/components/${entry.id}`} className="catalog-index-link">
                    <span className="catalog-index-name">{entry.name}<code>&lt;{entry.tag}&gt;</code></span>
                    <span className="catalog-index-description">{entry.summary}</span>
                    <ArrowRightIcon />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}

function Installation({ component }: { component: CatalogComponent }) {
  return (
    <section id="installation" className="catalog-detail-section">
      <h2>Installation</h2>
      <p>Install the library, then import the {component.name.toLowerCase()} family where it is used.</p>
      <PackageInstall />
      <CssBundleImports registration={component.id} />
      <p>See the <Link className="css-bundle-guide" to="/design-system#css-bundles">CSS bundle guide</Link> for individual stylesheets and layout classes. Use <code>silica-ui/register</code> to register all components.</p>
    </section>
  );
}

function ApiTable({ label, entries }: { label: string; entries: Array<{ name: string; type?: { text: string }; description?: string }> }) {
  if (!entries.length) return null;
  return (
    <div className="catalog-api-table">
      <h4>{label}</h4>
      <table><thead><tr><th>Name</th><th>Type / description</th></tr></thead>
        <tbody>{entries.map((entry, index) => <tr key={`${entry.name}-${index}`}>
          <td><code>{entry.name || '(default)'}</code></td><td>{entry.type?.text && <code>{entry.type.text}</code>}{entry.description && <div>{entry.description}</div>}{!entry.type?.text && !entry.description && ({ Attributes: 'HTML attribute', Properties: 'JavaScript property', Methods: 'Public method', Events: 'CustomEvent', Slots: 'Content slot', 'CSS parts': 'Shadow DOM part' } as Record<string, string>)[label]}</td>
        </tr>)}</tbody>
      </table>
    </div>
  );
}

function ApiReference({ component }: { component: CatalogComponent }) {
  return (
    <section id="api" className="catalog-detail-section">
      <h2>API reference</h2>
      <p>Custom elements, properties, events and styling hooks from the {CATALOG_VERSION} manifest and packaged TypeScript declarations.</p>
      {componentApi(component).map(declaration => (
        <div key={declaration.tagName} className="catalog-api-item">
          <div className="catalog-api-heading"><h3><code>&lt;{declaration.tagName}&gt;</code></h3><span>{declaration.name}</span></div>
          <ApiTable label="Attributes" entries={declaration.attributes} />
          <ApiTable label="Properties" entries={declaration.members.filter(member => member.kind === 'field')} />
          <ApiTable label="Methods" entries={declaration.members.filter(member => member.kind === 'method')} />
          <ApiTable label="Events" entries={declaration.events} />
          <ApiTable label="Slots" entries={declaration.slots} />
          <ApiTable label="CSS parts" entries={declaration.cssParts} />
        </div>
      ))}
    </section>
  );
}

function componentSections(component: CatalogComponent) {
  return [
    { label: 'Installation', id: 'installation' },
    { label: 'Usage', id: 'usage' },
    ...(component.examples.length > 1 ? [{ label: 'Examples', id: 'examples' }] : []),
    { label: 'API reference', id: 'api' },
  ];
}

function Detail({ component }: { component: CatalogComponent }) {
  const index = CATALOG.indexOf(component);
  const previous = CATALOG[index - 1];
  const next = CATALOG[index + 1];
  const neighboringLink = (item: CatalogComponent | undefined, direction: 'Previous' | 'Next'): ReactNode =>
    item ? <Link to={`/components/${item.id}`}><span>{direction}</span><strong>{item.name}</strong></Link> : <span />;
  return (
    <div className="catalog-detail-shell">
      <main className="catalog-detail" id="catalog-main">
        <div className="catalog-breadcrumb"><Link to="/components">Components</Link><span>/</span><span>{component.name}</span></div>
        <div className="catalog-page-intro">
          <h1>{component.name}</h1>
          <p>{component.summary}</p>
          <code className="catalog-tag">&lt;{component.tag}&gt;</code>
          {component.id === 'theme-switch' && (
            <p>Use the arrow keys to move between choices. <code>sil-theme-preference-change</code> reports the selected preference, including System. <code>sil-theme-change</code> reports the resolved palette. See <Link className="docs-inline-link" to="/design-system#themes">global theme setup</Link>.</p>
          )}
        </div>
        <ExampleCard example={component.examples[0]} wide={component.wide} />
        <ExampleCssClasses markup={component.examples[0].markup} />
        <Installation component={component} />
        <section id="usage" className="catalog-detail-section">
          <h2>Usage</h2>
          <p>Choose your framework. The HTML and JavaScript option uses native custom elements with per-component registration; React and Vue use the library adapters.</p>
          <FrameworkCode markup={component.examples[0].markup} />
        </section>
        {component.examples.length > 1 && <section id="examples" className="catalog-detail-section">
          <h2>Examples</h2>
          {component.examples.slice(1).map(example => <div className="catalog-example-section" key={example.title}><h3>{example.title}</h3>{example.description && <p>{example.description}</p>}<ExampleCard example={example} wide={component.wide} /><ExampleCssClasses markup={example.markup} /></div>)}
        </section>}
        <ApiReference component={component} />
        <div className="catalog-pagination">{neighboringLink(previous, 'Previous')}{neighboringLink(next, 'Next')}</div>
      </main>
      <OnThisPage />
    </div>
  );
}

export default function ComponentCatalog() {
  const { '*': routeSlug = '' } = useParams();
  const slug = routeSlug.replace(/\/+$/, '');
  const { hash, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const canonical = CATALOG_ALIASES[slug] ?? slug;
  const component = CATALOG.find(entry => entry.id === canonical);
  usePageMeta(component?.name ?? (slug ? 'Page not found' : 'Components'), component?.summary ?? (slug ? 'The requested Silica UI documentation page does not exist.' : 'Explore Silica UI ' + CATALOG_VERSION + ' web components, live examples and framework integration.'));
  const examplesHash = component && component.examples.length > 1 ? '#examples' : '#usage';
  const oldHashes: Record<string, string> = { '#overview': '', '#basic-usage': '#usage', '#states': examplesHash, '#variants': examplesHash, '#playground': examplesHash, '#props': '#api', '#events': '#api' };
  const canonicalHash = oldHashes[hash] ?? hash;
  if (slug === 'login') return <Navigate to='/components' replace />;
  if (component && (canonical !== slug || canonicalHash !== hash)) {
    return <Navigate to={{ pathname: `/components/${canonical}`, search, hash: canonicalHash }} replace />;
  }
  if (slug && !component) return <NotFoundPage />;

  function setQuery(value: string) {
    const updated = new URLSearchParams(params);
    if (value) updated.set('q', value); else updated.delete('q');
    setParams(updated, { replace: true });
  }
  return (
    <DocumentationShell area="components" query={query} setQuery={setQuery} sections={component ? componentSections(component) : undefined}>


      {component ? <Detail key={component.id} component={component} /> : <Overview query={query} />}
    </DocumentationShell>
  );
}


