import { useEffect, useRef, useState } from 'react';
import tokenStyles from 'silica-ui/tokens.css?raw';
import { DocumentationPage } from '../components/DocumentationShell';
import { CatalogCode, ExampleCard, Preview } from '../components/DocumentationPreview';
import { DESIGN_SECTIONS } from '../data/documentation';
import { FRAMEWORKS, type Framework } from '../data/catalogApi';
import { exampleThemeColors, SILICA_THEMES, type SilicaTheme, type SilicaThemeId } from '../data/themes';
import { SilButton, SilInput, SilSwitch } from '../components/silicaBindings';
import { CopyIcon, CheckIcon } from '../components/Icons';
import { watchThemeSpecimen } from '../utils/exhibitionThemes';
import type { CodeLanguage } from '../utils/syntaxHighlight';
import { usePageMeta } from '../utils/seo';

const rawTokens = new Map(Array.from(tokenStyles.matchAll(/^\s*(--sil-raw-[\w-]+):\s*([^;]+);/gm), match => [match[1], match[2].trim()]));
const rawValue = (name: string) => rawTokens.get('--sil-raw-' + name) ?? '';

const COLORS = [
  ['Canvas', 'canvas'], ['Surface', 'surface'], ['Raised', 'raised'], ['Paper', 'paper'],
  ['Hairline', 'line'], ['Solid edge', 'edge-solid'], ['Primary text', 'text'], ['Muted text', 'muted'],
  ['Accent', 'accent'], ['Accent hover', 'accent-hover'], ['Accent soft', 'accent-soft'], ['On accent', 'on-accent'], ['Focus ring', 'focus'],
  ['Index', 'index'], ['Success', 'success'], ['Warning', 'warning'], ['Danger', 'danger'],
] as const;
const colorToken = (name: string) => ['success', 'warning', 'danger'].includes(name) ? `--sil-color-status-${name}` : `--sil-${name}`;

const themeMarkup = `<sil-card>
  <strong slot="header">Workspace</strong>
  <sil-input label="Project" value="Silica Studio" size="sm"></sil-input>
  <div slot="footer" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
    <sil-badge variant="success">Ready</sil-badge>
    <sil-button size="sm" variant="primary">Create</sil-button>
  </div>
</sil-card>`;

const themeSetup: Record<Framework, { language: CodeLanguage; filename: string; code: string }> = {
  'HTML / JS': {
    language: 'html', filename: 'index.html (bundler)',
    code: `<!doctype html>
<html lang="en" data-theme="dark">
  <body>
    <sil-theme-switch mode="all"
      themes="light,dark,atelier,nocturne"
      aria-label="Theme"></sil-theme-switch>

    <script type="module">
      import 'silica-ui/tokens.css';
      import 'silica-ui/register/theme-switch';
      import { setTheme } from 'silica-ui';

      setTheme('dark');
      document.querySelector('sil-theme-switch')
        .addEventListener('sil-theme-change', event => {
          console.log(event.detail.theme);
        });
    </script>
  </body>
</html>`,
  },
  React: {
    language: 'tsx', filename: 'ThemeSwitcher.jsx',
    code: `import { useEffect } from 'react';
import { SilThemeSwitch } from 'silica-ui/react';
import { setTheme } from 'silica-ui';
import 'silica-ui/tokens.css';

export default function ThemeSwitcher() {
  useEffect(() => { setTheme('dark'); }, []);

  return (
    <SilThemeSwitch
      mode="all"
      themes={['light', 'dark', 'atelier', 'nocturne']}
      aria-label="Theme"
      onSilThemeChange={event => console.log(event.detail.theme)}
    />
  );
}`,
  },
  Vue: {
    language: 'vue', filename: 'ThemeSwitcher.vue',
    code: `<script setup>
import { onMounted } from 'vue';
import { SilThemeSwitch } from 'silica-ui/vue';
import { setTheme } from 'silica-ui';
import 'silica-ui/tokens.css';

onMounted(() => setTheme('dark'));
</script>

<template>
  <SilThemeSwitch mode="all"
    :themes="['light', 'dark', 'atelier', 'nocturne']"
    aria-label="Theme"
  />
</template>`,
  },
  Angular: {
    language: 'angular', filename: 'theme-switcher.component.ts',
    code: `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { setTheme } from 'silica-ui';
import 'silica-ui/register/theme-switch';

@Component({
  selector: 'app-theme-switcher',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <sil-theme-switch mode="all"
      themes="light,dark,atelier,nocturne"
      aria-label="Theme">
    </sil-theme-switch>
  \`,
})
export class ThemeSwitcherComponent {
  constructor() {
    setTheme('dark');
  }
}`,
  },
};

