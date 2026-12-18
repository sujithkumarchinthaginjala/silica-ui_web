import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Snackbar, UiButton, UiCard, UiInput, UiTabPanel, UiTabs, UiToggle } from 'silica-ui/react';
import { CodeBlock } from '../components/CodeBlock';
import { DemoBlock } from '../components/DemoBlock';
import { DocsLayout, type TocItem } from '../components/DocsLayout';
import { ArrowRightIcon } from '../components/Icons';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { useTheme } from '../context/ThemeContext';
import { usePageMeta } from '../utils/seo';

interface GettingStartedPageProps {
  onOpenSearch: () => void;
}

const TOC: TocItem[] = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'installation', label: 'Installation' },
  { id: 'project-setup', label: 'Project Setup' },
  { id: 'importing-components', label: 'Importing Components' },
  { id: 'theme-configuration', label: 'Theme Configuration' },
  { id: 'basic-usage', label: 'Basic Live Usage' },
  { id: 'customization', label: 'Customization' },
];

export default function GettingStartedPage({ onOpenSearch }: GettingStartedPageProps) {
  const { theme, setTheme, contourOn, toggleContour, solidEdges, toggleSolidEdges, motionSpeed, setMotionSpeed } = useTheme();
  const [frameworkTab, setFrameworkTab] = useState<'react' | 'vanilla' | 'vue' | 'angular'>('react');
  const [sampleTitle, setSampleTitle] = useState('Production Token Kit');
  const [sampleStrict, setSampleStrict] = useState(true);

  usePageMeta(
    'Getting Started',
    `Install ${PACKAGE_INFO.name} v${PACKAGE_INFO.version}, configure Chalk & Graphite themes, and integrate React, Vue, Angular, or Vanilla JS.`
  );

  const frameworkSnippets: Record<'react' | 'vanilla' | 'vue' | 'angular', { code: string; lang: 'tsx' | 'ts' | 'vue' | 'angular'; title: string }> = {
    react: {
      lang: 'tsx',
      title: 'React 18 / 19 (src/main.tsx & component)',
      code: `// main.tsx
import 'silica-ui/styles.css';
import { registerAll } from 'silica-ui/react';
registerAll();

// WorkspaceForm.tsx
import { useState } from 'react';
import { UiButton, UiInput, Snackbar } from 'silica-ui/react';

export function WorkspaceForm() {
  const [name, setName] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); Snackbar.show({ message: \`Saved \${name}\`, variant: 'success' }); }}>
      <UiInput label="Project Name" required value={name} onUiInput={(e) => setName(e.detail.value)} />
      <UiButton type="submit" variant="primary">Create</UiButton>
    </form>
  );
}`,
    },
    vanilla: {
      lang: 'ts',
      title: 'Vanilla JS / ESM (full or tree-shakeable)',
      code: `import 'silica-ui/styles.css';
import { registerAll, Snackbar, Toast } from 'silica-ui';
// Or cherry-pick single subpaths:
// import 'silica-ui/button';
// import 'silica-ui/input';

registerAll();

document.querySelector('ui-button')?.addEventListener('ui-click', () => {
  Toast.show({ title: 'Ready', variant: 'success' });
});`,
    },
    vue: {
      lang: 'vue',
      title: 'Vue 3 (v-model wrappers from silica-ui/vue)',
      code: `// vite.config.ts -> compilerOptions: { isCustomElement: (tag) => tag.startsWith('ui-') }
<script setup lang="ts">
import { ref } from 'vue';
import 'silica-ui/styles.css';
import { UiInput, UiButton } from 'silica-ui/vue';

const email = ref('');
</script>

<template>
  <UiInput v-model="email" type="email" label="Work Email" required />
  <UiButton variant="primary">Continue</UiButton>
</template>`,
    },
    angular: {
      lang: 'angular',
      title: 'Angular 17+ (Standalone directives & CVA)',
      code: `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import 'silica-ui/styles.css';
import 'silica-ui/register';
import { SILICA_UI_DIRECTIVES } from 'silica-ui/angular';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, ...SILICA_UI_DIRECTIVES],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: '<ui-input [formControl]="slugControl" label="Slug"></ui-input>'
})
export class SetupComponent {
  slugControl = new FormControl('silica-app');
}`,
    },
  };

  const activeFw = frameworkSnippets[frameworkTab];

  return (
    <DocsLayout onOpenSearch={onOpenSearch} toc={TOC}>
      <header id="introduction" className="doc-header">
        <div className="doc-kicker">Getting Started</div>
        <h1 className="doc-title">Installing &amp; Configuring Silica UI</h1>
        <p className="doc-lead">
          {PACKAGE_INFO.description}. Ships 14 component families ({PACKAGE_INFO.customElementsCount} custom elements), Chalk &amp; Graphite CSS token sheets, and typed framework bindings out of the box.
        </p>
        <div className="doc-badges">
          <span className="meta-chip">{PACKAGE_INFO.name}@{PACKAGE_INFO.version}</span>
          <span className="meta-chip">Node {PACKAGE_INFO.nodeEngines}</span>
          <span className="meta-chip">Runtime: {PACKAGE_INFO.runtimeDependency}</span>
          <span className="meta-chip">{PACKAGE_INFO.license} License</span>
        </div>
      </header>

      <section id="installation" className="doc-section">
        <h2 className="doc-h2">
          <span>Installation</span>
          <span className="doc-h2-anchor">#installation</span>
        </h2>
        <p className="doc-p">
          Install <code>{PACKAGE_INFO.name}</code> from npm. Its only runtime dependency is <code>{PACKAGE_INFO.runtimeDependency}</code>, with React, Vue, and Angular listed as optional peer dependencies.
        </p>
        <CodeBlock
          language="bash"
          title="Install silica-ui"
          code={`npm install ${PACKAGE_INFO.name}\n\n# Or with pnpm / yarn:\npnpm add ${PACKAGE_INFO.name}\nyarn add ${PACKAGE_INFO.name}`}
        />
      </section>

      <section id="project-setup" className="doc-section">
        <h2 className="doc-h2">
          <span>Project Setup</span>
          <span className="doc-h2-anchor">#project-setup</span>
        </h2>
        <p className="doc-p">
          Import <code>silica-ui/styles.css</code> once at your application root to load Chalk &amp; Graphite theme variables, focus ring rules, font helpers, and contour rim styles. If you only want raw CSS custom properties without base styles, import <code>silica-ui/tokens.css</code> instead.
        </p>
        <CodeBlock
          language="tsx"
          title="Root stylesheet & custom element registration"
          code={`// Import base tokens + surface styles once at entry (e.g. src/main.tsx)
import 'silica-ui/styles.css';

// Register all 22 custom elements cleanly
import { registerAll } from 'silica-ui/react';
registerAll();`}
        />
      </section>

      <section id="importing-components" className="doc-section">
        <h2 className="doc-h2">
          <span>Importing Components</span>
          <span className="doc-h2-anchor">#importing-components</span>
        </h2>
        <p className="doc-p">
          Choose React wrappers, Vue 3 v-model components, Angular ControlValueAccessor directives, or individual subpath custom element imports for minimal bundle size.
        </p>
        <UiTabs
          size="sm"
          value={frameworkTab}
          onUiTabsChange={(e) => setFrameworkTab(e.detail.value as typeof frameworkTab)}
        >
          <UiTabPanel value="react" label="React 18 / 19" />
          <UiTabPanel value="vanilla" label="Vanilla JS" />
          <UiTabPanel value="vue" label="Vue 3" />
          <UiTabPanel value="angular" label="Angular 17+" />
        </UiTabs>
        <CodeBlock
          code={activeFw.code}
          language={activeFw.lang}
          title={activeFw.title}
        />
      </section>

      <section id="theme-configuration" className="doc-section">
        <h2 className="doc-h2">
          <span>Theme Configuration</span>
          <span className="doc-h2-anchor">#theme-configuration</span>
        </h2>
        <p className="doc-p">
          Toggle themes globally or scope them to any container by setting <code>data-theme=&quot;light&quot;</code> (Chalk) or <code>data-theme=&quot;dark&quot;</code> (Graphite). Elevated contour arcs and GSAP motion speed also adapt cleanly via root classes or <code>--ui-motion-speed</code>.
        </p>

        <div className="silica-panel indexed" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong>Live Site Theme Diagnostics</strong>
              <p className="doc-p muted" style={{ fontSize: 13 }}>
                Interact below to test live theme switching across this entire application.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <UiButton
                size="sm"
                variant={theme === 'light' ? 'primary' : 'secondary'}
                onUiClick={() => setTheme('light')}
              >
                Chalk (light)
              </UiButton>
              <UiButton
                size="sm"
                variant={theme === 'dark' ? 'primary' : 'secondary'}
                onUiClick={() => setTheme('dark')}
              >
                Graphite (dark)
              </UiButton>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
            <UiToggle checked={contourOn} onUiToggleChange={toggleContour}>
              Raised Contour Rim
            </UiToggle>
            <UiToggle checked={solidEdges} onUiToggleChange={toggleSolidEdges}>
              Solid Edges Fallback
            </UiToggle>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <span className="demo-caption">Motion Speed:</span>
              {(['0.4', '0.8', '1.2'] as const).map((tier) => (
                <UiButton
                  key={tier}
                  size="sm"
                  variant={motionSpeed === tier ? 'primary' : 'ghost'}
                  onUiClick={() => setMotionSpeed(tier)}
                >
                  {tier}
                </UiButton>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="basic-usage" className="doc-section">
        <h2 className="doc-h2">
          <span>Basic Live Usage</span>
          <span className="doc-h2-anchor">#basic-usage</span>
        </h2>
        <DemoBlock
          title="Composed settings card"
          description="Combines UiCard, UiInput, UiToggle, UiButton, and Snackbar."
          caption="Interactive starter pattern"
          stretch
          snippets={{
            react: `import { useState } from 'react';
import { UiCard, UiInput, UiToggle, UiButton, Snackbar } from 'silica-ui/react';

export function StarterPanel() {
  const [title, setTitle] = useState('Production Token Kit');
  const [strict, setStrict] = useState(true);

  return (
    <UiCard variant="glass">
      <div slot="header"><strong>Workspace Config</strong></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <UiInput label="Kit Title" value={title} onUiInput={(e) => setTitle(e.detail.value)} />
        <UiToggle checked={strict} onUiToggleChange={(e) => setStrict(e.detail.checked)}>Enforce token checks</UiToggle>
      </div>
      <div slot="footer">
        <UiButton variant="primary" onUiClick={() => Snackbar.show({ message: \`Saved "\${title}"\`, variant: 'success' })}>
          Save Config
        </UiButton>
      </div>
    </UiCard>
  );
}`,
            html: `<ui-card variant="glass">...</ui-card>`,
          }}
        >
          <UiCard variant="glass" style={{ width: '100%', maxWidth: 440, marginInline: 'auto' }}>
            <div slot="header"><strong>Workspace Config</strong></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <UiInput
                label="Kit Title"
                value={sampleTitle}
                onUiInput={(e) => setSampleTitle(e.detail.value)}
              />
              <UiToggle
                checked={sampleStrict}
                onUiToggleChange={(e) => setSampleStrict(e.detail.checked)}
              >
                Enforce token checks before publish
              </UiToggle>
            </div>
            <div slot="footer" style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
              <UiButton
                size="sm"
                variant="primary"
                onUiClick={() =>
                  Snackbar.show({
                    message: `Saved "${sampleTitle}" (strict: ${sampleStrict ? 'on' : 'off'})`,
                    variant: 'success',
                  })
                }
              >
                Save Config
              </UiButton>
            </div>
          </UiCard>
        </DemoBlock>
      </section>

      <section id="customization" className="doc-section">
        <h2 className="doc-h2">
          <span>Customization</span>
          <span className="doc-h2-anchor">#customization</span>
        </h2>
        <p className="doc-p">
          Every Shadow DOM component reads semantic variables (<code>--ui-primary</code>, <code>--accent</code>, <code>--surface</code>, <code>--line</code>, <code>--radius-md</code>) and exposes named <code>::part()</code> hooks so you can customize borders, padding, or palette highlights from plain CSS.
        </p>
        <CodeBlock
          language="css"
          title="Custom theme & Shadow part overrides"
          code={`:root {\n  /* Override primary iris accent globally */\n  --accent: #4c46b6;\n  --ui-primary: #4c46b6;\n}\n\n/* Target Shadow parts safely without breaking internals */\nui-card::part(body) {\n  max-width: none;\n}\n\nui-button::part(control) {\n  letter-spacing: 0.01em;\n}`}
        />
      </section>

      <nav className="prev-next-grid" aria-label="Documentation pagination">
        <Link to="/components" className="pager-link">
          <span className="pager-kicker">Explore</span>
          <span className="pager-title">Browse all 14 Components <ArrowRightIcon /></span>
        </Link>
        <Link to="/design-system" className="pager-link is-next">
          <span className="pager-kicker">Next Guide</span>
          <span className="pager-title">Design System &amp; Tokens <ArrowRightIcon /></span>
        </Link>
      </nav>
    </DocsLayout>
  );
}
