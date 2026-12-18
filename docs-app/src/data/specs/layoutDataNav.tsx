import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type {
  UiCarousel as UiCarouselElement,
  UiStepper as UiStepperElement,
} from 'silica-ui';
import {
  UiAccordion,
  UiAccordionItem,
  UiButton,
  UiCard,
  UiCarousel,
  UiCarouselSlide,
  UiStep,
  UiStepPanel,
  UiStepper,
  UiTabPanel,
  UiTabs,
} from 'silica-ui/react';
import { ControlPrint } from '../../components/ControlPrint';
import type { ComponentDocSpec } from '../componentTypes';

function CardBasicDemo() {
  const [cover, setCover] = useState('');
  const options = [
    { id: 'orbit', title: 'Orbit', print: 'radio' },
    { id: 'fold', title: 'Fold', print: 'accordion' },
  ];

  return (
    <div className="cover-picker">
      <div className="cover-options" role="listbox" aria-label="Issue cover">
        {options.map(option => (
          <UiCard key={option.id} selectable cardId={option.id} selected={cover === option.id}
            onUiCardSelect={e => setCover(e.detail.selected ? option.id : '')}>
            <div className="cover-print" data-cover={option.id}>
              <ControlPrint id={option.print} />
            </div>
            <div slot="footer" className="cover-label">
              <strong>{option.title}</strong>
              <span>{cover === option.id ? 'Selected' : 'Select'}</span>
            </div>
          </UiCard>
        ))}
      </div>
      <div className="cover-result">
        <span>Issue 01</span>
        <strong>{options.find(option => option.id === cover)?.title ?? 'No cover chosen'}</strong>
      </div>
    </div>
  );
}