function ThemeSpecimen({ theme }: { theme: SilicaTheme }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scope.current) return;
    return watchThemeSpecimen(scope.current).disconnect;
  }, [theme.id]);

  return (
    <article className="foundation-theme-card" data-theme-card={theme.id}>
      <div className="foundation-theme-heading">
        <div className="foundation-theme-name"><h3>{theme.name}</h3><span>{theme.scheme}</span></div>
        <code>data-theme="{theme.id}"</code>
        <p>{theme.description}</p>
      </div>
      <div ref={scope} className="foundation-theme-preview" data-theme={theme.id}>
        <Preview markup={themeMarkup} inheritTheme />
      </div>
      <div className="foundation-theme-palette" aria-label={`${theme.name} core palette`}>
        {(['canvas', 'surface', 'text', 'accent'] as const).map(role => (
          <div key={role}>
            <span style={{ background: rawValue(`${theme.palette}-${role}`) }} aria-hidden="true" />
            <small>{role}</small>
          </div>
        ))}
      </div>
    </article>
  );
}

function ThemeSetup() {
  const [framework, setFramework] = useState<Framework>('React');
  const example = themeSetup[framework];

  return (
    <>
      <div className="catalog-framework-tabs" role="group" aria-label="Theme setup framework">
        {FRAMEWORKS.map(item => <button type="button" key={item} aria-pressed={framework === item} onClick={() => setFramework(item)}>{item}</button>)}
      </div>
      {framework === 'Angular' && <CatalogCode language="css" filename="styles.css" code={`@import 'silica-ui/tokens.css';`} />}
      <CatalogCode language={example.language} filename={example.filename} code={example.code} />
    </>
  );
}

const TYPE_RAMP = [
  ['Extra small', 'xs', 'Metadata and compact labels'],
  ['Small', 'sm', 'Small controls'],
  ['Medium', 'md', 'Default controls'],
  ['Large', 'lg', 'Large controls'],
  ['Body', 'body', 'Interface copy'],
  ['Dialog', 'dialog', 'Dialog titles'],
] as const;
const SPACING = [
  ['none', '0'], ['micro', '1'], ['xs', '2'], ['3', '3'], ['sm', '4'], ['md', '6'], ['lg', '8'],
  ['raw-10', '10'], ['xl', '12'], ['raw-16', '16'],
] as const;
const RADII = ['sm', 'md', 'lg', 'card', 'raised', 'raised-outer', 'contour', 'item', 'icon', 'xl', 'pill'];

const elevationMarkup = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px">
  <sil-card variant="glass">
    <strong slot="header">Resting surface</strong>
    <p>The default matte card surface.</p>
    <sil-button variant="default" size="sm">Default action</sil-button>
  </sil-card>
  <sil-card variant="elevated">
    <strong slot="header">Elevated surface</strong>
    <p>Open the select to inspect its overlay and contour.</p>
    <sil-select value="studio" aria-label="Workspace">
      <option value="studio">Silica Studio</option>
      <option value="archive">Archive</option>
    </sil-select>
  </sil-card>
</div>`;

const sizingMarkup = ['sm', 'md', 'lg'].map(size => `<div style="display:grid;gap:10px">
  <strong>${size.toUpperCase()} · ${rawValue('height-' + size)}</strong>
  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">
    <sil-input size="${size}" placeholder="Input ${size}" style="flex:1;min-width:130px"></sil-input>
    <sil-select size="${size}" value="a" aria-label="Select ${size}" style="flex:1;min-width:130px">
      <option value="a">Option A</option>
      <option value="b">Option B</option>
    </sil-select>
    <sil-button size="${size}" variant="accent">Button</sil-button>
  </div>
</div>`).join('\n');

const motionMarkup = ['0.4', '0.8', '1.2'].map(speed => `<div style="display:grid;gap:8px">
  <strong>${speed} — ${speed === '0.4' ? 'Snappy' : speed === '0.8' ? 'Calibrated' : 'Unhurried'}</strong>
  <sil-tabs value="overview" speed="${speed}" size="md">
    <sil-tab-panel value="overview" label="Overview"></sil-tab-panel>
    <sil-tab-panel value="activity" label="Activity"></sil-tab-panel>
    <sil-tab-panel value="settings" label="Settings"></sil-tab-panel>
  </sil-tabs>
