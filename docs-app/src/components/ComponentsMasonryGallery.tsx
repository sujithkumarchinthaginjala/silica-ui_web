import { ControlPrint } from './ControlPrint';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Preview } from './DocumentationPreview';
import { observeExhibitionThemes, randomExhibitionThemes } from '../utils/exhibitionThemes';
import { CATALOG, CATALOG_CATEGORIES, type CatalogCategory, type CatalogComponent } from '../data/catalog';
import '../styles/component-catalog.css';
import '../styles/masonry-gallery.css';

const wideSpecimens = new Set(['stepper', 'table']);
const compactSpecimens = new Set(['activity-grid', 'bar-chart', 'line-chart', 'ring-chart', 'command', 'carousel', 'file-picker', 'accordion', 'resizable', 'header', 'footer', 'navigation-menu', 'conversation', 'prompt-input']);
const exhibitionEntries = CATALOG.filter(entry => entry.id !== 'login');

const galleryAliases: Record<string, string> = { switch: 'toggle', select: 'dropdown', dialog: 'modal' };
const galleryId = (id: string) => galleryAliases[id] ?? id;

export interface ComponentsMasonryGalleryProps {
  entries?: CatalogComponent[];
  activeCategory?: CatalogCategory | 'All';
  onCategoryChange?: (category: CatalogCategory | 'All') => void;
  showHeader?: boolean;
  headerSlot?: ReactNode;
}

