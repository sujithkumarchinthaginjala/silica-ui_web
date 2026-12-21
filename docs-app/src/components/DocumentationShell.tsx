import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, NavLink, useLocation, useSearchParams } from 'react-router-dom';
import { CATALOG, CATALOG_CATEGORIES, CATALOG_VERSION, catalogMatches } from '../data/catalog';
import { DESIGN_SECTIONS, EXAMPLE_SECTIONS, START_SECTIONS, type DocumentationArea, type DocSection } from '../data/documentation';
import { ExternalLinkIcon, MenuIcon, SearchIcon } from './Icons';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { SilicaLogoMark } from './SilicaLogoMark';
import '../styles/component-catalog.css';
import '../styles/documentation-drawing.css';

interface ShellProps {
  area: DocumentationArea;
  children: ReactNode;
  query?: string;
  setQuery?: (value: string) => void;
}

export function DocumentationShell({ area, children, query: controlledQuery, setQuery: controlledSetQuery }: ShellProps) {
  const [params, setParams] = useSearchParams();
  const query = controlledQuery ?? params.get('q') ?? '';
  const { pathname, hash, search } = useLocation();
  const searchRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const componentArea = area === 'components';
  const result = CATALOG.filter(entry => catalogMatches(entry, query));
  const sections = (area === 'getting-started' ? START_SECTIONS : area === 'design-system' ? DESIGN_SECTIONS : EXAMPLE_SECTIONS)
    .filter(section => section.label.toLowerCase().includes(query.trim().toLowerCase()));
  const close = () => setOpen(false);

  function changeQuery(value: string) {
    if (controlledSetQuery) {
      controlledSetQuery(value);
      return;
    }
    const updated = new URLSearchParams(params);
    if (value) updated.set('q', value); else updated.delete('q');
    setParams(updated, { replace: true });
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => searchRef.current?.focus());
      }
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('a[aria-current="location"]') ??
      nav?.querySelector<HTMLElement>('a[aria-current="page"]');
    if (!nav?.clientHeight || !active) return;
    const panel = nav.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    if (row.top < panel.top) nav.scrollTop -= panel.top - row.top + 14;
    if (row.bottom > panel.bottom) nav.scrollTop += row.bottom - panel.bottom + 14;
  }, [pathname, hash, open, query]);

  return (
    <div className="component-catalog documentation-drawing" data-theme="dark">
      <a className="catalog-skip" href="#catalog-main">Skip to content</a>
      <aside className="catalog-sidebar">
        <div className="catalog-sidebar-brand">
          <Link to="/" className="catalog-brand" aria-label="Silica UI home">
            <SilicaLogoMark className="catalog-brand-mark" />
            <span>Silica<span className="catalog-brand-ui"> UI</span></span>
          </Link>
          <span className="catalog-version">v{CATALOG_VERSION}</span>
          <button className="catalog-mobile-toggle" type="button" aria-label={componentArea ? 'Toggle component navigation' : 'Toggle documentation navigation'} aria-expanded={open} onClick={() => setOpen(!open)}><MenuIcon /></button>
        </div>
        <div className={`catalog-sidebar-content${open ? ' is-open' : ''}`}>
          <label className="catalog-search">
            <SearchIcon />
            <input ref={searchRef} type="search" aria-label={componentArea ? 'Search components' : 'Search sections'} placeholder={componentArea ? 'Search components…' : 'Search sections…'} value={query} onChange={event => changeQuery(event.target.value)} />
            {!query && <kbd>Ctrl K</kbd>}
          </label>
          <nav ref={navRef} aria-label={componentArea ? 'Component navigation' : 'Documentation navigation'} className="catalog-nav">
            <div className="catalog-nav-top">
              <NavLink end to="/getting-started" onClick={close}>Getting started</NavLink>
              <NavLink end to="/components" onClick={close}>All components</NavLink>
              <NavLink end to="/design-system" onClick={close}>Design system</NavLink>
              <NavLink end to="/examples" onClick={close}>Examples</NavLink>
            </div>
            {componentArea ? CATALOG_CATEGORIES.map(category => {
              const entries = result.filter(entry => entry.category === category);
              return entries.length > 0 && <div key={category} className="catalog-nav-group">
                <p>{category}</p>
                {entries.map(entry => <NavLink key={entry.id} to={`/components/${entry.id}`} onClick={close}>{entry.name}</NavLink>)}
              </div>;
            }) : (
              <div className="catalog-nav-group">
                <p>{area === 'getting-started' ? 'Guide' : area === 'design-system' ? 'Foundations' : 'Application patterns'}</p>
                {sections.map(section => <Link key={section.id} to={{ pathname, search, hash: '#' + section.id }} className={hash === '#' + section.id ? 'active' : undefined} aria-current={hash === '#' + section.id ? 'location' : undefined} onClick={close}>{section.label}</Link>)}
              </div>
            )}
            {!(componentArea ? result.length : sections.length) && <p className="catalog-no-results">No {componentArea ? 'components' : 'sections'} found.</p>}
          </nav>
          <nav className="catalog-sidebar-bottom" aria-label="Website links">
            <Link to="/" onClick={close}>Home</Link>
            <a href={PACKAGE_INFO.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub <ExternalLinkIcon /></a>
          </nav>
        </div>
      </aside>
      {children}
    </div>
  );
}

export function DocumentationPage({ area, title, description, sections, children }: {
  area: Exclude<DocumentationArea, 'components'>;
  title: string;
  description: string;
  sections: DocSection[];
  children: ReactNode;
}) {
  const { pathname, hash, search } = useLocation();
  const aliases: Record<string, string> = area === 'getting-started'
    ? { '#introduction': '', '#project-setup': '#usage', '#frameworks': '#usage', '#importing-components': '#usage', '#basic-usage': '#usage', '#theme-configuration': '#theming', '#customization': '#theming' }
    : area === 'design-system'
    ? { '#radius': '#border-radius', '#tokens': '#themes' }
    : { '#auth': '', '#auth-flow': '', '#settings': '#settings-page', '#onboarding': '#profile-onboarding', '#table': '#dashboard-table', '#overlays': '#modal-notifications', '#validation': '#form-validation' };
  useEffect(() => {
    if (hash.startsWith('#')) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);
  if (aliases[hash] !== undefined) return <Navigate replace to={{ pathname, search, hash: aliases[hash] }} />;
  return (
    <DocumentationShell area={area}>
      <div className={`catalog-detail-shell${area === 'getting-started' ? ' catalog-detail-minimal' : area === 'examples' ? ' catalog-detail-examples' : ''}`}>
        <main className="catalog-detail" id="catalog-main">
          {area !== 'getting-started' && <div className="catalog-breadcrumb"><Link to="/getting-started">Documentation</Link><span>/</span><span>{title}</span></div>}
          <div className="catalog-page-intro"><h1>{title}</h1><p>{description}</p></div>
          {children}
          <div className="catalog-pagination">
            {area === 'getting-started' ? <><span /><Link to="/components"><span>Next</span><strong>Browse components</strong></Link></> :
              <Link to={area === 'examples' ? '/design-system' : '/components'}><span>Previous</span><strong>{area === 'examples' ? 'Design system' : 'Components'}</strong></Link>}
            {area === 'design-system' && <Link to="/examples"><span>Next</span><strong>Examples</strong></Link>}
          </div>
        </main>
        {area !== 'getting-started' && <aside className="catalog-toc" aria-label="On this page">
          <p>On this page</p>
          {sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.label}</a>)}
        </aside>}
      </div>
    </DocumentationShell>
  );
}


