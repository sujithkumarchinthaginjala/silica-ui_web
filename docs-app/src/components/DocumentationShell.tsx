import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, NavLink, useLocation, useSearchParams } from 'react-router-dom';
import { CATALOG, CATALOG_CATEGORIES, CATALOG_VERSION, catalogMatches } from '../data/catalog';
import type { DocumentationArea, DocSection } from '../data/documentation';
import guides from '../data/guides.json';
import { ExternalLinkIcon, MenuIcon, SearchIcon } from './Icons';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { useClientReady } from './DocumentationPreview';
import { ThemeToggle } from './ThemeToggle';
import { SilicaLogoMark, SilicaWordmark } from './SilicaLogoMark';
import '../styles/component-catalog.css';

interface ShellProps {
  area: DocumentationArea;
  children: ReactNode;
  query?: string;
  setQuery?: (value: string) => void;
  sections?: DocSection[];
}

const NO_SECTIONS: DocSection[] = [];
const SectionNavigationContext = createContext<{ sections: DocSection[]; activeId: string | null }>({ sections: NO_SECTIONS, activeId: null });

function useActiveSection(sections: DocSection[], pathname: string, menuOpen: boolean) {
  const [activeId, setActiveId] = useState<string | null>(sections[0]?.id ?? null);
  const sectionIds = sections.map(section => section.id).join(' ');

  useEffect(() => {
    const main = document.getElementById('catalog-main');
    const targets = sectionIds.split(' ').filter(Boolean).map(id => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null && Boolean(main?.contains(element)));
    if (!main || !targets.length) {
      setActiveId(null);
      return;
    }
    if (menuOpen && window.matchMedia('(max-width: 820px)').matches) return;

    let frame = 0;
    function update() {
      frame = 0;
      // Account for the sticky mobile brand bar and the sections' scroll margin.
      const activationLine = window.matchMedia('(max-width: 820px)').matches ? 110 : 100;
      let current = targets[0];
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= activationLine) current = target;
        else break;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = targets[targets.length - 1];
      setActiveId(current.id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(main);
    targets.forEach(target => observer.observe(target));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname, sectionIds, menuOpen]);

  return activeId;
}

function SectionLink({ section, onClick }: { section: DocSection; onClick?: () => void }) {
  const { activeId } = useContext(SectionNavigationContext);
  const { pathname, search, hash } = useLocation();
  const active = activeId === section.id;
  return <Link to={{ pathname, search, hash: `#${section.id}` }} className={active ? 'active' : undefined}
    aria-current={active ? 'location' : undefined} onClick={() => {
      onClick?.();
      if (hash === `#${section.id}`) requestAnimationFrame(() => document.getElementById(section.id)?.scrollIntoView({ block: 'start' }));
    }}>{section.label}</Link>;
}

export function OnThisPage() {
  const { sections } = useContext(SectionNavigationContext);
  return <aside className="catalog-toc" data-lenis-prevent aria-label="On this page">
    <p>On this page</p>
    {sections.map(section => <SectionLink key={section.id} section={section} />)}
  </aside>;
}

export function DocumentationShell({ area, children, query: controlledQuery, setQuery: controlledSetQuery, sections: pageSections = NO_SECTIONS }: ShellProps) {
  const [params, setParams] = useSearchParams();
  const query = controlledQuery ?? params.get('q') ?? '';
  const { pathname, hash } = useLocation();
  const searchRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const interactive = useClientReady();
  const componentArea = area === 'components';
  const activeId = useActiveSection(pageSections, pathname, open);
  const result = CATALOG.filter(entry => catalogMatches(entry, query));
  const sections = pageSections.filter(section => section.label.toLowerCase().includes(query.trim().toLowerCase()));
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
    if (hash.startsWith('#')) {
      const target = document.getElementById(hash.slice(1));
      if (target && document.getElementById('catalog-main')?.contains(target)) target.scrollIntoView({ block: 'start' });
    }
  }, [pathname, hash]);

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
  }, [pathname, hash, activeId, open, query]);

  return (
    <SectionNavigationContext.Provider value={{ sections: pageSections, activeId }}>
    <div className="component-catalog">
      <a className="catalog-skip" href="#catalog-main">Skip to content</a>
      <aside className="catalog-sidebar" data-lenis-prevent>
        <div className="catalog-sidebar-brand">
          <Link to="/" className="catalog-brand" aria-label="Silica UI home">
            <SilicaLogoMark className="catalog-brand-mark" />
            <SilicaWordmark />
          </Link>
          <span className="catalog-version">v{CATALOG_VERSION}</span>
          <ThemeToggle />
          <button className="catalog-mobile-toggle" type="button" disabled={!interactive} aria-label={componentArea ? 'Toggle component navigation' : 'Toggle documentation navigation'} aria-expanded={open} onClick={() => setOpen(!open)}><MenuIcon /></button>
        </div>
        <div className={`catalog-sidebar-content${open ? ' is-open' : ''}`}>
          <label className="catalog-search">
            <SearchIcon />
            <input ref={searchRef} type="search" disabled={!interactive} aria-label={componentArea ? 'Search components' : 'Search sections'} placeholder={componentArea ? 'Search components…' : 'Search sections…'} value={query} onChange={event => changeQuery(event.target.value)} />
            {!query && <kbd>Ctrl K</kbd>}
          </label>
          <nav ref={navRef} aria-label={componentArea ? 'Component navigation' : 'Documentation navigation'} className="catalog-nav">
            <div className="catalog-nav-top">
              <NavLink end to="/getting-started" onClick={close}>Getting started</NavLink>
              <NavLink end to="/guides" onClick={close}>Developer guides</NavLink>
              <NavLink end to="/components" onClick={close}>All components</NavLink>
              <NavLink end to="/design-system" onClick={close}>Design system</NavLink>
              <Link to="/design-system#css-bundles" onClick={close}>CSS bundles</Link>
              <NavLink end to="/examples" onClick={close}>Examples</NavLink>
            </div>
            {area === 'guides' && pathname !== '/guides' && <div className="catalog-nav-group">
              <p>Guides</p>
              {guides.map(guide => <NavLink key={guide.slug} to={'/guides/' + guide.slug} onClick={close}>{guide.title}</NavLink>)}
            </div>}
            {componentArea ? CATALOG_CATEGORIES.map(category => {
              const entries = result.filter(entry => entry.category === category);
              return entries.length > 0 && <div key={category} className="catalog-nav-group">
                <p>{category}</p>
                {entries.map(entry => <div key={entry.id}>
                  <NavLink to={`/components/${entry.id}`} onClick={close}>{entry.name}</NavLink>
                  {pathname === `/components/${entry.id}` && pageSections.length > 0 && <div className="catalog-nav-subsections" aria-label={`${entry.name} sections`}>
                    {pageSections.map(section => <SectionLink key={section.id} section={section} onClick={close} />)}
                  </div>}
                </div>)}
              </div>;
            }) : (
              <div className="catalog-nav-group">
                <p>{area === 'guides' ? 'On this page' : area === 'getting-started' ? 'Guide' : area === 'design-system' ? 'Foundations' : 'Application patterns'}</p>
                {sections.map(section => <SectionLink key={section.id} section={section} onClick={close} />)}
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
    </SectionNavigationContext.Provider>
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
  if (aliases[hash] !== undefined) return <Navigate replace to={{ pathname, search, hash: aliases[hash] }} />;
  return (
    <DocumentationShell area={area} sections={sections}>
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
        {area !== 'getting-started' && <OnThisPage />}
      </div>
    </DocumentationShell>
  );
}


