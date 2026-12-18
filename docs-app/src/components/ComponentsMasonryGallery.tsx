import { ControlPrint } from './ControlPrint';
import { useTheme } from '../context/ThemeContext';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SilicaLogoMark } from './SilicaLogoMark';
import {
  UiAccordion,
  UiAccordionItem,
  UiButton,
  UiCard,
  UiCarousel,
  UiCarouselSlide,
  UiCheckbox,
  UiDropdown,
  UiInput,
  UiModal,
  UiModalView,
  UiRadio,
  UiRadioGroup,
  UiSnackbar,
  UiStep,
  UiStepPanel,
  UiStepper,
  UiTabPanel,
  UiTabs,
  UiToast,
  UiToggle,
} from 'silica-ui/react';
import {
  COMPONENT_CATEGORIES_ORDER,
  COMPONENT_NAV_LIST,
  type ComponentCategory,
  type ComponentNavEntry,
} from '../data/navigation';
import '../styles/masonry-gallery.css';

type TileTone = 'chalk' | 'graphite' | 'paper' | 'ink';
type TileHeight = 'tall' | 'portrait' | 'square';

interface GalleryLayoutMeta {
  col: 0 | 1 | 2 | 3;
  tone: TileTone;
  height: TileHeight;
  themeScope: 'light' | 'dark';
}

// Balanced heights across 4 columns so all staggered stacks end evenly
const GALLERY_LAYOUT: Record<string, GalleryLayoutMeta> = {
  // Column 0 (3 cards)
  button: { col: 0, tone: 'ink', height: 'square', themeScope: 'dark' },
  toggle: { col: 0, tone: 'paper', height: 'portrait', themeScope: 'light' },
  stepper: { col: 0, tone: 'chalk', height: 'tall', themeScope: 'light' },

  // Column 1 (4 cards)
  input: { col: 1, tone: 'chalk', height: 'square', themeScope: 'light' },
  dropdown: { col: 1, tone: 'graphite', height: 'portrait', themeScope: 'dark' },
  tabs: { col: 1, tone: 'paper', height: 'square', themeScope: 'light' },
  modal: { col: 1, tone: 'ink', height: 'square', themeScope: 'dark' },

  // Column 2 (3 cards)
  checkbox: { col: 2, tone: 'graphite', height: 'square', themeScope: 'dark' },
  card: { col: 2, tone: 'paper', height: 'tall', themeScope: 'light' },
  carousel: { col: 2, tone: 'graphite', height: 'tall', themeScope: 'dark' },

  // Column 3 (4 cards)
  radio: { col: 3, tone: 'ink', height: 'square', themeScope: 'dark' },
  snackbar: { col: 3, tone: 'chalk', height: 'square', themeScope: 'light' },
  accordion: { col: 3, tone: 'chalk', height: 'portrait', themeScope: 'light' },
  toast: { col: 3, tone: 'graphite', height: 'square', themeScope: 'dark' },
};

