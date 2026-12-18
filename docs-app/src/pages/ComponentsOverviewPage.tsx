import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UiButton, UiInput } from 'silica-ui/react';
import { ComponentsMasonryGallery } from '../components/ComponentsMasonryGallery';
import { DocsLayout } from '../components/DocsLayout';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { COMPONENT_REGISTRY } from '../data/componentRegistry';
import {
  COMPONENT_CATEGORIES_ORDER,
  COMPONENT_NAV_LIST,
  type ComponentCategory,
} from '../data/navigation';
import { usePageMeta } from '../utils/seo';

interface ComponentsOverviewPageProps {
  onOpenSearch: () => void;
}

export default function ComponentsOverviewPage({ onOpenSearch }: ComponentsOverviewPageProps) {
  const [params, setParams] = useSearchParams();
  const filterText = params.get('q') ?? '';
  const selectedCategory =
    COMPONENT_CATEGORIES_ORDER.find((cat) => cat === params.get('category')) ?? 'All';

  function updateFilters(query: string, category: ComponentCategory | 'All') {
    const next = new URLSearchParams(params);
    if (query) next.set('q', query);
    else next.delete('q');
    if (category === 'All') next.delete('category');
    else next.set('category', category);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  usePageMeta(
    'Components Directory',
    `Explore all ${PACKAGE_INFO.componentFamilies} exported Silica UI component families across Actions, Form Controls, Layout, Data Display, Navigation, Overlays, and Feedback.`
  );

  const searchEntries = useMemo(() => {
    const q = filterText.trim().toLowerCase().replace(/^<|>$/g, '');
    const matchingIds = new Set(
      COMPONENT_REGISTRY.filter((spec) => {
        if (!q) return true;
        return (
          spec.name.toLowerCase().includes(q) ||
          spec.tag.toLowerCase().includes(q) ||
          spec.summary.toLowerCase().includes(q) ||
          spec.category.toLowerCase().includes(q) ||
          spec.badges.some((b) => b.toLowerCase().includes(q))
        );
      }).map((spec) => spec.id)
    );
    return COMPONENT_NAV_LIST.filter((entry) => matchingIds.has(entry.id));
  }, [filterText]);
  const visibleEntries = searchEntries.filter(entry =>
    selectedCategory === 'All' || entry.category === selectedCategory
  );

  return (
    <DocsLayout onOpenSearch={onOpenSearch} toc={[]}>
      <header className="doc-header">
        <div className="doc-kicker">Component Catalog</div>
        <h1 className="doc-title">All Silica UI Components</h1>
        <p className="doc-lead">
          {PACKAGE_INFO.componentFamilies} documented component families ({PACKAGE_INFO.customElementsCount} custom elements) verified directly against <code>silica-ui@{PACKAGE_INFO.version}</code> source files.
        </p>
      </header>

      <section className="doc-section" aria-label="Filter components">
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 1fr)', gap: 12 }}>
          <UiInput
            type="search"
            label="Filter components"
            placeholder="Search by component name, tag (<ui-input>), or capability..."
            value={filterText}
            clearable
            onUiInput={(e) => updateFilters(e.detail.value, selectedCategory)}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <UiButton
            size="sm"
            variant={selectedCategory === 'All' ? 'primary' : 'secondary'}
            onUiClick={() => updateFilters(filterText, 'All')}
          >
            All ({COMPONENT_REGISTRY.length})
          </UiButton>
          {COMPONENT_CATEGORIES_ORDER.map((category) => {
            const count = COMPONENT_REGISTRY.filter((c) => c.category === category).length;
            return (
              <UiButton
                key={category}
                size="sm"
                variant={selectedCategory === category ? 'primary' : 'secondary'}
                onUiClick={() => updateFilters(filterText, category)}
              >
                {category} ({count})
              </UiButton>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span role="status" className="doc-p muted">
            {visibleEntries.length} of {COMPONENT_REGISTRY.length} components
          </span>
          {(filterText || selectedCategory !== 'All') && (
            <UiButton size="sm" variant="ghost" onUiClick={() => updateFilters('', 'All')}>
              Clear filters
            </UiButton>
          )}
        </div>
      </section>

      {visibleEntries.length === 0 ? (
        <div className="silica-panel">
          <p className="doc-p muted">
            No exported Silica UI components matched &quot;{filterText}&quot;.
          </p>
        </div>
      ) : (
        <ComponentsMasonryGallery
          entries={searchEntries}
          activeCategory={selectedCategory}
          onCategoryChange={(cat) => updateFilters(filterText, cat)}
          showHeader={false}
        />
      )}
    </DocsLayout>
  );
}