</div>`).join('\n');

function TokenSpecimen() {
  const surface = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<SilicaThemeId>('dark');
  const [size, setSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [name, setName] = useState('Northstar');
  const [saved, setSaved] = useState(false);
  const controlHeight = { sm: 36, md: 44, lg: 52 }[size];
  const themeName = SILICA_THEMES.find(item => item.id === theme)?.name;
  useEffect(() => {
    if (surface.current) return watchThemeSpecimen(surface.current).disconnect;
  }, [theme]);

  return (
    <section id="live-tokens" className="catalog-detail-section">
      <h2>Live tokens</h2>
      <div className="foundation-controls">
        <label>Specimen theme<select value={theme} onChange={event => setTheme(event.target.value as SilicaThemeId)}>
          {SILICA_THEMES.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Control size<select value={size} onChange={event => setSize(event.target.value as 'sm' | 'md' | 'lg')}>
          <option value="sm">Small</option><option value="md">Medium</option><option value="lg">Large</option>
        </select></label>
      </div>
      <div className="foundation-live-surface" ref={surface} data-theme={theme} style={exampleThemeColors(theme)}>
        <SilButton size={size} onSilClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save workspace'}</SilButton>
        <SilInput label="Workspace" size={size} value={name} onSilInput={event => {
          setName(event.detail.value);
          setSaved(false);
        }} />
        <SilSwitch size={size}>Updates</SilSwitch>
      </div>
      <output className="foundation-live-value">{themeName} ? {controlHeight} px standard control</output>
    </section>
  );
}

export default function DesignSystemPage() {
  const [copied, setCopied] = useState<string | null>(null);
  usePageMeta('Design system', 'Explore the exact Silica UI 1.1.1 themes, semantic colors, typography, spacing, radii, component sizes and motion tokens.');

  async function copyToken(token: string) {
    try {
      await navigator.clipboard.writeText(`var(${token})`);
      setCopied(token);
    } catch {
      setCopied(null);
    }
  }

  return (
    <DocumentationPage area="design-system" title="Design system" description="The foundations of Silica UI 1.1.1. Explore the packaged themes, semantic design tokens, and interactive component specimens." sections={DESIGN_SECTIONS}>
      <TokenSpecimen />
      <section id="theme-overview" className="catalog-detail-section foundation-section">
        <h2>Themes</h2>
        <p>Silica themes share the same component geometry, typography, and interaction patterns. Each palette sets its own surface, text, accent, and status colors through semantic tokens.</p>
        <div className="foundation-theme-grid">
          {SILICA_THEMES.map(theme => <ThemeSpecimen key={theme.id} theme={theme} />)}
        </div>
      </section>

      <section id="colors" className="catalog-detail-section foundation-section">
        <h2>Colors & palettes</h2>
        <p>Compare the exact packaged colors across themes. Click a token to copy its semantic CSS variable, which resolves to the active theme’s value.</p>
        <div className="foundation-color-matrix" role="table" aria-label="Semantic color tokens by theme">
          <div className="foundation-color-matrix-header" role="row">
            <span role="columnheader">Token</span>
            {SILICA_THEMES.map(theme => <span key={theme.id} role="columnheader">{theme.name}</span>)}
          </div>
          {COLORS.map(([label, name]) => {
            const token = colorToken(name);
            return <div className="foundation-color-matrix-row" key={name} role="row" data-color-role={name}>
              <div className="foundation-color-role" role="rowheader">
                <button type="button" className="foundation-copy-token" onClick={() => void copyToken(token)} aria-label={`Copy ${token}`}>
                  <span><strong>{label}</strong><code>{token}</code></span>
                  {copied === token ? <CheckIcon /> : <CopyIcon />}
                </button>
              </div>
              {SILICA_THEMES.map(theme => {
                const color = rawValue(`${theme.palette}-${name}`);
                return <div role="cell" data-palette={theme.id} className="foundation-color-cell" key={theme.id}>
                  <span className="foundation-color-swatch" style={{ background: color }} aria-hidden="true" />
                  <span><span className="foundation-color-theme-name">{theme.name}</span><code>{color.toUpperCase()}</code></span>
                </div>;
              })}
            </div>;
          })}
        </div>
        <span className="sr-only" aria-live="polite">{copied ? `Copied ${copied}` : ''}</span>
      </section>

      <section id="themes" className="catalog-detail-section foundation-section">
        <h2>Theme setup & tokens</h2>
        <p>Import <code>silica-ui/tokens.css</code> once and initialize the root with <code>setTheme()</code>. The new Theme Switch applies the selected palette and synchronizes with the document automatically. Use <code>light</code> for Chalk, <code>dark</code> for Graphite, <code>atelier</code> for Atelier, or <code>nocturne</code> for Nocturne.</p>
        <ThemeSetup />
        <p>Use the semantic variables in your own styles so surrounding surfaces respond to the same theme as Silica components.</p>
        <CatalogCode language="css" filename="app.css" code={`body {
  background: var(--sil-canvas);
  color: var(--sil-text);
}