function SpecimenStage({
  id,
  onOpenModal,
}: {
  id: string;
  onOpenModal: () => void;
}) {
  const [btnCount, setBtnCount] = useState(0);
  const [toggled, setToggled] = useState(true);
  const [checked, setChecked] = useState(true);
  const [radioVal, setRadioVal] = useState('chalk');
  const [tabVal, setTabVal] = useState('design');
  const [dropVal, setDropVal] = useState('contour');
  const [stepIdx, setStepIdx] = useState(1);
  const [cardSelected, setCardSelected] = useState(false);

  switch (id) {
    case 'button':
      return (
        <div className="bia-specimen-stack">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <UiButton variant="primary" size="md" onUiClick={() => setBtnCount((c) => c + 1)}>
              {btnCount > 0 ? `Triggered (${btnCount})` : 'Primary'}
            </UiButton>
            <UiButton variant="secondary" size="md" onUiClick={() => setBtnCount((c) => c + 1)}>
              Secondary
            </UiButton>
          </div>
        </div>
      );

    case 'input':
      return (
        <div className="bia-specimen-box">
          <UiInput
            size="md"
            label="Package name"
            value="silica-ui"
            clearable
            helper="Enter a unique package name."
          />
        </div>
      );

    case 'checkbox':
      return (
        <div className="bia-specimen-box">
          <UiCheckbox
            size="md"
            variant="card"
            checked={checked}
            description="Email me about new versions."
            onUiCheckboxChange={(e) => setChecked(e.detail.checked)}
          >
            Release notes
          </UiCheckbox>
        </div>
      );

    case 'radio':
      return (
        <div className="bia-specimen-box">
          <UiRadioGroup
            value={radioVal}
            orientation="vertical"
            size="sm"
            onUiRadioChange={(e) => setRadioVal(e.detail.value)}
          >
            <UiRadio value="chalk" description="Send a summary every morning.">
              Daily
            </UiRadio>
            <UiRadio value="graphite" description="Get a digest every Monday.">
              Weekly
            </UiRadio>
          </UiRadioGroup>
        </div>
      );

    case 'toggle':
      return (
        <div className="bia-specimen-stack">
          <UiToggle
            size="lg"
            checked={toggled}
            description={toggled ? 'Changes save automatically.' : 'Save changes manually.'}
            onUiToggleChange={(e) => setToggled(e.detail.checked)}
          >
            Auto save
          </UiToggle>
        </div>
      );

    case 'dropdown':
      return (
        <div className="bia-specimen-box">
          <UiDropdown
            size="md"
            variant="accent"
            value={dropVal}
            onUiDropdownChange={(e) => setDropVal(e.detail.value)}
          >
            <option value="contour" data-meta="1px arc">
              Contour Light Active
            </option>
            <option value="matte" data-meta="Default">
              Matte Rest Layer
            </option>
            <option value="solid" data-meta="Fallback">
              Solid Border Edge
            </option>
          </UiDropdown>
        </div>
      );

    case 'card':
      return (
        <div className="bia-specimen-box" role="listbox" aria-label="Interactive card tile">
          <UiCard
            variant="glass"
            size="sm"
            cardId="gallery-card"
            selectable
            selected={cardSelected}
            onUiCardSelect={(e) => setCardSelected(e.detail.selected)}
          >
            <div slot="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Spatial Container</strong>
              <span style={{ fontSize: 11, color: 'var(--accent)' }}>
                {cardSelected ? 'Selected' : 'Click'}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 13 }}>
              Top-left notch index &amp; hairline edge elevation.
            </p>
          </UiCard>
        </div>
      );

    case 'accordion':
      return (
        <div className="bia-specimen-box">
          <UiAccordion variant="separated" size="sm">
            <UiAccordionItem value="tokens" heading="Design Tokens" meta="CSS" open>
              <p style={{ margin: 0, fontSize: 12.5 }}>
                Chalk &amp; Graphite variables stay scoped cleanly.
              </p>
            </UiAccordionItem>
            <UiAccordionItem value="a11y" heading="ARIA & Focus" meta="WCAG">
              <p style={{ margin: 0, fontSize: 12.5 }}>
                Roving keyboard navigation with focus return.
              </p>
            </UiAccordionItem>
          </UiAccordion>
        </div>
      );

    case 'carousel':
      return (
        <div className="bia-specimen-box">
          <UiCarousel size="sm" loop>
            <UiCarouselSlide>
              <div style={{ padding: 14, textAlign: 'center', fontSize: 13 }}>
                <strong>01 / Chalk</strong> — Matte paper surface
              </div>
            </UiCarouselSlide>
            <UiCarouselSlide>
              <div style={{ padding: 14, textAlign: 'center', fontSize: 13 }}>
                <strong>02 / Graphite</strong> — Obsidian slate layer
              </div>
            </UiCarouselSlide>
          </UiCarousel>
        </div>
      );

    case 'tabs':
      return (
        <div className="bia-specimen-box">
          <UiTabs
            value={tabVal}
            size="sm"
            aria-label="Gallery tab preview"
            onUiTabsChange={(e) => setTabVal(e.detail.value)}
          >
            <UiTabPanel value="design" label="Optics">
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
                GSAP-calibrated lens indicator tracks active tabs cleanly.
              </p>
            </UiTabPanel>
            <UiTabPanel value="code" label="React 19">
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
                Full Custom Element typings and ref forwarding.
              </p>
            </UiTabPanel>
          </UiTabs>
        </div>
      );

    case 'stepper':
      return (
        <div className="bia-specimen-box">
          <UiStepper
            active={stepIdx}
            size="sm"
            label="Component workflow"
            onUiStepChange={(e) => setStepIdx(e.detail.index)}
          >
            <UiStep stepId="1" label="Audit" completed />
            <UiStep stepId="2" label="Tokens" />
            <UiStep stepId="3" label="Ship" />
            <UiStepPanel stepId="1">Source tokens verified.</UiStepPanel>
            <UiStepPanel stepId="2">Chalk &amp; Graphite calibrated.</UiStepPanel>
            <UiStepPanel stepId="3">ESM + .d.ts emitted.</UiStepPanel>
          </UiStepper>
        </div>
      );

    case 'modal':
      return (
        <div className="bia-specimen-stack">
          <UiButton variant="primary" size="md" onUiClick={onOpenModal}>
            Open Top-Layer Dialog
          </UiButton>
        </div>
      );

    case 'snackbar':
      return (
        <div className="bia-specimen-box">
          <UiSnackbar
            inline
            open
            duration={0}
            size="sm"
            variant="success"
            message="Compiled 22 elements cleanly"
          />
        </div>
      );

    case 'toast':
      return (
        <div className="bia-specimen-box">
          <UiToast
            inline
            duration={0}
            size="sm"
            variant="info"
            title="Silica v0.1.2"
            description="Perimeter edge contour traced."
            dismissible={false}
          />
        </div>
      );

    default:
      return null;
  }
}

