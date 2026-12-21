import type { ReactNode } from 'react';
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import 'silica-ui/register';
import { ArrowRightIcon } from '../components/Icons';
import { DocumentationShell } from '../components/DocumentationShell';
import { CATALOG, CATALOG_ALIASES, CATALOG_CATEGORIES, CATALOG_VERSION, catalogMatches, type CatalogComponent } from '../data/catalog';
import { componentApi } from '../data/catalogApi';
import { CatalogCode, ExampleCard, FrameworkCode, PackageInstall } from '../components/DocumentationPreview';
import { usePageMeta } from '../utils/seo';


function Overview({ query }: { query: string }) {
  const [params, setParams] = useSearchParams();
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
        <p>{CATALOG.length} component families, including {CATALOG.filter(entry => entry.newInRelease).length} new in v{CATALOG_VERSION}. Browse live examples and API references. This release adds native form support, expanded AI composer tools, improved navigation and charts, lightweight native motion, and zero library runtime dependencies.</p>
      </div>
      <div className="catalog-filter-row" role="group" aria-label="Filter by category">
        {['All', ...CATALOG_CATEGORIES].map(item => (
          <button type="button" key={item} aria-pressed={category === item} onClick={() => selectCategory(item)}>{item}</button>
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
                    <span className="catalog-index-name">{entry.name}{entry.newInRelease && <small className="catalog-new-label">New</small>}<code>&lt;{entry.tag}&gt;</code></span>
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
      <CatalogCode code={`// Auto-register this component family\nimport 'silica-ui/register/${component.id}';\nimport 'silica-ui/tokens.css';\n\n// To register every component instead:\n// import 'silica-ui/register';`} language="ts" filename="main.js" />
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
          <td><code>{entry.name || '(default)'}</code></td><td>{entry.description || entry.type?.text || ({ Attributes: 'HTML attribute', Properties: 'JavaScript property', Methods: 'Public method', Events: 'CustomEvent', Slots: 'Content slot', 'CSS parts': 'Shadow DOM part' } as Record<string, string>)[label]}</td>
        </tr>)}</tbody>
      </table>
    </div>
  );
}

function ApiReference({ component }: { component: CatalogComponent }) {
  return (
    <section id="api" className="catalog-detail-section">
      <h2>API reference</h2>
      <p>Custom elements, properties, events and styling hooks from the 1.1.1 manifest and packaged TypeScript declarations.</p>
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

function Detail({ component }: { component: CatalogComponent }) {
  const index = CATALOG.indexOf(component);
  const previous = CATALOG[index - 1];
  const next = CATALOG[index + 1];
  const sections = [
    { label: 'Installation', id: 'installation' },
    { label: 'Usage', id: 'usage' },
    ...(component.examples.length > 1 ? [{ label: 'Examples', id: 'examples' }] : []),
    { label: 'API reference', id: 'api' },
  ];
  const neighboringLink = (item: CatalogComponent | undefined, direction: 'Previous' | 'Next'): ReactNode =>
    item ? <Link to={`/components/${item.id}`}><span>{direction}</span><strong>{item.name}</strong></Link> : <span />;
  return (
    <div className="catalog-detail-shell">
      <main className="catalog-detail" id="catalog-main">
        <div className="catalog-breadcrumb"><Link to="/components">Components</Link><span>/</span><span>{component.name}</span></div>
        <div className="catalog-page-intro">
          <h1>{component.name}</h1>
          {component.newInRelease && <span className="catalog-new-label">New in v{CATALOG_VERSION}</span>}
          <p>{component.summary}</p>
          <code className="catalog-tag">&lt;{component.tag}&gt;</code>
        </div>
        <ExampleCard example={component.examples[0]} wide={component.wide} />
        <Installation component={component} />
        <section id="usage" className="catalog-detail-section">
          <h2>Usage</h2>
          <p>Choose your framework. The HTML and JavaScript option uses native custom elements with per-component registration; React and Vue use the library adapters.</p>
          <FrameworkCode markup={component.examples[0].markup} />
        </section>
        {component.examples.length > 1 && <section id="examples" className="catalog-detail-section">
          <h2>Examples</h2>
          {component.examples.slice(1).map(example => <div className="catalog-example-section" key={example.title}><h3>{example.title}</h3>{example.description && <p>{example.description}</p>}<ExampleCard example={example} wide={component.wide} /></div>)}
        </section>}
        <ApiReference component={component} />
        <div className="catalog-pagination">{neighboringLink(previous, 'Previous')}{neighboringLink(next, 'Next')}</div>
      </main>
      <aside className="catalog-toc" aria-label="On this page">
        <p>On this page</p>
        {sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.label}</a>)}
      </aside>
    </div>
  );
}

export default function ComponentCatalog() {
  const { '*': slug = '' } = useParams();
  const { hash, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const canonical = CATALOG_ALIASES[slug] ?? slug;
  const component = CATALOG.find(entry => entry.id === canonical);
  usePageMeta(component?.name ?? (slug ? 'Component not found' : 'Components'), component?.summary ?? 'Explore Silica UI 1.1.1 web components, live examples and framework integration.');
  const examplesHash = component && component.examples.length > 1 ? '#examples' : '#usage';
  const oldHashes: Record<string, string> = { '#overview': '', '#basic-usage': '#usage', '#states': examplesHash, '#variants': examplesHash, '#playground': examplesHash, '#props': '#api', '#events': '#api' };
  const canonicalHash = oldHashes[hash] ?? hash;
  if (slug === 'login') return <Navigate to='/components' replace />;
  if (component && (canonical !== slug || canonicalHash !== hash)) {
    return <Navigate to={{ pathname: `/components/${canonical}`, search, hash: canonicalHash }} replace />;
  }
  function setQuery(value: string) {
    const updated = new URLSearchParams(params);
    if (value) updated.set('q', value); else updated.delete('q');
    setParams(updated, { replace: true });
  }
  return (
    <DocumentationShell area="components" query={query} setQuery={setQuery}>


      {slug ? component ? <Detail key={component.id} component={component} /> :
        <main id="catalog-main" className="catalog-overview"><div className="catalog-page-intro"><h1>Component not found</h1><p>Browse the catalog for available components.</p><Link to="/components">View all components</Link></div></main>
        : <Overview query={query} />}
    </DocumentationShell>
  );
}