function CardInteractiveControlDemo({
  variant,
  size,
  tone,
  orientation,
  padding,
  interactive,
  selectable,
  selected,
  disabled,
  loading,
  tilt,
  logEvent,
}: {
  variant: 'glass' | 'elevated' | 'recessed' | 'accent';
  size: 'sm' | 'md' | 'lg';
  tone: '' | 'primary' | 'success' | 'warning' | 'danger';
  orientation: 'vertical' | 'horizontal';
  padding: 'none' | 'sm' | 'md' | 'lg';
  interactive: boolean;
  selectable: boolean;
  selected: boolean;
  disabled: boolean;
  loading: boolean;
  tilt: 'on' | 'off';
  logEvent: (eventName: string, detail: unknown) => void;
}) {
  const [localSelected, setLocalSelected] = useState(selected);

  return (
    <div
      role={selectable ? 'listbox' : undefined}
      aria-label={selectable ? 'Interactive playground card option' : undefined}
      style={{ width: '100%', maxWidth: orientation === 'horizontal' ? 540 : 380 }}
    >
      <UiCard
        variant={variant}
        size={size}
        tone={tone}
        orientation={orientation}
        padding={padding}
        interactive={interactive}
        selectable={selectable}
        selected={selectable ? localSelected : selected}
        disabled={disabled}
        loading={loading}
        tilt={tilt}
        cardId="playground-card"
        onUiCardClick={(e) => logEvent('ui-card-click', e.detail)}
        onUiCardSelect={(e) => {
          setLocalSelected(e.detail.selected);
          logEvent('ui-card-select', e.detail);
        }}
      >
        <div
          slot="media"
          style={{
            minHeight: orientation === 'horizontal' ? 120 : 96,
            padding: 16,
            background: 'linear-gradient(135deg, var(--accent-soft), var(--paper))',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>
            slot=&quot;media&quot;
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
            {orientation}
          </span>
        </div>
        <div slot="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <strong>Release Artifact</strong>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
            {variant}
          </span>
        </div>
        <p style={{ margin: 0 }}>
          Composable matte surface preserving Silica asymmetric radii and tone semantics.
        </p>
        <div slot="footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>padding: {padding}</span>
          {!interactive && !selectable ? (
            <UiButton size="sm" variant="secondary">Deploy</UiButton>
          ) : (
            <span className="meta-chip">{selectable ? (localSelected ? 'Selected' : 'Selectable') : 'Interactive'}</span>
          )}
        </div>
      </UiCard>
    </div>
  );
}

function CarouselControlledDemo() {
  const carouselRef = useRef<UiCarouselElement | null>(null);
  const [index, setIndex] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <UiCarousel
        ref={carouselRef}
        index={index}
        loop
        label="Silica architecture highlights"
        onUiCarouselChange={(e) => setIndex(e.detail.index)}
      >
        <UiCarouselSlide>
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>01 / CONTOUR</span>
            <strong style={{ fontSize: 17 }}>Still, until lifted</strong>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              Resting controls stay matte against Chalk or Graphite paper; raised layers reveal a broken 1px light arc.
            </p>
          </div>
        </UiCarouselSlide>
        <UiCarouselSlide>
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>02 / ADAPTERS</span>
            <strong style={{ fontSize: 17 }}>Web Components + React 19</strong>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              First-class React wrappers sync props, attributes, and CustomEvents cleanly with TypeScript declarations.
            </p>
          </div>
        </UiCarouselSlide>
        <UiCarouselSlide>
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>03 / MOTION</span>
            <strong style={{ fontSize: 17 }}>GSAP Kinematics</strong>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              Tunable transition timing via --motion-speed and speed attributes with prefers-reduced-motion support.
            </p>
          </div>
        </UiCarouselSlide>
      </UiCarousel>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="demo-caption">Active slide: {index + 1} / 3</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <UiButton size="sm" variant="ghost" onUiClick={() => carouselRef.current?.prev()}>
            Prev
          </UiButton>
          <UiButton size="sm" variant="secondary" onUiClick={() => carouselRef.current?.next()}>
            Next slide
          </UiButton>
        </div>
      </div>
    </div>
  );
}

function StepperWizardDemo() {
  const stepperRef = useRef<UiStepperElement | null>(null);
  const [active, setActive] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Step 1 of 3 active');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      <UiStepper
        ref={stepperRef}
        active={active}
        linear
        label="Release checklist"
        onUiStepChange={(e) => {
          setActive(e.detail.index);
          setStatusMessage(`Moved from step ${e.detail.previousIndex + 1} to ${e.detail.index + 1}`);
        }}
        onUiStepBlocked={(e) => {
          setStatusMessage(`Blocked "${e.detail.stepId}": ${e.detail.reason}`);
        }}
        onUiComplete={() => {
          setStatusMessage('All 3 release steps verified.');
        }}
      >
        <UiStep stepId="tokens" label="Design Tokens" description="Verify Chalk and Graphite values" />
        <UiStep stepId="a11y" label="Accessibility" description="Run keyboard and contrast checks" />
        <UiStep stepId="publish" label="Publish Build" description="Emit dist bundles and .d.ts types" />

        <UiStepPanel stepId="tokens">
          <div style={{ padding: '4px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong>1. Token Synchronization</strong>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              Confirm asymmetric radii (--radius-md: 12px 5px) and accent tokens compile into dist/tokens.css.
            </p>
          </div>
        </UiStepPanel>
        <UiStepPanel stepId="a11y">
          <div style={{ padding: '4px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong>2. Keyboard &amp; ARIA Audit</strong>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              Verify roving tabindex across Step nodes and live announcement via sr-only conduit status.
            </p>
          </div>
        </UiStepPanel>
        <UiStepPanel stepId="publish">
          <div style={{ padding: '4px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong>3. Release Verification</strong>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              Package exports, CSS subpath imports, and framework adapters are ready for npm distribution.
            </p>
          </div>
        </UiStepPanel>
      </UiStepper>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="demo-caption">{statusMessage}</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <UiButton size="sm" variant="ghost" disabled={active === 0} onUiClick={() => stepperRef.current?.prev()}>
            Back
          </UiButton>
          <UiButton size="sm" variant="primary" onUiClick={() => stepperRef.current?.next()}>
            {active === 2 ? 'Complete' : 'Continue'}
          </UiButton>
          <UiButton
            size="sm"
            variant="secondary"
            onUiClick={() => {
              stepperRef.current?.reset();
              setActive(0);
              setStatusMessage('Stepper reset to step 1');
            }}
          >
            Reset
          </UiButton>
        </div>
      </div>
    </div>
  );
}

export const LAYOUT_DATA_NAV_SPECS: ComponentDocSpec[] = [
  {
    id: 'card',
    name: 'Card',
    tag: 'ui-card',
    reactExports: ['UiCard'],
    subpathImport: 'silica-ui/card',
    category: 'Layout',
    badges: ['Layout', 'Slots', 'Selectable'],
    summary:
      'Matte structural container with a subtle top-left index notch, optional media/header/footer slots, semantic tones, interactive pointer tilt, and container-responsive horizontal adaptation.',
    usageNotes: [
      'Choose variant="glass" (resting surface), "elevated" (lifted contour rim), "recessed" (sunken paper well), or "accent" (lavender-tinted emphasis).',
      'Add selectable and interactive attributes for clickable option cards; listen to onUiCardSelect and onUiCardClick rather than plain click handlers alone.',
      'Use tone ("primary", "success", "warning", "danger") to tint header accents and borders for status summaries.',
      'When nesting media thumbnails or footers, attach slot="media", slot="header", or slot="footer" on direct child elements.',
    ],
    basicDemo: {
      id: 'card-basic',
      title: 'Choose an issue cover',
      description: 'Select a cover or click it again to clear your choice.',
      caption: 'Cover picker',
      stretch: true,
      snippets: {
        react: `import { useState } from 'react';
import { UiCard } from 'silica-ui/react';

export function CoverPicker() {
  const [cover, setCover] = useState('');
  return (
    <div role="listbox" aria-label="Issue cover">
      {['orbit', 'fold'].map(id => (
        <UiCard key={id} cardId={id} selectable selected={cover === id}
          onUiCardSelect={e => setCover(e.detail.selected ? id : '')}>
          <div slot="footer">{id}</div>
        </UiCard>
      ))}
    </div>
  );
}`,
        html: `<div id="covers" role="listbox" aria-label="Issue cover">
  <ui-card selectable card-id="orbit">Orbit</ui-card>
  <ui-card selectable card-id="fold">Fold</ui-card>
</div>
<script type="module">
  const covers = document.querySelector('#covers');
  covers.addEventListener('ui-card-select', event => {
    for (const card of covers.querySelectorAll('ui-card')) {
      card.selected = card === event.target && event.detail.selected;
    }
  });
</script>`,
      },
      render: () => <CardBasicDemo />,
    },
    variantsDemo: {
      id: 'card-variants',
      title: 'Surface variants & semantic tones',
      description: 'Compare glass, elevated, recessed, and accent variants alongside status tones.',
      caption: 'Four surface treatments across <ui-card>',
      stretch: true,
      snippets: {
        react: `<UiCard variant="glass">Glass</UiCard>
<UiCard variant="elevated">Elevated</UiCard>
<UiCard variant="recessed">Recessed</UiCard>
<UiCard variant="accent" tone="primary">Accent</UiCard>`,
        html: `<ui-card variant="glass">Glass</ui-card>
<ui-card variant="elevated">Elevated</ui-card>
<ui-card variant="recessed">Recessed</ui-card>
<ui-card variant="accent" tone="primary">Accent</ui-card>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12, width: '100%' }}>
          <UiCard variant="glass" padding="sm">
            <div slot="header"><strong>glass</strong></div>
            <p style={{ margin: 0, fontSize: 13 }}>Default resting matte card.</p>
          </UiCard>
          <UiCard variant="elevated" padding="sm">
            <div slot="header"><strong>elevated</strong></div>
            <p style={{ margin: 0, fontSize: 13 }}>Raised layer with shadow.</p>
          </UiCard>
          <UiCard variant="recessed" padding="sm">
            <div slot="header"><strong>recessed</strong></div>
            <p style={{ margin: 0, fontSize: 13 }}>Paper-well inset surface.</p>
          </UiCard>
          <UiCard variant="accent" tone="primary" padding="sm">
            <div slot="header"><strong>accent</strong></div>
            <p style={{ margin: 0, fontSize: 13 }}>Tinted iris emphasis surface.</p>
          </UiCard>
        </div>
      ),
    },
    sizesDemo: {
      id: 'card-sizes',
      title: 'Density scales (sm, md, lg) & horizontal orientation',
      description: 'Size adjusts corner geometry and typography spacing; orientation="horizontal" splits media beside content.',
      caption: 'Compact, standard, and roomy cards',
      stretch: true,
      snippets: {
        react: `<UiCard size="sm" padding="sm">Small card</UiCard>
<UiCard size="md" padding="md">Medium card</UiCard>
<UiCard size="lg" padding="lg" orientation="horizontal">...</UiCard>`,
        html: `<ui-card size="sm" padding="sm">Small card</ui-card>
<ui-card size="md" padding="md">Medium card</ui-card>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, width: '100%' }}>
          <UiCard size="sm" padding="sm">
            <div slot="header"><strong>Size sm</strong></div>
            <p style={{ margin: 0 }}>Compact 12px padding scale.</p>
          </UiCard>
          <UiCard size="md" padding="md">
            <div slot="header"><strong>Size md</strong></div>
            <p style={{ margin: 0 }}>Standard card rhythm (default).</p>
          </UiCard>
          <UiCard size="lg" padding="lg">
            <div slot="header"><strong>Size lg</strong></div>
            <p style={{ margin: 0 }}>Generous feature showcase density.</p>
          </UiCard>
        </div>
      ),
    },
    statesDemo: {
      id: 'card-states',
      title: 'Selected, loading, disabled & tone states',
      description: 'Cards support loading shimmer overlays, disabled muting, and semantic warning/danger accents.',
      caption: 'Selected, loading shimmer, warning tone, and disabled cards',
      stretch: true,
      snippets: {
        react: `<UiCard selectable selected cardId="c1">Selected card</UiCard>
<UiCard loading>Loading state</UiCard>
<UiCard tone="danger">Danger tone</UiCard>
<UiCard interactive disabled>Disabled</UiCard>`,
        html: `<ui-card selectable selected>Selected</ui-card>
<ui-card loading>Loading</ui-card>
<ui-card tone="danger">Danger</ui-card>
<ui-card interactive disabled>Disabled</ui-card>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12, width: '100%' }}>
          <div role="listbox" aria-label="Selected card specimen">
            <UiCard selectable selected padding="sm" cardId="state-selected">
              <div slot="header"><strong>Selected</strong></div>
              <p style={{ margin: 0, fontSize: 13 }}>Active accent ring.</p>
            </UiCard>
          </div>
          <UiCard loading padding="sm">
            <div slot="header"><strong>Loading</strong></div>
            <p style={{ margin: 0, fontSize: 13 }}>Sweeping progress bar.</p>
          </UiCard>
          <UiCard tone="warning" padding="sm">
            <div slot="header"><strong>Warning tone</strong></div>
            <p style={{ margin: 0, fontSize: 13 }}>Amber status border.</p>
          </UiCard>
          <UiCard interactive disabled padding="sm">
            <div slot="header"><strong>Disabled</strong></div>
            <p style={{ margin: 0, fontSize: 13 }}>Pointer events blocked.</p>
          </UiCard>
        </div>
      ),
    },
    playground: {
      defaults: {
        variant: 'glass',
        size: 'md',
        tone: '',
        orientation: 'vertical',
        padding: 'md',
        interactive: true,
        selectable: true,
        selected: false,
        disabled: false,
        loading: false,
        tilt: 'off',
      },
      controls: [
        {
          key: 'variant',
          label: 'Variant',
          type: 'select',
          options: [
            { value: 'glass', label: 'glass' },
            { value: 'elevated', label: 'elevated' },
            { value: 'recessed', label: 'recessed' },
            { value: 'accent', label: 'accent' },
          ],
        },
        {
          key: 'size',
          label: 'Size',
          type: 'select',
          options: [
            { value: 'sm', label: 'sm' },
            { value: 'md', label: 'md' },
            { value: 'lg', label: 'lg' },
          ],
        },
        {
          key: 'tone',
          label: 'Tone',
          type: 'select',
          options: [
            { value: '', label: 'none' },
            { value: 'primary', label: 'primary' },
            { value: 'success', label: 'success' },
            { value: 'warning', label: 'warning' },
            { value: 'danger', label: 'danger' },
          ],
        },
        {
          key: 'orientation',
          label: 'Orientation',
          type: 'select',
          options: [
            { value: 'vertical', label: 'vertical' },
            { value: 'horizontal', label: 'horizontal' },
          ],
        },
        {
          key: 'padding',
          label: 'Padding',
          type: 'select',
          options: [
            { value: 'none', label: 'none' },
            { value: 'sm', label: 'sm' },
            { value: 'md', label: 'md' },
            { value: 'lg', label: 'lg' },
          ],
        },
        {
          key: 'tilt',
          label: 'Tilt',
          type: 'select',
          options: [
            { value: 'off', label: 'off' },
            { value: 'on', label: 'on' },
          ],
        },
        { key: 'interactive', label: 'Interactive', type: 'toggle' },
        { key: 'selectable', label: 'Selectable', type: 'toggle' },
        { key: 'loading', label: 'Loading', type: 'toggle' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
      ],
      stretch: true,
      render: (v, logEvent) => (
        <CardInteractiveControlDemo
          variant={v.variant as 'glass' | 'elevated' | 'recessed' | 'accent'}
          size={v.size as 'sm' | 'md' | 'lg'}
          tone={v.tone as '' | 'primary' | 'success' | 'warning' | 'danger'}
          orientation={v.orientation as 'vertical' | 'horizontal'}
          padding={v.padding as 'none' | 'sm' | 'md' | 'lg'}
          interactive={Boolean(v.interactive)}
          selectable={Boolean(v.selectable)}
          selected={Boolean(v.selected)}
          disabled={Boolean(v.disabled)}
          loading={Boolean(v.loading)}
          tilt={v.tilt as 'on' | 'off'}
          logEvent={logEvent}
        />
      ),
      snippets: {
        react: (v) =>
          `<UiCard\n  variant="${v.variant}"\n  size="${v.size}"${v.tone ? `\n  tone="${v.tone}"` : ''}\n  orientation="${v.orientation}"\n  padding="${v.padding}"\n  tilt="${v.tilt}"${v.interactive ? '\n  interactive' : ''}${v.selectable ? '\n  selectable' : ''}${v.loading ? '\n  loading' : ''}${v.disabled ? '\n  disabled' : ''}\n  cardId="release-artifact"\n  onUiCardClick={(e) => console.log(e.detail)}\n  onUiCardSelect={(e) => console.log(e.detail)}\n>\n  <div slot="header"><strong>Release Artifact</strong></div>\n  <p>Composable matte surface.</p>\n</UiCard>`,
        html: (v) =>
          `<ui-card variant="${v.variant}" size="${v.size}"${v.tone ? ` tone="${v.tone}"` : ''} orientation="${v.orientation}" padding="${v.padding}" tilt="${v.tilt}"${v.interactive ? ' interactive' : ''}${v.selectable ? ' selectable' : ''}${v.loading ? ' loading' : ''}${v.disabled ? ' disabled' : ''}>\n  <div slot="header"><strong>Release Artifact</strong></div>\n  <p>Composable matte surface.</p>\n</ui-card>`,
        vue: (v) =>
          `<UiCard variant="${v.variant}" size="${v.size}" orientation="${v.orientation}"${v.selectable ? ' selectable' : ''}>\n  <template #header><strong>Release Artifact</strong></template>\n  <p>Composable matte surface.</p>\n</UiCard>`,
        angular: (v) =>
          `<ui-card variant="${v.variant}" size="${v.size}" orientation="${v.orientation}"${v.selectable ? ' selectable' : ''}>\n  <div slot="header"><strong>Release Artifact</strong></div>\n  <p>Composable matte surface.</p>\n</ui-card>`,
      },
    },
    propsApi: [
      { name: 'variant', type: "'glass' | 'elevated' | 'recessed' | 'accent'", defaultValue: "'glass'", description: 'Selects resting, lifted contour, inset paper, or iris-tinted surface.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Controls corner scale and internal slot spacing.' },
      { name: 'tone', type: "'' | 'primary' | 'success' | 'warning' | 'danger'", defaultValue: "''", description: 'Applies semantic status accent border and badge tint.' },
      { name: 'orientation', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'Stacks or splits media beside header/body/footer slots.' },
      { name: 'padding', type: "'none' | 'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Overrides internal slot padding density.' },
      { name: 'interactive / selectable / selected', type: 'boolean', defaultValue: 'false', description: 'Enables pointer press feedback, keyboard activation, and selection toggling.' },
      { name: 'tilt', type: "'on' | 'off'", defaultValue: "'off'", description: 'Enables subtle pointer perspective tilt on hover.' },
      { name: 'disabled / loading / cardId', type: 'boolean | string', defaultValue: 'false', description: 'Disables interaction, renders top loading sweep, or sets ID in event detail.' },
    ],
    eventsApi: [
      { name: 'ui-card-click (onUiCardClick)', payload: '{ cardId: string; variant: string }', description: 'Fires when an interactive card is clicked or activated with Enter/Space.' },
      { name: 'ui-card-select (onUiCardSelect)', payload: '{ cardId: string; selected: boolean }', description: 'Fires when a selectable card toggles its selected state.' },
    ],
    methodsApi: [
      { name: 'pulseSweep()', signature: 'pulseSweep(): void', description: 'Triggers a one-shot luminous perimeter pulse along the card frame.' },
    ],
    partsAndTokensApi: [
      { name: 'media / header / default / footer', kind: 'slot', description: 'Dedicated structural regions; omit unused slots and the card collapses cleanly.' },
      { name: 'base / media / header / body / footer', kind: 'csspart', description: 'Style Shadow DOM regions with ::part(body), e.g., max-width adjustments.' },
      { name: '--radius-card / --surface / --line', kind: 'cssprop', description: 'Customize outer asymmetric corners and matte border contrast.' },
    ],
    a11yGuidelines: [
      'When interactive or selectable is set, <ui-card> adds tabindex="0" and triggers activation on Enter or Space.',
      'Selectable cards use role="option" internally: always group them inside a container with role="listbox" and aria-label.',
      'Never nest interactive buttons or links inside interactive or selectable cards; use standard non-interactive cards when hosting buttons.',
    ],
    customizationDemo: {
      id: 'card-custom',
      title: 'Overriding card surface tokens via CSS variables',
      description: 'Scope --surface, --line, and --ui-primary to adapt cards for high-contrast or branded containers.',
      caption: 'Custom lavender border and tinted canvas token',
      allowBackdropSwitch: true,
      snippets: {
        react: `<UiCard
  variant="glass"
  style={{ '--line': 'var(--accent)', '--surface': 'var(--accent-soft)' } as React.CSSProperties}
>
  <div slot="header"><strong>Pinned Announcement</strong></div>
  <p>Custom CSS properties pierce Shadow DOM cleanly.</p>
</UiCard>`,
        html: `<ui-card variant="glass" style="--line: var(--accent); --surface: var(--accent-soft);">...</ui-card>`,
      },
      render: () => (
        <UiCard
          variant="glass"
          style={
            {
              '--line': 'var(--accent)',
              '--surface': 'var(--accent-soft)',
              maxWidth: 380,
            } as CSSProperties
          }
        >
          <div slot="header"><strong>Pinned Announcement</strong></div>
          <p style={{ margin: 0 }}>CSS custom properties pass directly into the Shadow DOM card shell.</p>
        </UiCard>
      ),
    },
    bestPractices: {
      dos: [
        'Keep one primary focal message per card; move secondary status badges into slot="header" or slot="footer".',
        'Use selectable cards inside choice grids instead of cramming raw checkboxes into plain divs.',
      ],
      donts: [
        'Do not mark a card interactive if its entire responsibility is already handled by one embedded button.',
      ],
    },
  },
  {
    id: 'accordion',
    name: 'Accordion',
    tag: 'ui-accordion',
    subElements: ['ui-accordion-item'],
    reactExports: ['UiAccordion', 'UiAccordionItem'],
    subpathImport: 'silica-ui/accordion',
    category: 'Data Display',
    badges: ['WAI-ARIA', 'Keyboard Nav', 'GSAP'],
    summary:
      'Split-deck and flush disclosure container with floating hover glide reticle, animated expansion panels, optional multiple-open mode, and full arrow-key navigation.',
    usageNotes: [
      'Wrap <UiAccordionItem> children inside <UiAccordion>. Set variant="separated" (stacked distinct cards) or variant="flush" (continuous hairline list).',
      'Pass heading and optional meta strings for clean aligned metadata, or use slot="heading" for custom heading markup.',
      'Enable multiple on <UiAccordion> when users need to compare two expanded sections side by side.',
    ],
    basicDemo: {
      id: 'accordion-basic',
      title: 'Split-deck disclosure group',
      description: 'Hover across triggers to see the Silica glide highlight track the active item before expanding.',
      caption: 'Default separated variant with metadata tags',
      stretch: true,
      snippets: {
        react: `import { UiAccordion, UiAccordionItem } from 'silica-ui/react';

export function ArchitectureFaq() {
  return (
    <UiAccordion variant="separated" onUiAccordionChange={(e) => console.log(e.detail)}>
      <UiAccordionItem value="tokens" heading="How are Silica tokens distributed?" meta="CSS + JS" open>
        <p>Import silica-ui/styles.css or silica-ui/tokens.css to load Chalk and Graphite variables globally.</p>
      </UiAccordionItem>
      <UiAccordionItem value="wrappers" heading="Do React 19 and TypeScript work out of the box?" meta="Typed">
        <p>Yes. Import components from silica-ui/react with full .d.ts prop and event coverage.</p>
      </UiAccordionItem>
    </UiAccordion>
  );
}`,
        html: `<ui-accordion variant="separated">
  <ui-accordion-item value="tokens" heading="How are Silica tokens distributed?" meta="CSS + JS" open>
    <p>Import silica-ui/styles.css or silica-ui/tokens.css globally.</p>
  </ui-accordion-item>
</ui-accordion>`,
      },
      render: () => (
        <UiAccordion variant="separated">
          <UiAccordionItem value="tokens" heading="How are Silica tokens distributed?" meta="CSS + JS" open>
            <p style={{ margin: 0 }}>
              Import <code>silica-ui/styles.css</code> or <code>silica-ui/tokens.css</code> to load Chalk and Graphite variables globally.
            </p>
          </UiAccordionItem>
          <UiAccordionItem value="wrappers" heading="Do React 19 and TypeScript work out of the box?" meta="Typed">
            <p style={{ margin: 0 }}>
              Yes. Import wrappers directly from <code>silica-ui/react</code> with strict JSX types and custom event handlers.
            </p>
          </UiAccordionItem>
          <UiAccordionItem value="motion" heading="How does reduced motion work?" meta="A11y">
            <p style={{ margin: 0 }}>
              Animations check <code>prefers-reduced-motion</code> and expose a per-instance <code>speed</code> override.
            </p>
          </UiAccordionItem>
        </UiAccordion>
      ),
    },
    variantsDemo: {
      id: 'accordion-variants',
      title: 'Separated vs Flush & Multiple Mode',
      description: 'Compare card-separated spacing with compact flush dividers and multi-item expansion.',
      caption: 'Flush multi-open accordion beside separated single-open stack',
      stretch: true,
      snippets: {
        react: `<UiAccordion variant="flush" multiple>
  <UiAccordionItem value="a" heading="Audit tokens" open>Token checks pass.</UiAccordionItem>
  <UiAccordionItem value="b" heading="Build bundles" open>ESM and CSS artifacts emitted.</UiAccordionItem>
</UiAccordion>`,
        html: `<ui-accordion variant="flush" multiple>...</ui-accordion>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, width: '100%' }}>
          <div>
            <div className="demo-caption" style={{ marginBottom: 8 }}>variant=&quot;separated&quot;</div>
            <UiAccordion variant="separated" size="sm">
              <UiAccordionItem value="sep-1" heading="Alpha channel" open>Single open panel at a time.</UiAccordionItem>
              <UiAccordionItem value="sep-2" heading="Beta channel">Opening this closes the sibling.</UiAccordionItem>
            </UiAccordion>
          </div>
          <div>
            <div className="demo-caption" style={{ marginBottom: 8 }}>variant=&quot;flush&quot; + multiple</div>
            <UiAccordion variant="flush" size="sm" multiple>
              <UiAccordionItem value="fl-1" heading="Audit tokens" open>Multiple items stay expanded.</UiAccordionItem>
              <UiAccordionItem value="fl-2" heading="Build bundles" open>Flush hairline dividers save vertical space.</UiAccordionItem>
            </UiAccordion>
          </div>
        </div>
      ),
    },
    sizesDemo: {
      id: 'accordion-sizes',
      title: 'Size scales (sm, md, lg)',
      description: 'Scales trigger padding, chevron geometry, and headline hierarchy cleanly.',
      caption: 'sm, md, and lg accordion headers',
      stretch: true,
      snippets: {
        react: `<UiAccordion size="sm">...</UiAccordion>
<UiAccordion size="md">...</UiAccordion>
<UiAccordion size="lg">...</UiAccordion>`,
        html: `<ui-accordion size="sm">...</ui-accordion>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
          <UiAccordion size="sm">
            <UiAccordionItem value="sz-sm" heading="Small (sm) disclosure trigger" meta="Compact" />
          </UiAccordion>
          <UiAccordion size="md">
            <UiAccordionItem value="sz-md" heading="Medium (md) disclosure trigger" meta="Default" />
          </UiAccordion>
          <UiAccordion size="lg">
            <UiAccordionItem value="sz-lg" heading="Large (lg) disclosure trigger" meta="Hero FAQ" />
          </UiAccordion>
        </div>
      ),
    },
    statesDemo: {
      id: 'accordion-states',
      title: 'Open, collapsed & disabled items',
      description: 'Individual <UiAccordionItem> elements can be disabled without blocking keyboard skips to neighbors.',
      caption: 'Disabled item skipped cleanly during ArrowDown navigation',
      stretch: true,
      snippets: {
        react: `<UiAccordion>
  <UiAccordionItem value="active" heading="Active section" open>Expanded content.</UiAccordionItem>
  <UiAccordionItem value="locked" heading="Locked enterprise option" disabled meta="Disabled">Locked</UiAccordionItem>
  <UiAccordionItem value="ready" heading="Next available section">Focus skips straight here.</UiAccordionItem>
</UiAccordion>`,
        html: `<ui-accordion>
  <ui-accordion-item value="locked" heading="Locked" disabled>...</ui-accordion-item>
</ui-accordion>`,
      },
      render: () => (
        <UiAccordion>
          <UiAccordionItem value="active" heading="Active section" meta="Open" open>
            Expanded panel ready to read.
          </UiAccordionItem>
          <UiAccordionItem value="locked" heading="Locked enterprise policy" meta="Disabled" disabled>
            Disabled items cannot be expanded and keyboard navigation skips past them.
          </UiAccordionItem>
          <UiAccordionItem value="ready" heading="Public changelog" meta="Enabled">
            Focus skips cleanly from item 1 to item 3 with ArrowDown.
          </UiAccordionItem>
        </UiAccordion>
      ),
    },
    playground: {
      defaults: {
        variant: 'separated',
        size: 'md',
        multiple: false,
        disableSecond: false,
      },
      controls: [
        {
          key: 'variant',
          label: 'Variant',
          type: 'select',
          options: [
            { value: 'separated', label: 'separated' },
            { value: 'flush', label: 'flush' },
          ],
        },
        {
          key: 'size',
          label: 'Size',
          type: 'select',
          options: [
            { value: 'sm', label: 'sm' },
            { value: 'md', label: 'md' },
            { value: 'lg', label: 'lg' },
          ],
        },
        { key: 'multiple', label: 'Multiple Open', type: 'toggle' },
        { key: 'disableSecond', label: 'Disable Item 2', type: 'toggle' },
      ],
      stretch: true,
      render: (v, logEvent) => (
        <UiAccordion
          key={`${String(v.variant)}-${String(v.size)}-${String(v.multiple)}`}
          variant={v.variant as 'separated' | 'flush'}
          size={v.size as 'sm' | 'md' | 'lg'}
          multiple={Boolean(v.multiple)}
          onUiAccordionChange={(e) => logEvent('ui-accordion-change', e.detail)}
        >
          <UiAccordionItem value="item-1" heading="Surface architecture" meta="01" open>
            Chalk and Graphite palettes keep resting layers matte and low glare.
          </UiAccordionItem>
          <UiAccordionItem value="item-2" heading="ElementInternals & forms" meta="02" disabled={Boolean(v.disableSecond)}>
            All Silica form controls participate directly in native HTML forms.
          </UiAccordionItem>
          <UiAccordionItem value="item-3" heading="Contour lighting" meta="03">
            Broken perimeter highlights activate only on elevated menus, dialogs, and overlays.
          </UiAccordionItem>
        </UiAccordion>
      ),
      snippets: {
        react: (v) =>
          `<UiAccordion\n  variant="${v.variant}"\n  size="${v.size}"${v.multiple ? '\n  multiple' : ''}\n  onUiAccordionChange={(e) => console.log(e.detail)}\n>\n  <UiAccordionItem value="item-1" heading="Surface architecture" meta="01" open>\n    Chalk and Graphite palettes keep resting layers matte.\n  </UiAccordionItem>\n  <UiAccordionItem value="item-2" heading="ElementInternals & forms" meta="02"${v.disableSecond ? ' disabled' : ''}>\n    Native form integration across adapters.\n  </UiAccordionItem>\n</UiAccordion>`,
        html: (v) =>
          `<ui-accordion variant="${v.variant}" size="${v.size}"${v.multiple ? ' multiple' : ''}>\n  <ui-accordion-item value="item-1" heading="Surface architecture" open>...</ui-accordion-item>\n  <ui-accordion-item value="item-2" heading="Forms"${v.disableSecond ? ' disabled' : ''}>...</ui-accordion-item>\n</ui-accordion>`,
        vue: (v) => `<UiAccordion variant="${v.variant}" size="${v.size}"${v.multiple ? ' multiple' : ''}>...</UiAccordion>`,
        angular: (v) => `<ui-accordion variant="${v.variant}" size="${v.size}"${v.multiple ? ' multiple' : ''}>...</ui-accordion>`,
      },
    },
    propsApi: [
      { name: 'variant (UiAccordion)', type: "'separated' | 'flush'", defaultValue: "'separated'", description: 'Stacked card items or compact continuous divider list.' },
      { name: 'size (UiAccordion)', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Controls header density across child items.' },
      { name: 'multiple (UiAccordion)', type: 'boolean', defaultValue: 'false', description: 'Allows more than one item to stay open simultaneously.' },
      { name: 'heading / meta / value (UiAccordionItem)', type: 'string', defaultValue: "''", description: 'Header title text, trailing metadata badge, and unique value identifier.' },
      { name: 'open / disabled (UiAccordionItem)', type: 'boolean', defaultValue: 'false', description: 'Controls initial/active expansion and locks item interaction.' },
    ],
    eventsApi: [
      { name: 'ui-accordion-change / change (onUiAccordionChange)', payload: '{ accordionId: string; value: string; open: boolean; openValues: string[] }', description: 'Fires whenever an item expands or collapses.' },
    ],
    methodsApi: [
      { name: 'focusTrigger() (UiAccordionItem)', signature: 'focusTrigger(): void', description: 'Programmatically focuses the item header button.' },
    ],
    partsAndTokensApi: [
      { name: 'heading / default (UiAccordionItem)', kind: 'slot', description: 'Optional custom heading markup slot plus panel content default slot.' },
      { name: 'base (UiAccordion) / item, trigger, meta, heading, icon, panel, content', kind: 'csspart', description: 'Granular Shadow DOM parts for styling triggers and panels.' },
    ],
    a11yGuidelines: [
      'Each item trigger sets aria-expanded and aria-controls linking to role="region" panels.',
      'ArrowUp, ArrowDown, Home, and End navigate smoothly between enabled item headers.',
      'Disabled items expose disabled / aria-disabled and are skipped automatically during arrow traversal.',
    ],
    customizationDemo: {
      id: 'accordion-custom',
      title: 'Customizing heading markup with slot="heading"',
      description: 'Supply custom markup inside slot="heading" while keeping accessible trigger expansion intact.',
      caption: 'Slotted status indicator inside accordion header',
      snippets: {
        react: `<UiAccordion variant="separated">
  <UiAccordionItem value="custom-1" meta="Healthy" open>
    <span slot="heading" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 8, height: 8, borderRadius: 99, background: 'var(--color-status-success)' }} />
      EU-West Edge Cluster
    </span>
    All 14 nodes responding within 18ms p95 latency.
  </UiAccordionItem>
</UiAccordion>`,
        html: `<ui-accordion><ui-accordion-item value="custom-1" open><span slot="heading">Cluster</span>Body</ui-accordion-item></ui-accordion>`,
      },
      render: () => (
        <UiAccordion variant="separated">
          <UiAccordionItem value="custom-1" meta="Healthy" open>
            <span slot="heading" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: 'var(--color-status-success)' }} />
              EU-West Edge Cluster
            </span>
            All 14 nodes responding within 18ms p95 latency.
          </UiAccordionItem>
        </UiAccordion>
      ),
    },
    bestPractices: {
      dos: [
        'Use value props explicitly on every <UiAccordionItem> when syncing open state or logging telemetry.',
        'Keep headers scannable on one line and move versions or counts into meta.',
      ],
      donts: [
        'Do not hide mandatory form validation errors inside collapsed accordion items.',
      ],
    },
  },
  {
    id: 'carousel',
    name: 'Carousel',
    tag: 'ui-carousel',
    subElements: ['ui-carousel-slide'],
    reactExports: ['UiCarousel', 'UiCarouselSlide'],
    subpathImport: 'silica-ui/carousel',
    category: 'Data Display',
    badges: ['Swipe', 'Autoplay', 'Ref API'],
    summary:
      'Swipe-friendly slide deck with asymmetric viewport framing, scrubber pill lens, optional loop and autoplay filament timer, keyboard navigation, and imperative slide controls.',
    usageNotes: [
      'Place <UiCarouselSlide> elements inside <UiCarousel> and subscribe to onUiCarouselChange for synced external indicators.',
      'Enable loop for continuous wrap-around navigation, and autoplay + interval (ms) for timed showcases (pauses cleanly on hover/focus).',
      'Use a ref (`carouselRef.current.next()`, `.prev()`, `.goTo(i)`) to wire external deck controls.',
    ],
    basicDemo: {
      id: 'carousel-basic',
      title: 'Controlled carousel with imperative next/prev buttons',
      description: 'Interact using drag/swipe gestures, the bottom scrubber pills, Arrow keys, or external controls.',
      caption: 'Silica design pillars inside <ui-carousel>',
      stretch: true,
      snippets: {
        react: `import { useRef, useState } from 'react';
import type { UiCarousel as UiCarouselElement } from 'silica-ui';
import { UiCarousel, UiCarouselSlide, UiButton } from 'silica-ui/react';

export function PillarsCarousel() {
  const ref = useRef<UiCarouselElement | null>(null);
  const [index, setIndex] = useState(0);

  return (
    <>
      <UiCarousel ref={ref} index={index} loop onUiCarouselChange={(e) => setIndex(e.detail.index)}>
        <UiCarouselSlide>Slide 1 content</UiCarouselSlide>
        <UiCarouselSlide>Slide 2 content</UiCarouselSlide>
      </UiCarousel>
      <UiButton size="sm" onUiClick={() => ref.current?.next()}>Next ({index + 1}/2)</UiButton>
    </>
  );
}`,
        html: `<ui-carousel loop label="Highlights">
  <ui-carousel-slide>Slide 1</ui-carousel-slide>
  <ui-carousel-slide>Slide 2</ui-carousel-slide>
</ui-carousel>`,
      },
      render: () => <CarouselControlledDemo />,
    },
    variantsDemo: {
      id: 'carousel-variants',
      title: 'Loop + Autoplay filament progress mode',
      description: 'Adding autoplay displays a calm progress filament along the scrubber and pauses automatically on hover or focus.',
      caption: 'Autoplay enabled (hover over deck to pause timer)',
      stretch: true,
      snippets: {
        react: `<UiCarousel loop autoplay interval={3500} size="sm" label="Automated release notes">
  <UiCarouselSlide>01 · Zero external runtime styles</UiCarouselSlide>
  <UiCarouselSlide>02 · Native Shadow DOM encapsulation</UiCarouselSlide>
  <UiCarouselSlide>03 · 100% WCAG 2.1 AA audited</UiCarouselSlide>
</UiCarousel>`,
        html: `<ui-carousel loop autoplay interval="3500" size="sm">...</ui-carousel>`,
      },
      render: () => (
        <UiCarousel loop autoplay interval={3500} size="sm" label="Automated release notes">
          <UiCarouselSlide>
            <div style={{ padding: 20 }}>
              <strong>01 · Zero-leak Shadow DOM</strong>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>Styles stay scoped while honoring global Chalk/Graphite tokens.</p>
            </div>
          </UiCarouselSlide>
          <UiCarouselSlide>
            <div style={{ padding: 20 }}>
              <strong>02 · Multi-framework bindings</strong>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>Ship React 19, Vue 3, Angular 17+, and Vanilla Web Components from one source.</p>
            </div>
          </UiCarouselSlide>
          <UiCarouselSlide>
            <div style={{ padding: 20 }}>
              <strong>03 · Focus-safe autoplay</strong>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>Hovering or focusing inside immediately pauses automatic slide advancement.</p>
            </div>
          </UiCarouselSlide>
        </UiCarousel>
      ),
    },
    sizesDemo: {
      id: 'carousel-sizes',
      title: 'Viewport height presets (sm 170px, md 190px, lg 240px)',
      description: 'Each size configures stage height and scrubber ergonomics for compact inline previews or full feature decks.',
      caption: 'sm (170px) vs lg (240px) viewport height',
      stretch: true,
      snippets: {
        react: `<UiCarousel size="sm">...</UiCarousel>
<UiCarousel size="lg">...</UiCarousel>`,
        html: `<ui-carousel size="sm">...</ui-carousel>
<ui-carousel size="lg">...</ui-carousel>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, width: '100%' }}>
          <UiCarousel size="sm" label="Compact deck">
            <UiCarouselSlide>
              <div style={{ padding: 18 }}><strong>size=&quot;sm&quot;</strong><p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>170px stage height.</p></div>
            </UiCarouselSlide>
            <UiCarouselSlide>
              <div style={{ padding: 18 }}><strong>Slide 2</strong></div>
            </UiCarouselSlide>
          </UiCarousel>
          <UiCarousel size="lg" label="Feature deck">
            <UiCarouselSlide>
              <div style={{ padding: 24 }}><strong>size=&quot;lg&quot;</strong><p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>240px tall presentation stage.</p></div>
            </UiCarouselSlide>
            <UiCarouselSlide>
              <div style={{ padding: 24 }}><strong>Slide 2</strong></div>
            </UiCarouselSlide>
          </UiCarousel>
        </div>
      ),
    },
    statesDemo: {
      id: 'carousel-states',
      title: 'Bounded vs Looped edge behavior',
      description: 'With loop={false}, Prev/Next controls cleanly disable at boundary slides; with loop={true}, navigation wraps endlessly.',
      caption: 'Bounded carousel at slide 0 disables Prev button automatically',
      stretch: true,
      snippets: {
        react: `<UiCarousel loop={false} index={0}>
  <UiCarouselSlide>First bounded slide (Prev disabled)</UiCarouselSlide>
  <UiCarouselSlide>Last bounded slide (Next disabled)</UiCarouselSlide>
</UiCarousel>`,
        html: `<ui-carousel index="0">...</ui-carousel>`,
      },
      render: () => (
        <UiCarousel loop={false} index={0} size="sm" label="Bounded slides">
          <UiCarouselSlide>
            <div style={{ padding: 20 }}><strong>Slide 1 (Start boundary)</strong><p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>Prev chevron stays disabled when loop is false.</p></div>
          </UiCarouselSlide>
          <UiCarouselSlide>
            <div style={{ padding: 20 }}><strong>Slide 2 (End boundary)</strong><p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>Next chevron disables here.</p></div>
          </UiCarouselSlide>
        </UiCarousel>
      ),
    },
    playground: {
      defaults: {
        size: 'md',
        loop: true,
        autoplay: false,
        interval: 4500,
        label: 'Feature walkthrough',
      },
      controls: [
        {
          key: 'size',
          label: 'Size',
          type: 'select',
          options: [
            { value: 'sm', label: 'sm' },
            { value: 'md', label: 'md' },
            { value: 'lg', label: 'lg' },
          ],
        },
        { key: 'loop', label: 'Loop', type: 'toggle' },
        { key: 'autoplay', label: 'Autoplay', type: 'toggle' },
        { key: 'interval', label: 'Interval (ms)', type: 'number' },
        { key: 'label', label: 'ARIA Label', type: 'text' },
      ],
      stretch: true,
      render: (v, logEvent) => (
        <UiCarousel
          key={`${String(v.size)}-${String(v.loop)}-${String(v.autoplay)}-${String(v.interval)}`}
          size={v.size as 'sm' | 'md' | 'lg'}
          loop={Boolean(v.loop)}
          autoplay={Boolean(v.autoplay)}
          interval={Number(v.interval) || 4500}
          label={String(v.label)}
          onUiCarouselChange={(e) => logEvent('ui-carousel-change', e.detail)}
        >
          <UiCarouselSlide>
            <div style={{ padding: 24 }}>
              <strong>Frame 01 · Surface Tokens</strong>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>Chalk &amp; Graphite dual themes calibrated for zero eye strain.</p>
            </div>
          </UiCarouselSlide>
          <UiCarouselSlide>
            <div style={{ padding: 24 }}>
              <strong>Frame 02 · Contour Optics</strong>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>1px dual-arc light borders appear strictly on lifted planes.</p>
            </div>
          </UiCarouselSlide>
          <UiCarouselSlide>
            <div style={{ padding: 24 }}>
              <strong>Frame 03 · Native Integration</strong>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>Drop cleanly into React 19, Vite, Vue, Angular, or static HTML.</p>
            </div>
          </UiCarouselSlide>
        </UiCarousel>
      ),
      snippets: {
        react: (v) =>
          `<UiCarousel\n  size="${v.size}"${v.loop ? '\n  loop' : ''}${v.autoplay ? `\n  autoplay\n  interval={${Number(v.interval) || 4500}}` : ''}\n  label="${v.label}"\n  onUiCarouselChange={(e) => console.log(e.detail)}\n>\n  <UiCarouselSlide>Frame 01</UiCarouselSlide>\n  <UiCarouselSlide>Frame 02</UiCarouselSlide>\n  <UiCarouselSlide>Frame 03</UiCarouselSlide>\n</UiCarousel>`,
        html: (v) =>
          `<ui-carousel size="${v.size}"${v.loop ? ' loop' : ''}${v.autoplay ? ` autoplay interval="${Number(v.interval) || 4500}"` : ''} label="${v.label}">\n  <ui-carousel-slide>Frame 01</ui-carousel-slide>\n  <ui-carousel-slide>Frame 02</ui-carousel-slide>\n</ui-carousel>`,
        vue: (v) => `<UiCarousel size="${v.size}"${v.loop ? ' loop' : ''}>...</UiCarousel>`,
        angular: (v) => `<ui-carousel size="${v.size}"${v.loop ? ' loop' : ''}>...</ui-carousel>`,
      },
    },
    propsApi: [
      { name: 'index', type: 'number', defaultValue: '0', description: 'Zero-based index of the visible slide.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Viewport heights of 170px, 190px, and 240px.' },
      { name: 'loop', type: 'boolean', defaultValue: 'false', description: 'Wraps cleanly from last slide back to first (and vice versa).' },
      { name: 'autoplay / interval', type: 'boolean / number', defaultValue: 'false / 4500', description: 'Enables timed advancement in milliseconds; pauses on hover/focus.' },
      { name: 'label / speed', type: 'string / number', defaultValue: "'Carousel'", description: 'Accessible region label and GSAP speed multiplier.' },
    ],
    eventsApi: [
      { name: 'ui-carousel-change / change (onUiCarouselChange)', payload: '{ index: number; previousIndex: number; total: number }', description: 'Emitted whenever the active slide index changes.' },
    ],
    methodsApi: [
      { name: 'goTo(index) / next() / prev()', signature: 'goTo(index: number): void', description: 'Imperatively jumps to a slide index or steps forward/backward.' },
    ],
    partsAndTokensApi: [
      { name: 'default (<ui-carousel-slide>)', kind: 'slot', description: 'Each slide wrapper renders inside the scrollable stage track.' },
      { name: 'root / stage / slide / prev / next / scrubber / scrub-lens', kind: 'csspart', description: 'Expose full control over arrows, viewport stage, and pill scrubber.' },
    ],
    a11yGuidelines: [
      'Carousel root carries role="region", aria-roledescription="carousel", and your custom label.',
      'Left/Right Arrow keys step slides when focused inside the deck.',
      'Autoplay automatically pauses on pointer hover or keyboard focus so assistive tech users are never interrupted.',
    ],
    customizationDemo: {
      id: 'carousel-custom',
      title: 'Card-grid showcase inside slides',
      description: 'Slides can host any Silica components or token previews cleanly.',
      caption: 'Multi-slide specimen cards',
      stretch: true,
      snippets: {
        react: `<UiCarousel size="sm" loop>
  <UiCarouselSlide>Token spec slide A</UiCarouselSlide>
  <UiCarouselSlide>Token spec slide B</UiCarouselSlide>
</UiCarousel>`,
        html: `<ui-carousel size="sm" loop>...</ui-carousel>`,
      },
      render: () => (
        <UiCarousel size="sm" loop label="Token comparison slides">
          <UiCarouselSlide>
            <div style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><strong>Chalk Surface</strong><div style={{ fontSize: 12, color: 'var(--muted)' }}>--surface: #fcfcfd</div></div>
              <span style={{ width: 28, height: 28, borderRadius: '8px 3px', background: '#fcfcfd', border: '1px solid #cdd1d9' }} />
            </div>
          </UiCarouselSlide>
          <UiCarouselSlide>
            <div style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><strong>Iris Accent</strong><div style={{ fontSize: 12, color: 'var(--muted)' }}>--accent: #5854b4 / #c7bdf2</div></div>
              <span style={{ width: 28, height: 28, borderRadius: '8px 3px', background: 'var(--accent)' }} />
            </div>
          </UiCarouselSlide>
        </UiCarousel>
      ),
    },
    bestPractices: {
      dos: [
        'Always provide a meaningful label prop describing the content set.',
        'Keep slide heights uniform or pick size="lg" when hosting dense card layouts.',
      ],
      donts: [
        'Do not rely on autoplay alone for essential navigation without keeping manual scrubber/arrow controls accessible.',
      ],
    },
  },
  {
    id: 'tabs',
    name: 'Tabs',
    tag: 'ui-tabs',
    subElements: ['ui-tab-panel'],
    reactExports: ['UiTabs', 'UiTabPanel'],
    subpathImport: 'silica-ui/tabs',
    category: 'Navigation',
    badges: ['Animated Lens', 'Vertical/Horizontal', 'WAI-ARIA'],
    summary:
      'Accessible tablist with an animated active sliding lens indicator, horizontal and vertical orientations, 36/44/52 px trigger heights, disabled panels, and automatic ARIA wiring.',
    usageNotes: [
      'Nest <UiTabPanel value="..." label="..."> children directly inside <UiTabs>.',
      'Pass value on <UiTabs> to select the initial or controlled panel, and update state on onUiTabsChange.',
      'Use orientation="vertical" for settings pages or left-rail sub-navigation inside larger views.',
    ],
    basicDemo: {
      id: 'tabs-basic',
      title: 'Horizontal tabs with animated lens indicator',
      description: 'The sliding lens tracks the selected tab label with GSAP deceleration physics.',
      caption: 'Controlled <UiTabs> synced with status indicator',
      stretch: true,
      snippets: {
        react: `import { useState } from 'react';
import { UiTabs, UiTabPanel } from 'silica-ui/react';

export function PackageTabs() {
  const [tab, setTab] = useState('overview');

  return (
    <UiTabs value={tab} onUiTabsChange={(e) => setTab(e.detail.value)}>
      <UiTabPanel value="overview" label="Overview">Matte surfaces with optional contour rims.</UiTabPanel>
      <UiTabPanel value="tokens" label="Tokens">Chalk and Graphite palettes.</UiTabPanel>
      <UiTabPanel value="adapters" label="Adapters">React 19, Vue 3, Angular 17+.</UiTabPanel>
    </UiTabs>
  );
}`,
        html: `<ui-tabs value="overview">
  <ui-tab-panel value="overview" label="Overview">...</ui-tab-panel>
  <ui-tab-panel value="tokens" label="Tokens">...</ui-tab-panel>
</ui-tabs>`,
      },
      render: () => (
        <UiTabs value="overview">
          <UiTabPanel value="overview" label="Overview">
            Matte Chalk &amp; Graphite surfaces calibrated for dense interfaces, pairing asymmetric corners with crisp hairline elevation.
          </UiTabPanel>
          <UiTabPanel value="tokens" label="Tokens">
            Semantic CSS variables (--canvas, --surface, --raised, --accent, --focus) switch instantly with data-theme.
          </UiTabPanel>
          <UiTabPanel value="adapters" label="Adapters">
            First-class React, Vue, and Angular adapters map custom events and reactive v-model/ControlValueAccessor bindings cleanly.
          </UiTabPanel>
        </UiTabs>
      ),
    },
    variantsDemo: {
      id: 'tabs-variants',
      title: 'Horizontal vs Vertical orientation',
      description: 'Switch orientation="vertical" for compact multi-pane setting groups.',
      caption: 'Vertical rail layout alongside standard horizontal rail',
      stretch: true,
      snippets: {
        react: `<UiTabs orientation="vertical" value="theme">
  <UiTabPanel value="theme" label="Theme">Light & Dark theme configuration.</UiTabPanel>
  <UiTabPanel value="security" label="Security">SSO & key rotation rules.</UiTabPanel>
  <UiTabPanel value="billing" label="Billing">Plan & invoice history.</UiTabPanel>
</UiTabs>`,
        html: `<ui-tabs orientation="vertical" value="theme">...</ui-tabs>`,
      },
      render: () => (
        <UiTabs orientation="vertical" value="theme">
          <UiTabPanel value="theme" label="Appearance">
            Switch between Chalk (#f2f3f5) and Graphite (#19191e) using data-theme=&quot;light&quot; or &quot;dark&quot;.
          </UiTabPanel>
          <UiTabPanel value="security" label="Security">
            Configure token rotation intervals, hardware keys, and IP allowlists.
          </UiTabPanel>
          <UiTabPanel value="billing" label="Billing">
            Active workspace seats and monthly invoice archive.
          </UiTabPanel>
        </UiTabs>
      ),
    },
    sizesDemo: {
      id: 'tabs-sizes',
      title: 'Trigger size tiers (sm 36px, md 44px, lg 52px)',
      description: 'Matches Silica button and input heights so inline toolbars align flush to the pixel.',
      caption: 'sm, md, and lg tablist bars',
      stretch: true,
      snippets: {
        react: `<UiTabs size="sm" value="a">...</UiTabs>
<UiTabs size="md" value="a">...</UiTabs>
<UiTabs size="lg" value="a">...</UiTabs>`,
        html: `<ui-tabs size="sm" value="a">...</ui-tabs>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
          <UiTabs size="sm" value="a">
            <UiTabPanel value="a" label="Small (36px)">Compact toolbar view.</UiTabPanel>
            <UiTabPanel value="b" label="Metrics">Secondary view.</UiTabPanel>
          </UiTabs>
          <UiTabs size="md" value="a">
            <UiTabPanel value="a" label="Medium (44px)">Standard section switcher.</UiTabPanel>
            <UiTabPanel value="b" label="Schema">Schema panel.</UiTabPanel>
          </UiTabs>
          <UiTabs size="lg" value="a">
            <UiTabPanel value="a" label="Large (52px)">Prominent page switcher.</UiTabPanel>
            <UiTabPanel value="b" label="Telemetry">Telemetry logs.</UiTabPanel>
          </UiTabs>
        </div>
      ),
    },
    statesDemo: {
      id: 'tabs-states',
      title: 'Disabled tab panel state',
      description: 'Disabled panels cannot be activated via pointer or arrow-key focus skips.',
      caption: 'Third panel locked with disabled',
      stretch: true,
      snippets: {
        react: `<UiTabs value="live">
  <UiTabPanel value="live" label="Live Preview">Interactive sandbox ready.</UiTabPanel>
  <UiTabPanel value="inspect" label="Tokens">Computed styles.</UiTabPanel>
  <UiTabPanel value="audit" label="Audit (Enterprise)" disabled>Locked.</UiTabPanel>
</UiTabs>`,
        html: `<ui-tabs value="live"><ui-tab-panel value="audit" label="Audit" disabled>Locked</ui-tab-panel></ui-tabs>`,
      },
      render: () => (
        <UiTabs value="live">
          <UiTabPanel value="live" label="Live Preview">Interactive preview rendered in real time.</UiTabPanel>
          <UiTabPanel value="inspect" label="Tokens">Active Chalk/Graphite tokens inspectable.</UiTabPanel>
          <UiTabPanel value="audit" label="Audit (Locked)" disabled>Enterprise plan required.</UiTabPanel>
        </UiTabs>
      ),
    },
    playground: {
      defaults: {
        orientation: 'horizontal',
        size: 'md',
        disableThird: false,
      },
      controls: [
        {
          key: 'orientation',
          label: 'Orientation',
          type: 'select',
          options: [
            { value: 'horizontal', label: 'horizontal' },
            { value: 'vertical', label: 'vertical' },
          ],
        },
        {
          key: 'size',
          label: 'Size',
          type: 'select',
          options: [
            { value: 'sm', label: 'sm (36px)' },
            { value: 'md', label: 'md (44px)' },
            { value: 'lg', label: 'lg (52px)' },
          ],
        },
        { key: 'disableThird', label: 'Disable Tab 3', type: 'toggle' },
      ],
      stretch: true,
      render: (v, logEvent) => (
        <UiTabs
          key={`${String(v.orientation)}-${String(v.size)}`}
          orientation={v.orientation as 'horizontal' | 'vertical'}
          size={v.size as 'sm' | 'md' | 'lg'}
          value="specs"
          onUiTabsChange={(e) => logEvent('ui-tabs-change', e.detail)}
        >
          <UiTabPanel value="specs" label="Specifications">
            Component metadata, Shadow DOM encapsulation, and custom property contracts.
          </UiTabPanel>
          <UiTabPanel value="usage" label="Code Usage">
            Framework bindings emit typed Props, Events, and Element refs.
          </UiTabPanel>
          <UiTabPanel value="benchmarks" label="Benchmarks" disabled={Boolean(v.disableThird)}>
            Verified zero-layout-shift transitions at 60fps across Chalk and Graphite themes.
          </UiTabPanel>
        </UiTabs>
      ),
      snippets: {
        react: (v) =>
          `<UiTabs\n  orientation="${v.orientation}"\n  size="${v.size}"\n  value="specs"\n  onUiTabsChange={(e) => console.log(e.detail)}\n>\n  <UiTabPanel value="specs" label="Specifications">Specs content</UiTabPanel>\n  <UiTabPanel value="usage" label="Code Usage">Usage content</UiTabPanel>\n  <UiTabPanel value="benchmarks" label="Benchmarks"${v.disableThird ? ' disabled' : ''}>Metrics</UiTabPanel>\n</UiTabs>`,
        html: (v) =>
          `<ui-tabs orientation="${v.orientation}" size="${v.size}" value="specs">\n  <ui-tab-panel value="specs" label="Specifications">Specs</ui-tab-panel>\n  <ui-tab-panel value="benchmarks" label="Benchmarks"${v.disableThird ? ' disabled' : ''}>Metrics</ui-tab-panel>\n</ui-tabs>`,
        vue: (v) => `<UiTabs orientation="${v.orientation}" size="${v.size}" v-model="activeTab">...</UiTabs>`,
        angular: (v) => `<ui-tabs orientation="${v.orientation}" size="${v.size}" value="specs">...</ui-tabs>`,
      },
    },
    propsApi: [
      { name: 'value (UiTabs)', type: 'string', defaultValue: 'first tab', description: 'Active tab value; switches active tab and triggers lens glide.' },
      { name: 'orientation (UiTabs)', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", description: 'Horizontal top rail or vertical side rail layout.' },
      { name: 'size (UiTabs)', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Sets 36 / 44 / 52 px tab button height.' },
      { name: 'value / label / disabled (UiTabPanel)', type: 'string / boolean', defaultValue: '—', description: 'Panel identifier, trigger caption, and lock flag.' },
    ],
    eventsApi: [
      { name: 'ui-tabs-change / change (onUiTabsChange)', payload: '{ value: string; label: string; index: number }', description: 'Emitted when the user activates a different enabled tab.' },
    ],
    partsAndTokensApi: [
      { name: 'root / tablist / lens / panels (UiTabs)', kind: 'csspart', description: 'Customize tablist background, active lens pill, or panels frame.' },
      { name: '--accent-soft / --accent / --line', kind: 'cssprop', description: 'Themes the sliding indicator lens and resting rail track.' },
    ],
    a11yGuidelines: [
      'Tablist sets aria-orientation dynamically ("horizontal" or "vertical").',
      'ArrowLeft/ArrowRight (horizontal) and ArrowUp/ArrowDown (vertical), plus Home/End, move focus smoothly across enabled tabs.',
      'Each button manages aria-selected and tabindex so only the active tab sits in the Page Tab order.',
    ],
    customizationDemo: {
      id: 'tabs-custom',
      title: 'Code vs Preview tab switcher styling',
      description: 'Compact sm horizontal tabs pair seamlessly inside code editors and component sandboxes.',
      caption: 'Compact sm switcher inside recessed surface',
      stretch: true,
      snippets: {
        react: `<UiTabs size="sm" value="preview" style={{ '--accent-soft': 'var(--paper)' } as React.CSSProperties}>
  <UiTabPanel value="preview" label="Preview">Rendered live component.</UiTabPanel>
  <UiTabPanel value="code" label="Source">Syntax highlighted JSX snippet.</UiTabPanel>
</UiTabs>`,
        html: `<ui-tabs size="sm" value="preview" style="--accent-soft: var(--paper);">...</ui-tabs>`,
      },
      render: () => (
        <UiTabs
          size="sm"
          value="preview"
          style={{ '--accent-soft': 'var(--paper)' } as CSSProperties}
        >
          <UiTabPanel value="preview" label="Preview">Rendered live Silica element.</UiTabPanel>
          <UiTabPanel value="code" label="Source">Syntax-highlighted JSX / HTML snippet.</UiTabPanel>
        </UiTabs>
      ),
    },
    bestPractices: {
      dos: [
        'Use Tabs to switch peer views in place without changing route context.',
        'Always provide short, single-phrase labels inside UiTabPanel label props.',
      ],
      donts: [
        'Do not use Tabs for sequential multi-step wizards with completion validation; use Stepper instead.',
      ],
    },
  },
  {
    id: 'stepper',
    name: 'Stepper',
    tag: 'ui-stepper',
    subElements: ['ui-step', 'ui-step-panel'],
    reactExports: ['UiStepper', 'UiStep', 'UiStepPanel'],
    subpathImport: 'silica-ui/stepper',
    category: 'Navigation',
    badges: ['Wizard', 'Linear/Free', 'Ref API'],
    summary:
      'Optical progression rail with continuous SVG conduit fill, split or inline panel layouts, linear step locking, per-step error/completed badges, and imperative flow controls.',
    usageNotes: [
      'Pair <UiStep stepId="..." label="..." description="..." /> declarations with matching <UiStepPanel stepId="..."> panes.',
      'Set linear when users must progress sequentially; blocked jumps fire onUiStepBlocked so you can show contextual feedback.',
      'Call next(), prev(), goTo(index), setStepState(index, state), or reset() on a ref to drive wizard buttons cleanly.',
    ],
    basicDemo: {
      id: 'stepper-basic',
      title: 'Interactive linear wizard with next/prev/reset controls',
      description: 'Clicking a future step in linear mode fires ui-step-blocked; clicking Back or Continue advances the conduit beam.',
      caption: 'Three-step release flow with linear locking',
      stretch: true,
      snippets: {
        react: `import { useRef, useState } from 'react';
import type { UiStepper as UiStepperElement } from 'silica-ui';
import { UiStepper, UiStep, UiStepPanel, UiButton } from 'silica-ui/react';

export function ReleaseStepper() {
  const stepperRef = useRef<UiStepperElement | null>(null);
  const [active, setActive] = useState(0);

  return (
    <>
      <UiStepper ref={stepperRef} active={active} linear onUiStepChange={(e) => setActive(e.detail.index)}>
        <UiStep stepId="tokens" label="Tokens" description="Check palettes" />
        <UiStep stepId="a11y" label="A11y" description="Keyboard pass" />
        <UiStep stepId="publish" label="Publish" description="Emit dist/" />
        <UiStepPanel stepId="tokens">Step 1 content</UiStepPanel>
        <UiStepPanel stepId="a11y">Step 2 content</UiStepPanel>
        <UiStepPanel stepId="publish">Step 3 content</UiStepPanel>
      </UiStepper>
      <UiButton size="sm" onUiClick={() => stepperRef.current?.next()}>Continue</UiButton>
    </>
  );
}`,
        html: `<ui-stepper active="0" linear>
  <ui-step step-id="tokens" label="Tokens" description="Check palettes"></ui-step>
  <ui-step step-id="publish" label="Publish" description="Emit dist/"></ui-step>
</ui-stepper>`,
      },
      render: () => <StepperWizardDemo />,
    },
    variantsDemo: {
      id: 'stepper-variants',
      title: 'Orientations (horizontal / vertical) & layout (split / inline)',
      description: 'Switch between horizontal wizard rails and vertical inline accordion-style stages.',
      caption: 'Vertical inline stepper for sidebar onboarding checklists',
      stretch: true,
      snippets: {
        react: `<UiStepper orientation="vertical" layout="inline" active={1}>
  <UiStep stepId="repo" label="Connect repository" completed />
  <UiStep stepId="env" label="Configure environment" />
  <UiStep stepId="deploy" label="Deploy preview" />
  <UiStepPanel stepId="repo">Connected successfully.</UiStepPanel>
  <UiStepPanel stepId="env">Add VITE_PUBLIC_API_URL to .env.</UiStepPanel>
  <UiStepPanel stepId="deploy">Waiting for environment step.</UiStepPanel>
</UiStepper>`,
        html: `<ui-stepper orientation="vertical" layout="inline" active="1">...</ui-stepper>`,
      },
      render: () => (
        <UiStepper orientation="vertical" layout="inline" active={1} label="Onboarding checklist">
          <UiStep stepId="repo" label="Connect repository" description="Synced main branch" completed />
          <UiStep stepId="env" label="Configure environment" description="Variables & tokens" />
          <UiStep stepId="deploy" label="Deploy preview" description="Edge target" />
          <UiStepPanel stepId="repo">Repository webhook active.</UiStepPanel>
          <UiStepPanel stepId="env">Set Chalk/Graphite default theme tokens and verify base path.</UiStepPanel>
          <UiStepPanel stepId="deploy">Final deployment triggers automatically on green build.</UiStepPanel>
        </UiStepper>
      ),
    },
    sizesDemo: {
      id: 'stepper-sizes',
      title: 'Size presets (sm, md, lg)',
      description: 'Adjusts node circle dimensions, conduit thickness, and plate typography.',
      caption: 'Compact sm rail vs spacious lg rail',
      stretch: true,
      snippets: {
        react: `<UiStepper size="sm" active={1}>...</UiStepper>
<UiStepper size="lg" active={1}>...</UiStepper>`,
        html: `<ui-stepper size="sm" active="1">...</ui-stepper>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%' }}>
          <UiStepper size="sm" active={1} label="Compact sm rail">
            <UiStep stepId="s1" label="Draft" completed />
            <UiStep stepId="s2" label="Review" />
            <UiStep stepId="s3" label="Live" />
          </UiStepper>
          <UiStepper size="lg" active={1} label="Large lg rail">
            <UiStep stepId="l1" label="Draft" description="Initial spec" completed />
            <UiStep stepId="l2" label="Review" description="Team sign-off" />
            <UiStep stepId="l3" label="Live" description="Global roll-out" />
          </UiStepper>
        </div>
      ),
    },
    statesDemo: {
      id: 'stepper-states',
      title: 'Completed, active, error & disabled node states',
      description: 'Pass completed, error, or disabled directly on <UiStep> or set them programmatically.',
      caption: 'Visual state badges across step nodes',
      stretch: true,
      snippets: {
        react: `<UiStepper active={2}>
  <UiStep stepId="done" label="Verified" status="completed" completed />
  <UiStep stepId="fail" label="DNS Check" status="error" error description="Record missing" />
  <UiStep stepId="cur" label="Retry" />
  <UiStep stepId="lock" label="Finalize" disabled />
</UiStepper>`,
        html: `<ui-stepper active="2">
  <ui-step step-id="done" label="Verified" completed></ui-step>
  <ui-step step-id="fail" label="DNS Check" error description="Record missing"></ui-step>
  <ui-step step-id="cur" label="Retry"></ui-step>
  <ui-step step-id="lock" label="Finalize" disabled></ui-step>
</ui-stepper>`,
      },
      render: () => (
        <UiStepper active={2} label="State matrix">
          <UiStep stepId="done" label="Verified" description="Passed" completed />
          <UiStep stepId="fail" label="DNS Check" description="TXT missing" error />
          <UiStep stepId="cur" label="Retry" description="Ready" />
          <UiStep stepId="lock" label="Finalize" description="Blocked" disabled />
        </UiStepper>
      ),
    },
    playground: {
      defaults: {
        orientation: 'horizontal',
        layout: 'split',
        size: 'md',
        linear: false,
        disabled: false,
      },
      controls: [
        {
          key: 'orientation',
          label: 'Orientation',
          type: 'select',
          options: [
            { value: 'horizontal', label: 'horizontal' },
            { value: 'vertical', label: 'vertical' },
          ],
        },
        {
          key: 'layout',
          label: 'Layout',
          type: 'select',
          options: [
            { value: 'split', label: 'split' },
            { value: 'inline', label: 'inline' },
          ],
        },
        {
          key: 'size',
          label: 'Size',
          type: 'select',
          options: [
            { value: 'sm', label: 'sm' },
            { value: 'md', label: 'md' },
            { value: 'lg', label: 'lg' },
          ],
        },
        { key: 'linear', label: 'Linear Lock', type: 'toggle' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
      ],
      stretch: true,
      render: (v, logEvent) => (
        <UiStepper
          key={`${String(v.orientation)}-${String(v.layout)}-${String(v.size)}`}
          orientation={v.orientation as 'horizontal' | 'vertical'}
          layout={v.layout as 'split' | 'inline'}
          size={v.size as 'sm' | 'md' | 'lg'}
          linear={Boolean(v.linear)}
          disabled={Boolean(v.disabled)}
          active={1}
          label="Playground workflow"
          onUiStepChange={(e) => logEvent('ui-step-change', { index: e.detail.index, stepId: e.detail.stepId })}
          onUiStepBlocked={(e) => logEvent('ui-step-blocked', e.detail)}
          onUiComplete={(e) => logEvent('ui-complete', e.detail)}
        >
          <UiStep stepId="account" label="Account" description="Identity" completed />
          <UiStep stepId="plan" label="Workspace" description="Region & tier" />
          <UiStep stepId="confirm" label="Confirm" description="Launch" />
          <UiStepPanel stepId="account">Workspace owner verified.</UiStepPanel>
          <UiStepPanel stepId="plan">Pick Chalk or Graphite default preset and storage region.</UiStepPanel>
          <UiStepPanel stepId="confirm">Summary ready for final confirmation.</UiStepPanel>
        </UiStepper>
      ),
      snippets: {
        react: (v) =>
          `<UiStepper\n  orientation="${v.orientation}"\n  layout="${v.layout}"\n  size="${v.size}"${v.linear ? '\n  linear' : ''}${v.disabled ? '\n  disabled' : ''}\n  active={1}\n  onUiStepChange={(e) => console.log(e.detail)}\n  onUiStepBlocked={(e) => console.log(e.detail)}\n>\n  <UiStep stepId="account" label="Account" completed />\n  <UiStep stepId="plan" label="Workspace" />\n  <UiStep stepId="confirm" label="Confirm" />\n</UiStepper>`,
        html: (v) =>
          `<ui-stepper orientation="${v.orientation}" layout="${v.layout}" size="${v.size}"${v.linear ? ' linear' : ''}${v.disabled ? ' disabled' : ''} active="1">\n  <ui-step step-id="account" label="Account" completed></ui-step>\n  <ui-step step-id="plan" label="Workspace"></ui-step>\n</ui-stepper>`,
        vue: (v) => `<UiStepper orientation="${v.orientation}" size="${v.size}" v-model="activeStep">...</UiStepper>`,
        angular: (v) => `<ui-stepper orientation="${v.orientation}" size="${v.size}" active="1">...</ui-stepper>`,
      },
    },
    propsApi: [
      { name: 'active (UiStepper)', type: 'number', defaultValue: '0', description: 'Zero-based index of the currently focused step.' },
      { name: 'orientation / layout', type: "'horizontal' | 'vertical' / 'split' | 'inline'", defaultValue: "'horizontal' / 'split'", description: 'Rail axis and whether stage panels sit below or inline beside nodes.' },
      { name: 'size / linear / disabled', type: "'sm' | 'md' | 'lg' / boolean", defaultValue: "'md' / false", description: 'Node scale, sequential progression lock, and full lock.' },
      { name: 'label / description / stepId (UiStep)', type: 'string', defaultValue: "''", description: 'Step headline, subtitle, and matching panel key.' },
      { name: 'status / completed / error / disabled (UiStep)', type: "'pending' | 'active' | 'completed' | 'error' | 'disabled' | boolean", defaultValue: "'pending'", description: 'Reflects validation outcome visually and via ARIA status.' },
    ],
    eventsApi: [
      { name: 'ui-step-change (onUiStepChange)', payload: '{ index, previousIndex, stepId, direction, step }', description: 'Fired when active step index changes.' },
      { name: 'ui-step-blocked (onUiStepBlocked)', payload: '{ index, stepId, reason }', description: 'Fired when linear lock or disabled state rejects navigation.' },
      { name: 'ui-complete (onUiComplete)', payload: '{ totalSteps: number }', description: 'Fired when next() is invoked from the final step.' },
    ],
    methodsApi: [
      { name: 'goTo(index) / next() / prev() / reset()', signature: 'goTo(index: number): boolean', description: 'Drives wizard flow imperatively and updates active conduit fill.' },
      { name: 'setStepState(index, state)', signature: "setStepState(index: number, state: 'completed' | 'error' | 'disabled' | 'active'): void", description: 'Updates validation state on an individual step.' },
    ],
    partsAndTokensApi: [
      { name: 'rail / conduit / conduit-fill / lens / node / plate / stage', kind: 'csspart', description: 'Fine-grained access to rail conduit, luminous fill beam, and step plates.' },
    ],
    a11yGuidelines: [
      'Rail declares aria-label and announces step transitions subtly via visually hidden live status.',
      'Arrow keys, Home, and End traverse step triggers; Space/Enter activates non-blocked steps.',
      'Step status badges convey completed/error icons and semantics without color-only cues.',
    ],
    customizationDemo: {
      id: 'stepper-custom',
      title: 'Step state updates via ref',
      description: 'Keep Stepper intuitive by marking completed steps cleanly and showing clear validation messaging.',
      caption: 'Error & recovery step badges',
      stretch: true,
      snippets: {
        react: `<UiStepper active={1}>
  <UiStep stepId="1" label="Dependencies" completed />
  <UiStep stepId="2" label="Schema Check" error description="1 missing token" />
  <UiStep stepId="3" label="Release" />
</UiStepper>`,
        html: `<ui-stepper active="1"><ui-step step-id="2" label="Schema Check" error></ui-step></ui-stepper>`,
      },
      render: () => (
        <UiStepper active={1} label="Error feedback example">
          <UiStep stepId="1" label="Dependencies" description="0 warnings" completed />
          <UiStep stepId="2" label="Schema Check" description="1 missing token" error />
          <UiStep stepId="3" label="Release" description="Pending" />
        </UiStepper>
      ),
    },
    bestPractices: {
      dos: [
        'Use linear when downstream steps depend directly on earlier validated form inputs.',
        'Bind unique stepId keys between <UiStep> and <UiStepPanel> so panel syncing stays deterministic.',
      ],
      donts: [
        'Do not crowd more than 5 horizontal steps on mobile viewports; switch to orientation="vertical" or compact sm size.',
      ],
    },
  },
];
