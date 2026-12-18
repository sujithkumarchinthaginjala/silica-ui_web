import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UiModal } from 'silica-ui/react';
import {
  COMPONENT_CATEGORIES_ORDER,
  COMPONENT_NAV_LIST,
  EXAMPLES_NAV_ITEMS,
  SIDEBAR_STATIC_GROUPS,
} from '../data/navigation';
import { Footer } from './Footer';
import { Header } from './Header';
import { ChevronDownIcon } from './Icons';

export interface TocItem {
  id: string;
  label: string;
  indent?: boolean;
}

interface DocsLayoutProps {
  onOpenSearch: () => void;
  toc?: TocItem[];
  children: ReactNode;
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname, hash } = useLocation();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleGroup = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isTargetActive = (to: string) => {
    const [targetPath, targetHash] = to.split('#');
    if (targetHash) {
      return pathname === targetPath && hash === `#${targetHash}`;
    }
    return pathname === targetPath && !hash;
  };

  return (
    <nav className="sidebar-tree" aria-label="Documentation navigation">
      {SIDEBAR_STATIC_GROUPS.map((group) => {
        const isOpen = !collapsed[group.id];
        return (
          <div key={group.id} className="nav-group">
            <button
              type="button"
              className="nav-group-btn"
              aria-expanded={isOpen}
              onClick={() => toggleGroup(group.id)}
            >
              <span>{group.label}</span>
              <ChevronDownIcon className="nav-group-chevron" />
            </button>

            {isOpen && (
              <div className="nav-group-items">
                {group.items.map((item) => {
                  const active = isTargetActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={onNavigate}
                      className={`nav-item-link ${active ? 'is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* Components Group */}
      <div className="nav-group">
        <button
          type="button"
          className="nav-group-btn"
          aria-expanded={!collapsed.components}
          onClick={() => toggleGroup('components')}
        >
          <span>Components</span>
          <ChevronDownIcon className="nav-group-chevron" />
        </button>

        {!collapsed.components && (
          <div className="nav-group-items">
            <Link
              to="/components"
              onClick={onNavigate}
              className={`nav-item-link ${pathname === '/components' ? 'is-active' : ''}`}
              aria-current={pathname === '/components' ? 'page' : undefined}
            >
              <span>All Components</span>
              <span className="nav-item-tag">14</span>
            </Link>

            {COMPONENT_CATEGORIES_ORDER.map((category) => {
              const items = COMPONENT_NAV_LIST.filter((c) => c.category === category);
              if (!items.length) return null;
              return (
                <div key={category}>
                  <div className="nav-subcat">{category}</div>
                  {items.map((comp) => {
                    const to = `/components/${comp.id}`;
                    const active = pathname === to;
                    return (
                      <Link
                        key={comp.id}
                        to={to}
                        onClick={onNavigate}
                        className={`nav-item-link ${active ? 'is-active' : ''}`}
                        aria-current={active ? 'page' : undefined}
                      >
                        <span>{comp.name}</span>
                        <span className="nav-item-tag">&lt;{comp.tag}&gt;</span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Examples Group */}
      <div className="nav-group">
        <button
          type="button"
          className="nav-group-btn"
          aria-expanded={!collapsed.examples}
          onClick={() => toggleGroup('examples')}
        >
          <span>Examples</span>
          <ChevronDownIcon className="nav-group-chevron" />
        </button>

        {!collapsed.examples && (
          <div className="nav-group-items">
            {EXAMPLES_NAV_ITEMS.map((item) => {
              const active = isTargetActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className={`nav-item-link ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}

export function DocsLayout({ onOpenSearch, toc = [], children }: DocsLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(toc[0]?.id || '');
  const { pathname, hash } = useLocation();

  // Scroll to hash anchor when route or hash changes
  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
        setActiveSection(targetId);
        return;
      }
    }
    window.scrollTo({ top: 0 });
    setActiveSection(toc[0]?.id || '');
  }, [pathname, hash, toc]);

  // Track visible section in main content for Right TOC highlight
  useEffect(() => {
    if (!toc.length || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-84px 0px -65% 0px', threshold: 0.05 }
    );

    for (const item of toc) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [toc]);

  return (
    <div>
      <Header
        onOpenSearch={onOpenSearch}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="docs-frame">
        <aside className="docs-sidebar" aria-label="Documentation sidebar">
          <SidebarNav />
        </aside>

        <main className="docs-main">
          <article className="docs-article">{children}</article>
        </main>

        <aside className="docs-toc" aria-label="On this page">
          {toc.length > 0 && (
            <div className="toc-sticky">
              <div className="toc-heading">On this page</div>
              <nav className="toc-list">
                {toc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`toc-link ${item.indent ? 'is-indent' : ''} ${activeSection === item.id ? 'is-active' : ''}`}
                    onClick={() => setActiveSection(item.id)}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>
          )}
        </aside>
      </div>

      <Footer />

      <UiModal
        open={mobileMenuOpen}
        size="sm"
        placement="sheet"
        onUiModalClose={() => setMobileMenuOpen(false)}
        aria-label="Mobile documentation navigation"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>Silica UI Documentation</div>
          <SidebarNav onNavigate={() => setMobileMenuOpen(false)} />
        </div>
      </UiModal>
    </div>
  );
}
