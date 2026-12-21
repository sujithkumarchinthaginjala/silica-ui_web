import { ControlPrint } from './ControlPrint';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Preview } from './DocumentationPreview';
import { observeExhibitionThemes, randomExhibitionThemes } from '../utils/exhibitionThemes';
import { CATALOG, CATALOG_CATEGORIES, CATALOG_VERSION, type CatalogCategory, type CatalogComponent } from '../data/catalog';
import '../styles/component-catalog.css';
import '../styles/masonry-gallery.css';

const wideSpecimens = new Set(['stepper', 'table', 'chat']);
const compactSpecimens = new Set(['activity-grid', 'bar-chart', 'line-chart', 'ring-chart', 'command', 'carousel', 'file-picker', 'accordion', 'resizable', 'header', 'footer', 'navigation-menu', 'conversation', 'prompt-input', 'pagination', 'timeline', 'code-block']);
const exhibitionEntries = CATALOG;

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

  useLayoutEffect(() => {
    const element = grid.current;
    if (!element) return;
    const gallery = element;
    const cards = Array.from(gallery.querySelectorAll<HTMLElement>('.bia-case-card'));
    const rowElements = Array.from(gallery.querySelectorAll('.bia-row'));
    const lastRow = rowElements[rowElements.length - 1];
    const previousRow = rowElements[rowElements.length - 2];
    const finalCards = cards.filter(card => card.parentElement === lastRow);
    const incompleteRow = finalCards.length < 4 && finalCards.every(card => !card.classList.contains('bia-card-wide'));
    const balancePrevious = incompleteRow && previousRow?.querySelector('.bia-card-wide');
    const tailCategory = finalCards[finalCards.length - 1]?.dataset.category;
    const tail = incompleteRow ? cards.filter(card =>
      card.parentElement === lastRow || (balancePrevious && card.dataset.category === tailCategory)
    ) : [];
    let balanceFrame = 0;

    function clearTail() {
      tail.forEach(card => {
        delete card.dataset.tail;
        card.style.removeProperty('--gallery-tail-column');
        card.style.removeProperty('--gallery-tail-row');
        card.style.removeProperty('--gallery-tail-direction');
      });
    }

    function balanceTail() {
      balanceFrame = 0;
      clearTail();
      if (!tail.length || window.matchMedia('(max-width: 719px)').matches) return;
      const columns = window.matchMedia('(max-width: 1120px)').matches ? 2 : 4;
      const gap = parseFloat(getComputedStyle(gallery).columnGap);
      const top = gallery.getBoundingClientRect().top;
      const nextRows = Array<number>(columns).fill(1);
      cards.filter(card => !tail.includes(card)).forEach(card => {
        const column = Number(getComputedStyle(card).gridColumnStart) - 1;
        const span = card.classList.contains('bia-card-wide') ? 2 : 1;
        const end = Math.ceil(card.getBoundingClientRect().bottom - top + gap) + 1;
        for (let i = column; i < column + span; i++) nextRows[i] = Math.max(nextRows[i], end);
      });
      function pack(wideColumn: number) {
        const heights = [...nextRows];
        const ordered = [...tail.filter(card => card.classList.contains('bia-card-wide')), ...tail.filter(card => !card.classList.contains('bia-card-wide'))];
        let gaps = 0;
        const positions = ordered.map(card => {
          const span = card.classList.contains('bia-card-wide') ? 2 : 1;
          const column = span === 2 ? wideColumn : heights.indexOf(Math.min(...heights));
          const row = Math.max(...heights.slice(column, column + span));
          const end = row + Math.ceil(card.getBoundingClientRect().height + gap);
          for (let i = column; i < column + span; i++) {
            gaps += row - heights[i];
            heights[i] = end;
          }
          return { card, column, row };
        });
        return { positions, score: Math.max(...heights) - Math.min(...heights) + gaps };
      }
      const left = pack(0);
      const right = columns === 4 && tail.some(card => card.classList.contains('bia-card-wide')) ? pack(2) : left;
      const { positions } = right.score < left.score ? right : left;
      positions.forEach(({ card, column, row }) => {
        card.dataset.tail = String(columns);
        card.style.setProperty('--gallery-tail-column', String(column + 1));
        card.style.setProperty('--gallery-tail-row', String(row));
        card.style.setProperty('--gallery-tail-direction', column < columns / 2 ? '-1' : '1');
      });
    }

    function scheduleBalance() {
      if (!balanceFrame) balanceFrame = requestAnimationFrame(balanceTail);
    }

    function measure(card: HTMLElement, height: number, gap: number) {
      card.style.setProperty('--gallery-rows', String(Math.ceil(height + gap)));
    }
    const observer = new ResizeObserver(entries => {
      const gap = parseFloat(getComputedStyle(gallery).columnGap);
      entries.forEach(({ target, borderBoxSize }) => {
        const card = target as HTMLElement;
        measure(card, borderBoxSize?.[0]?.blockSize ?? card.getBoundingClientRect().height, gap);
      });
      scheduleBalance();
    });
    const gap = parseFloat(getComputedStyle(gallery).columnGap);
    cards.forEach(card => {
      measure(card, card.getBoundingClientRect().height, gap);
      observer.observe(card, { box: 'border-box' });
    });
    scheduleBalance();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(balanceFrame);
      clearTail();
    };
  }, [filtered]);

  const renderCard = (entry: CatalogComponent, column: number, smallIndex: number) => {
    const id = galleryId(entry.id);
    const wide = wideSpecimens.has(entry.id);
    const theme = initialThemes[entries.indexOf(entry)];

    return (
      <article
        key={entry.id}
        data-demo={id}
        data-category={entry.category}
        data-side={column < 2 ? 'left' : 'right'}
        data-tablet-side={smallIndex % 2 === 0 ? 'left' : 'right'}
        data-dimmed={filterOpen && preview !== null && preview !== entry.category || undefined}
        className={`bia-case-card ${wide ? 'bia-card-wide' : 'bia-card-square'}${compactSpecimens.has(entry.id) ? ' bia-card-compact' : ''}`}
        style={{
          '--gallery-column': column + 1,
          '--gallery-tablet-column': wide ? 1 : smallIndex % 2 + 1,
        } as CSSProperties}
      >
        <div className="bia-card-heading">
          <Link
            to={`/components/${entry.id}`}
            className="bia-card-meta"
            aria-label={`View ${entry.name} documentation`}
          >
            <span className="bia-card-badge">
              {entry.category}{entry.newInRelease ? ` · New in ${CATALOG_VERSION}` : ''}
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
      {showHeader && (headerSlot || selectedCategory !== 'All') && (
        <div className="bia-gallery-topbar">
          {headerSlot}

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
                const card = renderCard(entry, column, smallIndex);
                column += wide ? 2 : 1;
                if (!wide) smallIndex++;
                return card;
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