export interface ComponentsMasonryGalleryProps {
  entries?: ComponentNavEntry[];
  activeCategory?: ComponentCategory | 'All';
  onCategoryChange?: (category: ComponentCategory | 'All') => void;
  showHeader?: boolean;
  headerSlot?: ReactNode;
}

export function ComponentsMasonryGallery({
  entries = COMPONENT_NAV_LIST,
  activeCategory,
  onCategoryChange,
  showHeader = true,
  headerSlot,
}: ComponentsMasonryGalleryProps) {
  const { theme } = useTheme();
  const [internalCategory, setInternalCategory] = useState<ComponentCategory | 'All'>('All');
  const [preview, setPreview] = useState<ComponentCategory | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [touchDemo, setTouchDemo] = useState<string | null>(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const orb = useRef<HTMLButtonElement>(null);
  const index = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const indexId = useId().replace(/:/g, '');

  const selectedCategory = activeCategory ?? internalCategory;

  const setCategory = (next: ComponentCategory | 'All') => {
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

  function choose(category: ComponentCategory | 'All') {
    setCategory(category);
    closeIndex();
    sectionRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  useEffect(() => {
    if (!filterOpen) return;
    setTouchDemo(null);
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

  const columns = useMemo(() => {
    const cols: ComponentNavEntry[][] = [[], [], [], []];
    if (selectedCategory === 'All' && filtered.length === COMPONENT_NAV_LIST.length) {
      filtered.forEach((entry) => {
        const meta = GALLERY_LAYOUT[entry.id];
        cols[meta ? meta.col : 0].push(entry);
      });
    } else {
      filtered.forEach((entry, idx) => {
        cols[idx % 4].push(entry);
      });
    }
    return cols;
  }, [filtered, selectedCategory]);

  const renderCard = (entry: ComponentNavEntry, idx: number) => {
    const meta = GALLERY_LAYOUT[entry.id] ?? {
      col: (idx % 4) as 0 | 1 | 2 | 3,
      tone: (['chalk', 'graphite', 'paper', 'ink'] as TileTone[])[idx % 4],
      height: (['tall', 'portrait', 'square'] as TileHeight[])[idx % 3],
      themeScope: idx % 2 === 0 ? ('light' as const) : ('dark' as const),
    };

    return (
      <article
        key={entry.id}
        data-demo={entry.id}
        data-dimmed={filterOpen && preview !== null && preview !== entry.category || undefined}
        className={`bia-case-card tone-${meta.tone} size-${meta.height}`}
        data-theme={theme === 'dark' ? 'dark' : meta.themeScope}
      >
        <Link
          to={`/components/${entry.id}`}
          className="bia-card-meta"
          aria-label={`View ${entry.name} documentation`}
        >
          <span className="bia-card-badge">
            {String(COMPONENT_NAV_LIST.findIndex(item => item.id === entry.id) + 1).padStart(2, '0')} &nbsp;/&nbsp; {entry.category}
          </span>
          <span className="bia-card-title">{entry.name}</span>
          <svg className="bia-doc-arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 19 19 5M6 5h13v13" fill="none" stroke="currentColor" strokeWidth="1.7" />
          </svg>
          <ControlPrint id={entry.id} />
        </Link>
        <button type="button" className="bia-demo-toggle"
          aria-expanded={touchDemo === entry.id}
          aria-controls={indexId + '-' + entry.id}
          onClick={() => setTouchDemo(touchDemo === entry.id ? null : entry.id)}>
          {touchDemo === entry.id ? 'Close' : 'Try'}
        </button>
        <div id={indexId + '-' + entry.id} className="bia-card-stage">
          <div className="bia-stage-clip">
            <div className="bia-stage-content">
              <SpecimenStage id={entry.id} onOpenModal={() => setDemoModalOpen(true)} />
            </div>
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
              <span className="doc-kicker">Component Exhibition</span>
              <h2 className="home-band-title">
                All {entries.length} Exported Components
              </h2>
            </div>
          )}

          {selectedCategory !== 'All' && (
            <div className="bia-filter-actions">
              <span className="bia-active-chip">
                {selectedCategory} ({filtered.length})
              </span>
              <UiButton size="sm" variant="ghost" onUiClick={() => setCategory('All')}>
                Reset
              </UiButton>
            </div>
          )}
        </div>
      )}

      <div ref={grid} className={`bia-masonry-grid ${filterOpen ? "is-split" : ""}`}>
        <div className="bia-col bia-col-0" inert={filterOpen}>{columns[0].map((e, i) => renderCard(e, i))}</div>
        <div className="bia-col bia-col-1" inert={filterOpen}>{columns[1].map((e, i) => renderCard(e, i))}</div>

        <div className="bia-col bia-col-2" inert={filterOpen}>{columns[2].map((e, i) => renderCard(e, i))}</div>
        <div className="bia-col bia-col-3" inert={filterOpen}>{columns[3].map((e, i) => renderCard(e, i))}</div>

        <div className="bia-center-track">
          <div className="bia-center-content">
            <nav ref={index} id={indexId} className="bia-index" inert={!filterOpen} aria-label="Component categories">
              <button className="bia-index-all" onClick={() => choose('All')}>
                All components <span>{entries.length}</span>
              </button>
              {COMPONENT_CATEGORIES_ORDER.map(category => {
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
                      <ControlPrint id={print.id} small />
                      <span>{category} <sup>{items.length}</sup></span>
                      <span className="index-cross" aria-hidden="true" />
                    </summary>
                    <div className="bia-index-details">
                      {items.map(item => (
                        <Link key={item.id} to={`/components/${item.id}`}>
                          <ControlPrint id={item.id} small />
                          <strong>{item.name} ↗</strong>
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
                <SilicaLogoMark tile={false} className="bia-orb-logo-svg" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <UiModal open={demoModalOpen} size="sm" onUiModalClose={() => setDemoModalOpen(false)}>
        <UiModalView name="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>Top-Layer Silica Dialog</h3>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13 }}>
              Triggered straight from the masonry card specimen with focus trap and contour border.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Link to="/components/modal">
                <UiButton size="sm" variant="secondary">
                  View Modal Docs
                </UiButton>
              </Link>
              <UiButton size="sm" variant="primary" data-modal-close="done">
                Close
              </UiButton>
            </div>
          </div>
        </UiModalView>
      </UiModal>
    </section>
  );
}