.workspace {
  background: var(--sil-surface);
  border: 1px solid var(--sil-line);
  border-radius: var(--sil-radius-card);
  padding: var(--sil-space-md);
}

.workspace:focus-visible {
  outline: 2px solid var(--sil-focus);
}`} />
      </section>

      <section id="typography" className="catalog-detail-section foundation-section">
        <h2>Typography</h2>
        <p>Silica uses a system-friendly sans serif stack and monospace for technical labels and numeric data.</p>
        <div className="foundation-type-hero">
          <div><span className="foundation-muted">Sans serif</span><div className="foundation-type-sample">Aa</div><code>--sil-font-family-sans</code></div>
          <div><span className="foundation-muted">Monospace</span><div className="foundation-type-sample foundation-mono">Aa</div><code>--sil-font-family-mono</code></div>
        </div>
        <div className="foundation-table">
          {TYPE_RAMP.map(([label, key, description]) => <div className="foundation-type-row" key={key}>
            <div><strong>{label}</strong><span>{description}</span></div>
            <span className="foundation-type-row-sample" style={{ fontSize: `var(--sil-font-size-${key})` }}>Silica UI</span>
            <code>{rawValue('font-size-' + key)}</code>
          </div>)}
        </div>
      </section>

      <section id="spacing" className="catalog-detail-section foundation-section">
        <h2>Spacing scale</h2>
        <p>The spacing scale is built on a 4px increment. Use the token values to align controls, content and layouts.</p>
        <div className="foundation-table">
          {SPACING.map(([alias, step]) => {
            const token = alias.startsWith('raw-') ? `--sil-raw-space-${step}` : `--sil-space-${alias}`;
            return <div key={step} className="foundation-spacing-row"><code>{token}</code><div className="foundation-spacing-track"><i style={{ width: `calc(var(${token}) * 3)` }} /></div><span>{rawValue('space-' + step)}</span></div>;
          })}
        </div>
      </section>

      <section id="border-radius" className="catalog-detail-section foundation-section">
        <h2>Border radius</h2>
        <p>Asymmetric corners give Silica controls and surfaces their distinct shape. Each specimen uses the actual radius variable.</p>
        <div className="foundation-grid foundation-radius-grid">
          {RADII.map(radius => <div key={radius} className="foundation-radius-card">
            <div className="foundation-radius-sample" style={{ borderRadius: `var(--sil-radius-${radius})` }} />
            <strong>{radius}</strong><code>--sil-radius-{radius}</code><span>{rawValue('radius-' + radius)}</span>
          </div>)}
        </div>
      </section>

      <section id="elevation" className="catalog-detail-section foundation-section">
        <h2>Elevation & contours</h2>
        <p>Compare resting and elevated card variants. Open the select menu to see the actual overlay surface and contour behavior.</p>
        <ExampleCard example={{ title: 'Surface elevation', markup: elevationMarkup }} wide />
      </section>

      <section id="sizing" className="catalog-detail-section foundation-section">
        <h2>Component sizing</h2>
        <p>Small, medium and large controls share the 36px, 44px and 52px heights from the packaged design tokens.</p>
        <ExampleCard example={{ title: 'Control size comparison', markup: sizingMarkup }} wide />
      </section>

      <section id="motion" className="catalog-detail-section foundation-section">
        <h2>Motion & transitions</h2>
        <p>Silica 1.1.1 uses lightweight native motion with zero runtime dependencies. Compare speed values using the tab component. All transitions respect the reduced-motion preference.</p>
        <ExampleCard example={{ title: 'Motion speed comparison', markup: motionMarkup }} wide />
      </section>

    </DocumentationPage>
  );
}