export function ComponentsMasonryGallery({
  entries = exhibitionEntries,
  activeCategory,
  onCategoryChange,
  showHeader = true,
  headerSlot,
}: ComponentsMasonryGalleryProps) {
  const [internalCategory, setInternalCategory] = useState<CatalogCategory | 'All'>('All');
  const [preview, setPreview] = useState<CatalogCategory | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const orb = useRef<HTMLButtonElement>(null);
  const index = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const indexId = useId().replace(/:/g, '');

  const selectedCategory = activeCategory ?? internalCategory;

  const setCategory = (next: CatalogCategory | 'All') => {
    if (onCategoryChange) onCategoryChange(next);
    else setInternalCategory(next);
  };

  useEffect(() => {
    const menu = index.current!;
    const gallery = grid.current!;
    const measure = () => {
      gallery.style.setProperty('--index-half', `${menu.offsetWidth / 2}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(menu, { box: 'border-box' });
    return () => observer.disconnect();
  }, []);

  function closeIndex() {
    setPreview(null);
    setFilterOpen(false);
    orb.current?.focus({ preventScroll: true });
  }

  function choose(category: CatalogCategory | 'All') {
    setCategory(category);
    closeIndex();
    sectionRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  useEffect(() => {
    if (!filterOpen) return;
    index.current?.querySelector('button')?.focus({ preventScroll: true });
    index.current?.scrollIntoView({ block: 'nearest' });
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeIndex();
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [filterOpen]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return entries;
    return entries.filter((entry) => entry.category === selectedCategory);
  }, [entries, selectedCategory]);

  const initialThemes = useMemo(() => randomExhibitionThemes(entries.map(() => undefined)), [entries]);

  const rows = useMemo(() => {
    const remaining = [...filtered];
    const packed: CatalogComponent[][] = [];

    function takeSmall(limit: number) {
      const small: CatalogComponent[] = [];
      while (small.length < limit) {
        const next = remaining.findIndex(entry => !wideSpecimens.has(entry.id));
        if (next < 0) break;
        small.push(remaining.splice(next, 1)[0]);
      }
      return small;
    }

    while (remaining.length) {
      const nextWide = remaining.findIndex(entry => wideSpecimens.has(entry.id));
      if (nextWide >= 0 && nextWide < 3) {
        const wide = remaining.splice(nextWide, 1)[0];
        const small = takeSmall(2);
        packed.push(nextWide > 0 && small.length === 2 ? [...small, wide] : [wide, ...small]);
      } else {
        packed.push(takeSmall(4));
      }
    }
    return packed;
  }, [filtered]);

  useEffect(() => {
    if (!grid.current) return;
    return observeExhibitionThemes(grid.current);
  }, [filtered]);

  const renderCard = (entry: CatalogComponent, side: 'left' | 'right', tabletSide: 'left' | 'right') => {
    const id = galleryId(entry.id);
    const wide = wideSpecimens.has(entry.id);
    const theme = initialThemes[entries.indexOf(entry)];

    return (
      <article
        key={entry.id}
        data-demo={id}
        data-side={side}
        data-tablet-side={tabletSide}
        data-dimmed={filterOpen && preview !== null && preview !== entry.category || undefined}
        className={`bia-case-card ${wide ? 'bia-card-wide' : 'bia-card-square'}${compactSpecimens.has(entry.id) ? ' bia-card-compact' : ''}`}
      >
        <div className="bia-card-heading">
          <Link
            to={`/components/${entry.id}`}
            className="bia-card-meta"
            aria-label={`View ${entry.name} documentation`}
          >
            <span className="bia-card-badge">
              {entry.category}
            </span>
            <span className="bia-card-title">{entry.name}</span>
            <svg className="bia-doc-arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 19 19 5M6 5h13v13" fill="none" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </Link>
        </div>
        <div className="bia-card-stage">
          <div className="bia-stage-content" data-theme={theme.id}>
            <Preview markup={entry.examples[0].markup} wide={wide} lazy inheritTheme />
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      ref={sectionRef}
      className="bia-gallery-section"
      aria-label="Silica UI exported components gallery"
    >
      {showHeader && (
        <div className="bia-gallery-topbar">
          {headerSlot ?? (
            <div className="bia-topbar-heading">
              <h2 className="home-band-title">Component exhibition</h2>
            </div>
          )}

          {selectedCategory !== 'All' && (
            <div className="bia-filter-actions">
              <span className="bia-active-chip">{selectedCategory}</span>
              <button className="bia-reset-btn" type="button" onClick={() => setCategory('All')}>Reset</button>
            </div>
          )}
        </div>
      )}

      <div ref={grid} className={`bia-masonry-grid ${filterOpen ? 'is-split' : ''}`}>
        {rows.map(row => {
          let column = 0;
          let smallIndex = 0;
          return (
            <div className="bia-row" inert={filterOpen} key={row.map(entry => entry.id).join('-')}>
              {row.map(entry => {
                const wide = wideSpecimens.has(entry.id);
                const side = column < 2 ? 'left' : 'right';
                const tabletSide = smallIndex % 2 === 0 ? 'left' : 'right';
                column += wide ? 2 : 1;
                if (!wide) smallIndex++;
                return renderCard(entry, side, tabletSide);
              })}
            </div>
          );
        })}

        <div className="bia-center-track">
          <div className="bia-center-content">
            <nav ref={index} id={indexId} className="bia-index" inert={!filterOpen} aria-label="Component categories">
              <button className="bia-index-all" onClick={() => choose('All')}>
                All components
              </button>
              {CATALOG_CATEGORIES.map(category => {
                const items = entries.filter(entry => entry.category === category);
                if (!items.length) return null;
                const print = items.find(item => item.id === 'toggle' || item.id === 'toast') ?? items[0];
                return (
                  <details className="bia-index-row" key={category} name={indexId}
                    onPointerEnter={event => {
                      if (event.pointerType === 'mouse') setPreview(category);
                    }}
                    onPointerLeave={() => setPreview(null)}
                    onFocus={event => {
                      if (event.target.matches(':focus-visible')) setPreview(category);
                    }}
                    onBlur={() => setPreview(null)}
                    onToggle={event => {
                      const row = event.currentTarget;
                      if (row.open) row.scrollIntoView({ block: 'nearest' });
                    }}>
                    <summary>
                      <ControlPrint id={galleryId(print.id)} small />
                      <span>{category}</span>
                      <span className="index-cross" aria-hidden="true" />
                    </summary>
                    <div className="bia-index-details">
                      {items.map(item => (
                        <Link key={item.id} to={`/components/${item.id}`}>
                          <ControlPrint id={galleryId(item.id)} small />
                          <strong>{item.name}</strong>
                          <span>{item.summary}</span>
                        </Link>
                      ))}
                      <button type="button" onClick={() => choose(category)}>
                        Filter gallery by {category}
                      </button>
                    </div>
                  </details>
                );
              })}
            </nav>
            <span className="bia-connector" aria-hidden="true" />
            <div className="bia-orb-wrap">
              <button
                type="button"
                className={`bia-orb-btn ${filterOpen ? 'is-open' : ''}`}
                onClick={() => setFilterOpen((open) => !open)}
                ref={orb}
                title={filterOpen ? "Close categories" : "Filter components"}
                aria-expanded={filterOpen}
                aria-controls={indexId}
                aria-label={
                  filterOpen
                    ? 'Close categorized component filter menu'
                    : 'Open categorized component filter menu'
                }
              >
                <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 5h14M5 10h10M8 15h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                <span>{filterOpen ? 'Close' : 'Filter'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}



