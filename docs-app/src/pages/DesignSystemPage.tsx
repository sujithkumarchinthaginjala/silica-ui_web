import 'silica-ui/register';
import { useState } from 'react';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { rawValue } from '../data/cssBundles';
import { DocumentationPage } from '../components/DocumentationShell';
import { CatalogCode, ExampleCard, Preview } from '../components/DocumentationPreview';
import { CssBundleImports, CssBundleInventory, CssClassReference } from '../components/CssBundleReference';
import { DESIGN_SECTIONS } from '../data/documentation';
import { FRAMEWORKS, type Framework } from '../data/catalogApi';
import { SILICA_THEMES, type SilicaTheme } from '../data/themes';
import { CopyIcon, CheckIcon } from '../components/Icons';
import type { CodeLanguage } from '../utils/syntaxHighlight';
import { usePageMeta } from '../utils/seo';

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
  <div slot="footer" class="sil-split sil-gap-2">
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
      import 'silica-ui/all.css';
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
import 'silica-ui/all.css';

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
import 'silica-ui/all.css';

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
  return (
    <article className="foundation-theme-card" data-theme-card={theme.id}>
      <div className="foundation-theme-heading">
        <div className="foundation-theme-name"><h3>{theme.name}</h3><span>{theme.scheme}</span></div>
        <code>data-theme="{theme.id}"</code>
        <p>{theme.description}</p>
      </div>
      <div className="foundation-theme-preview" data-theme={theme.id}>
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
      {framework === 'Angular' && <CatalogCode language="css" filename="styles.css" code={`@import 'silica-ui/all.css';`} />}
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

const elevationMarkup = `<div class="sil-grid sil-gap-4" style="--sil-grid-min:240px">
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

const sizingMarkup = ['sm', 'md', 'lg'].map(size => `<div class="sil-stack sil-gap-3">
  <strong>${size.toUpperCase()} · ${rawValue('height-' + size)}</strong>
  <div class="sil-row sil-gap-3">
    <sil-input size="${size}" placeholder="Input ${size}" class="sil-flex-1" style="min-width:130px"></sil-input>
    <sil-select size="${size}" value="a" aria-label="Select ${size}" class="sil-flex-1" style="min-width:130px">
      <option value="a">Option A</option>
      <option value="b">Option B</option>
    </sil-select>
    <sil-button size="${size}" variant="accent">Button</sil-button>
  </div>
</div>`).join('\n');

const motionMarkup = ['0.4', '0.8', '1.2'].map(speed => `<div class="sil-stack sil-gap-2">
  <strong>${speed} — ${speed === '0.4' ? 'Snappy' : speed === '0.8' ? 'Calibrated' : 'Unhurried'}</strong>
  <sil-tabs value="overview" speed="${speed}" size="md">
    <sil-tab-panel value="overview" label="Overview"></sil-tab-panel>
    <sil-tab-panel value="activity" label="Activity"></sil-tab-panel>
    <sil-tab-panel value="settings" label="Settings"></sil-tab-panel>
  </sil-tabs>
</div>`).join('\n');

const layoutFlexMarkup = `<div class="sil-card-matte sil-stack sil-gap-4">
  <div class="sil-split">
    <div class="sil-stack sil-gap-1">
      <span class="sil-eyebrow">sil-split + sil-stack</span>
      <h3 class="sil-heading">Project workspace</h3>
      <p class="sil-subheading">Compose rows, stacks, and flex primitives with zero custom CSS.</p>
    </div>
    <div class="sil-row sil-gap-2">
      <sil-badge variant="success">Live</sil-badge>
      <sil-button size="sm" variant="primary">Deploy</sil-button>
    </div>
  </div>
  <div class="sil-row sil-gap-3">
    <sil-input class="sil-flex-1" placeholder="Search members..." aria-label="Search members"></sil-input>
    <sil-button size="sm" variant="secondary">Invite</sil-button>
  </div>
</div>`;

const layoutGridMarkup = `<div class="sil-grid sil-gap-4" style="--sil-grid-min:200px">
  <div class="sil-stat">
    <span class="sil-stat-label">Active users</span>
    <span class="sil-stat-value">2,840</span>
  </div>
  <div class="sil-card-matte sil-stack sil-gap-2">
    <span class="sil-eyebrow">sil-card-matte</span>
    <p class="sil-subheading">Resting surface with Silica opposite-diagonal radii.</p>
  </div>
  <div class="sil-card-raised sil-stack sil-gap-2">
    <span class="sil-eyebrow">sil-card-raised</span>
    <p class="sil-subheading">Elevated surface with lip highlight and shadow.</p>
  </div>
</div>`;

const utilityMarkup = `<div class="sil-panel sil-stack sil-gap-4">
  <div class="sil-stack sil-gap-1">
    <span class="sil-eyebrow">Workspace health</span>
    <h3 class="sil-heading">System status</h3>
    <p class="sil-caption">Theme-aware colors, typography and asymmetric radii.</p>
  </div>
  <div class="sil-grid sil-gap-2" style="--sil-grid-min:120px">
    <div class="sil-success-soft sil-radius sil-p-3">Operational</div>
    <div class="sil-warning-soft sil-radius sil-p-3">Maintenance</div>
    <div class="sil-danger-soft sil-radius sil-p-3">Incident</div>
  </div>
  <div class="sil-surface sil-radius-lg sil-border sil-p-4 sil-stack sil-gap-2">
    <strong class="sil-text-lg sil-font-semibold">99.98% uptime</strong>
    <span class="sil-caption">Last 30 days</span>
  </div>
</div>`;

export default function DesignSystemPage() {
  const [copied, setCopied] = useState<string | null>(null);
  usePageMeta('Design system', 'Explore Silica UI ' + PACKAGE_INFO.version + ' themes, semantic colors, typography, spacing, radii, component sizes and motion tokens.');

  async function copyToken(token: string) {
    try {
      await navigator.clipboard.writeText(`var(${token})`);
      setCopied(token);
    } catch {
      setCopied(null);
    }
  }

  return (
    <DocumentationPage area="design-system" title="Design system" description={`The foundations of Silica UI ${PACKAGE_INFO.version}. Explore the packaged themes, semantic design tokens, and interactive component specimens.`} sections={DESIGN_SECTIONS}>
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
        <p>Import <code>silica-ui/all.css</code> once and initialize the root with <code>setTheme()</code>. The Theme Switch applies the selected palette and synchronizes with the document automatically. Use <code>light</code> for Chalk, <code>dark</code> for Graphite, <code>atelier</code> for Atelier, or <code>nocturne</code> for Nocturne.</p>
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

      <section id="css-bundles" className="catalog-detail-section foundation-section">
        <h2>CSS bundles</h2>
        <p>Silica provides layout.css, utilities.css and all.css alongside tokens.css and styles.css. Base, layout and utility rules use cascade layers in that order, allowing your unlayered application styles to override them. Tokens can be imported on their own.</p>
        <CssBundleImports />
        <CssBundleInventory />
      </section>

      <section id="layout-utilities" className="catalog-detail-section foundation-section">
        <h2>Layout &amp; utilities</h2>
        <p>Combine semantic layout primitives with theme-aware surface and typography classes. These examples use the actual packaged stylesheets and can be copied for any supported framework.</p>
        {[{ title: 'Flex, stack & split primitives', markup: layoutFlexMarkup }, { title: 'Responsive grid & surface archetypes', markup: layoutGridMarkup }, { title: 'Theme-aware utility classes', markup: utilityMarkup }].map(example => <div className="catalog-example-section" key={example.title}><h3>{example.title}</h3><ExampleCard example={example} wide /></div>)}
        <div className="foundation-table" role="table" aria-label="Layout and utility classes">
          <div className="foundation-type-row" role="row">
            <div role="rowheader"><strong>Flex &amp; Stack</strong><span><code>.sil-flex</code>, <code>.sil-stack</code>, <code>.sil-row</code>, <code>.sil-split</code>, <code>.sil-center</code>, <code>.sil-flex-1</code></span></div>
            <span role="cell" className="foundation-muted">Direction, wrapping &amp; alignment</span>
            <code role="cell">layout.css</code>
          </div>
          <div className="foundation-type-row" role="row">
            <div role="rowheader"><strong>Grid &amp; Columns</strong><span><code>.sil-grid</code>, <code>.sil-cols-2</code>, <code>.sil-cols-6</code>, <code>.sil-cols-12</code>, <code>.sil-cols-md-3</code>, <code>.sil-span-full</code></span></div>
            <span role="cell" className="foundation-muted">Auto-fit or fixed columns. Responsive breakpoints at 640, 768 and 1024px.</span>
            <code role="cell">layout.css</code>
          </div>
          <div className="foundation-type-row" role="row">
            <div role="rowheader"><strong>Spacing</strong><span><code>.sil-gap-4</code>, <code>.sil-p-md</code>, <code>.sil-px-3</code>, <code>.sil-py-2</code>, <code>.sil-mt-2</code></span></div>
            <span role="cell" className="foundation-muted">4px rhythm &amp; logical properties</span>
            <code role="cell">layout.css</code>
          </div>
          <div className="foundation-type-row" role="row">
            <div role="rowheader"><strong>Surfaces &amp; Type</strong><span><code>.sil-card-matte</code>, <code>.sil-card-raised</code>, <code>.sil-panel</code>, <code>.sil-stat</code>, <code>.sil-glass</code>, <code>.sil-eyebrow</code>, <code>.sil-heading</code>, <code>.sil-prose</code></span></div>
            <span role="cell" className="foundation-muted">Theme-aware surfaces &amp; text</span>
            <code role="cell">utilities.css</code>
          </div>
        </div>
        <CssClassReference />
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
        <p>Silica UI uses lightweight native motion with zero runtime dependencies. Compare speed values using the tab component. All transitions respect the reduced-motion preference.</p>
        <ExampleCard example={{ title: 'Motion speed comparison', markup: motionMarkup }} wide />
      </section>

    </DocumentationPage>
  );
}
