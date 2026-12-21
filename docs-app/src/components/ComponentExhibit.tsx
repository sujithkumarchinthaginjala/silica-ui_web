import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATALOG, CATALOG_CATEGORIES, catalogMatches, type CatalogCategory, type CatalogComponent } from '../data/catalog';
import { componentApi } from '../data/catalogApi';
import { Preview } from './DocumentationPreview';
import { SilButton, SilDialog, SilInput, SilSelect, SilSwitch } from './silicaBindings';
import { ArrowRightIcon, SearchIcon } from './Icons';
import { watchThemeSpecimen } from '../utils/exhibitionThemes';

const initialComponent = CATALOG.find(component => component.id === 'switch')!;
const themes = [{ id: 'light', name: 'Chalk' }, { id: 'dark', name: 'Graphite' }] as const;
type ExhibitTheme = (typeof themes)[number]['id'];

const plans = [
  { value: 'personal', label: 'Personal' },
  { value: 'team', label: 'Team' },
  { value: 'business', label: 'Business' },
];

function escapeAttribute(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function ComponentSpecimen({ component, theme }: { component: CatalogComponent; theme: ExhibitTheme }) {
  const [on, setOn] = useState(false);
  const [email, setEmail] = useState('maya@example.com');
  const [plan, setPlan] = useState('team');
  const [condition, setCondition] = useState(0);
  const [open, setOpen] = useState(false);
  const [interaction, setInteraction] = useState('');
  const selectRef = useRef<HTMLElementTagNameMap['sil-select']>(null);
  const dialogRef = useRef<HTMLElementTagNameMap['sil-dialog']>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const example = component.examples[condition];
  const invalid = email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  useEffect(() => {
    const surface = surfaceRef.current;
    if (surface) return watchThemeSpecimen(surface).disconnect;
  }, [theme]);

  useEffect(() => {
    const select = selectRef.current;
    if (!select) return;
    const observer = new MutationObserver(() => setOpen(select.hasAttribute('data-site-overlay-open')));
    observer.observe(select, { attributes: true, attributeFilter: ['data-site-overlay-open'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;
    const eventNames = new Set(['input', 'change', ...componentApi(component).flatMap(item => item.events.map(event => event.name))]);
    function report(event: Event) {
      const detail = (event as CustomEvent<{ value?: unknown; checked?: boolean; index?: number }>).detail;
      if (typeof detail?.checked === 'boolean') setInteraction(detail.checked ? 'Checked' : 'Unchecked');
      else if (typeof detail?.index === 'number') setInteraction('Item ' + (detail.index + 1));
      else if (typeof detail?.value === 'string' || typeof detail?.value === 'number') setInteraction(String(detail.value) || 'Empty');
      else setInteraction(event.type === 'sil-click' ? 'Activated' : event.type.replace(/^sil-/, '').replaceAll('-', ' '));
    }
    function reportClick(event: Event) {
      if (!eventNames.has('sil-click') && event.composedPath().some(target => target instanceof HTMLElement && target.localName === 'sil-button')) {
        setInteraction('Activated');
      }
    }
    eventNames.forEach(name => preview.addEventListener(name, report));
    preview.addEventListener('click', reportClick);
    return () => {
      eventNames.forEach(name => preview.removeEventListener(name, report));
      preview.removeEventListener('click', reportClick);
    };
  }, [component]);

  let state = interaction || (condition === 0 ? 'Ready' : example.title);
  let markup = example.markup;
  let controls;
  let preview;
  switch (component.id) {
    case 'switch':
      state = on ? 'On' : 'Off';
      markup = '<sil-switch' + (on ? ' checked' : '') + '>Notifications</sil-switch>';
      preview = <div className="exhibit-large-switch"><SilSwitch size="lg" checked={on} ariaLabel="Notifications" onSilSwitchChange={event => setOn(event.detail.checked)} /></div>;
      controls = <div className="exhibit-conditions" role="group" aria-label="Switch states">
        <button type="button" aria-pressed={!on} onClick={() => setOn(false)}>Off</button>
        <button type="button" aria-pressed={on} onClick={() => setOn(true)}>On</button>
      </div>;
      break;
    case 'input':
      state = !email ? 'Empty' : invalid ? 'Invalid email' : 'Valid email';
      markup = '<sil-input type="email" value="' + escapeAttribute(email) + '"' + (invalid ? ' error="Enter a complete email address."' : '') + '></sil-input>';
      preview = <SilInput size="lg" type="email" label="Email address" value={email} error={invalid ? 'Enter a complete email address.' : undefined} onSilInput={event => setEmail(event.detail.value)} />;
      controls = <div className="exhibit-conditions" role="group" aria-label="Email states">
        <button type="button" onClick={() => setEmail('maya@example.com')}>Valid</button>
        <button type="button" onClick={() => setEmail('maya@')}>Invalid</button>
        <button type="button" onClick={() => setEmail('')}>Empty</button>
      </div>;
      break;
    case 'select':
      state = open ? 'Expanded' : plans.find(item => item.value === plan)?.label || 'Choose a plan';
      markup = '<sil-select value="' + plan + '">…</sil-select>';
      preview = <SilSelect ref={selectRef} size="lg" aria-label="Workspace plan" value={plan} onSilSelectChange={event => setPlan(event.detail.value)}>
        {plans.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </SilSelect>;
      controls = <div className="exhibit-conditions">
        <button type="button" onClick={() => selectRef.current?.open()}>Expand options</button>
      </div>;
      break;
    case 'dialog':
      state = open ? 'Unsaved changes' : interaction || 'Closed';
      markup = '<sil-dialog label="Unsaved changes"' + (open ? ' open' : '') + '>…</sil-dialog>';
      preview = <>
        <SilButton size="lg" variant="primary" onSilClick={event => dialogRef.current?.show(event.currentTarget instanceof HTMLElement ? event.currentTarget : null)}>Review changes</SilButton>
        <SilDialog ref={dialogRef} label="Unsaved changes" size="sm" onSilDialogOpen={() => setOpen(true)} onSilDialogClose={() => setOpen(false)}>
          <div className="exhibit-dialog">
            <strong>Save your changes?</strong>
            <p>The workspace name was changed to Northstar Studio.</p>
            <div>
              <SilButton variant="secondary" onSilClick={() => { setInteraction('Discarded'); dialogRef.current?.close(); }}>Discard</SilButton>
              <SilButton variant="primary" onSilClick={() => { setInteraction('Saved'); dialogRef.current?.close(); }}>Save changes</SilButton>
            </div>
          </div>
        </SilDialog>
      </>;
      controls = <div className="exhibit-conditions">
        <button type="button" onClick={event => dialogRef.current?.show(event.currentTarget)}>Unsaved changes</button>
      </div>;
      break;
    default:
      preview = <Preview markup={example.markup} wide={component.wide} inheritTheme />;
      if (component.examples.length > 1) controls = <label className="exhibit-example-select">
        <span>Example</span>
        <select value={condition} onChange={event => { setCondition(Number(event.target.value)); setInteraction(''); }}>
          {component.examples.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
        </select>
      </label>;
  }

  const isCustom = ['switch', 'input', 'select', 'dialog'].includes(component.id);

  return (
    <div className="exhibit-specimen">
      <div className="exhibit-title">
        <div>
          <p className="drawing-caption">{component.category}</p>
          <h2 id="exhibit-specimen-title" tabIndex={-1}>{component.name}</h2>
        </div>
        <div className="exhibit-annotation">
          <span className="drawing-caption">Current state</span>
          <output aria-label="Current state" data-status={component.id === 'switch' && on ? 'active' : component.id === 'input' && invalid ? 'invalid' : undefined}>{state}</output>
          <Link className="drawing-link" to={`/components/${component.id}#api`}>API reference <ArrowRightIcon /></Link>
        </div>
      </div>
      <div className="exhibit-surface" ref={surfaceRef} data-theme={theme} data-switch={component.id === 'switch' ? (on ? 'on' : 'off') : undefined}>
        <div className="exhibit-drawing" aria-hidden="true" />
        <div className="exhibit-instrument" ref={isCustom ? undefined : previewRef} data-custom={isCustom || undefined}>
          {preview}
        </div>
      </div>
      {controls && <div className="exhibit-reading">{controls}</div>}
      <p className="exhibit-summary">{component.summary}</p>
      <pre className="exhibit-source" aria-label="Current markup"><code>{markup}</code></pre>
    </div>
  );
}

export function ComponentExhibit() {
  const [selected, setSelected] = useState(initialComponent);
  const [theme, setTheme] = useState<ExhibitTheme>('dark');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CatalogCategory | 'All'>('All');
  const visible = CATALOG.filter(item => (category === 'All' || item.category === category) && catalogMatches(item, query));

  function selectComponent(component: CatalogComponent) {
    setSelected(component);
    if (window.matchMedia('(max-width: 780px)').matches) {
      requestAnimationFrame(() => document.getElementById('exhibit-specimen-title')?.focus());
    }
  }

  return (
    <section className="component-exhibit" id="component-exhibit" aria-labelledby="exhibit-label">
      <div className="exhibit-frame">
        <div className="exhibit-header">
          <p className="drawing-caption" id="exhibit-label">Component exhibit</p>
          <a className="exhibit-index-jump drawing-link" href="#exhibit-index">Browse components</a>
          <div className="exhibit-conditions" role="group" aria-label="Exhibit theme">
            {themes.map(item => <button key={item.id} type="button" aria-pressed={theme === item.id} onClick={() => setTheme(item.id)}>{item.name}</button>)}
          </div>
        </div>
        <div className="exhibit-layout">
          <ComponentSpecimen key={selected.id} component={selected} theme={theme} />
          <aside className="exhibit-index" id="exhibit-index" aria-labelledby="exhibit-index-title">
            <div className="exhibit-index-heading">
              <h3 id="exhibit-index-title">Component index</h3>
              <output aria-live="polite" aria-label="Matching families">{visible.length} / {CATALOG.length}</output>
            </div>
            <label className="exhibit-search">
              <SearchIcon />
              <input aria-label="Search component exhibit" type="search" placeholder="Search components" value={query} onChange={event => setQuery(event.target.value)} />
            </label>
            <select aria-label="Component category" value={category} onChange={event => setCategory(event.target.value as CatalogCategory | 'All')}>
              <option value="All">All categories</option>
              {CATALOG_CATEGORIES.map(item => <option key={item}>{item}</option>)}
            </select>
            {visible.length > 0 ? <ul className="exhibit-index-list">
              {visible.map(item => <li key={item.id}>
                <button type="button" aria-pressed={selected.id === item.id} onClick={() => selectComponent(item)}>
                  <span>{item.name}</span><span aria-hidden="true">↗</span>
                </button>
              </li>)}
            </ul> : <p className="exhibit-no-results">No components match.</p>}
          </aside>
        </div>
      </div>
    </section>
  );
}
