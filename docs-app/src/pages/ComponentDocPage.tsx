import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { UiButton, UiTabPanel, UiTabs } from 'silica-ui/react';
import '../styles/overview.css';
import { CodeBlock } from '../components/CodeBlock';
import { ComponentLesson, ComponentUsage } from '../components/ComponentLesson';
import { ComponentPlayground } from '../components/ComponentPlayground';
import { DemoBlock } from '../components/DemoBlock';
import { DocsLayout, type TocItem } from '../components/DocsLayout';
import { ArrowRightIcon, CheckIcon, CopyIcon } from '../components/Icons';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { getAdjacentComponents, getComponentDoc } from '../data/componentRegistry';
import { copyToClipboard } from '../utils/clipboard';
import { usePageMeta } from '../utils/seo';

interface ComponentDocPageProps {
  onOpenSearch: () => void;
}

const introductions: Record<string, string> = {
  button: 'Start an action and show when it’s in progress.',
  input: 'Collect text, validate it, and explain how to fix mistakes.',
  checkbox: 'Let people make independent choices or select several items at once.',
  radio: 'Show a short list of options when only one can be selected.',
  toggle: 'Turn a setting on or off and apply the change immediately.',
  dropdown: 'Offer a list of choices when space is limited.',
  card: 'Keep related information and actions together in one place.',
  accordion: 'Let people open the details they need while keeping the rest out of the way.',
  carousel: 'Browse a sequence of slides by touch, keyboard, or playback controls.',
  tabs: 'Switch between related views without losing your place.',
  stepper: 'Break a task into steps and show what’s next.',
  modal: 'Bring one decision or task into focus before returning to the page.',
  snackbar: 'Confirm a change or flag a problem without interrupting the current task.',
  toast: 'Keep people informed with short notifications that can stack as updates arrive.',
};

const TOC_ITEMS: TocItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'examples', label: 'Examples' },
  { id: 'variants', label: 'Variants', indent: true },
  { id: 'sizes', label: 'Sizes', indent: true },
  { id: 'states', label: 'States', indent: true },
  { id: 'customization', label: 'Customization', indent: true },
  { id: 'playground', label: 'Interactive Playground' },
  { id: 'api', label: 'API Reference' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'best-practices', label: 'Best Practices' },
];

const commands = { npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add', bun: 'bun add' } as const;

export default function ComponentDocPage({ onOpenSearch }: ComponentDocPageProps) {
  const { componentId } = useParams<{ componentId: string }>();
  const spec = getComponentDoc(componentId);
  const [installMode, setInstallMode] = useState<'cli' | 'manual'>('cli');
  const [manager, setManager] = useState<keyof typeof commands>('npm');
  const [copiedPage, setCopiedPage] = useState(false);

  usePageMeta(
    spec ? `${spec.name} (<${spec.tag}>)` : 'Component Not Found',
    spec ? spec.summary : 'Browse verified Silica UI primitives and patterns.'
  );

  if (!spec) {
    return (
      <DocsLayout onOpenSearch={onOpenSearch}>
        <div className="silica-panel indexed">
          <div className="doc-kicker">Registry Lookup</div>
          <h1 className="doc-title" style={{ marginTop: 8 }}>Component not found</h1>
          <p className="doc-lead" style={{ marginTop: 8 }}>
            No exported Silica UI component matched <code>{componentId}</code>.
          </p>
          <div style={{ marginTop: 18 }}>
            <Link to="/components">
              <UiButton variant="primary">
                Browse all 14 components <ArrowRightIcon />
              </UiButton>
            </Link>
          </div>
        </div>
      </DocsLayout>
    );
  }

  const { prev, next } = getAdjacentComponents(spec.id);

  const installCommand = `${commands[manager]} ${PACKAGE_INFO.name}`;
  const importReactSnippet = `import { ${spec.reactExports.join(', ')} } from 'silica-ui/react';\nimport 'silica-ui/styles.css';`;
  const manualSubpathSnippet = `import '${spec.subpathImport}';\nimport 'silica-ui/tokens.css';`;

  const handleCopyPage = async () => {
    const propsMarkdown = spec.propsApi
      .map((p) => `| \`${p.name}\` | \`${p.type}\` | \`${p.defaultValue}\` | ${p.description} |`)
      .join('\n');
    const markdown = [
      `# ${spec.name} (\`<${spec.tag}>\`)`,
      '',
      spec.summary,
      '',
      '## Installation',
      `\`\`\`bash\n${installCommand}\n\`\`\``,
      '',
      '## Usage',
      `\`\`\`tsx\n${importReactSnippet}\n\n${spec.basicDemo.snippets.react}\n\`\`\``,
      '',
      '## Props',
      '| Property | Type | Default | Description |',
      '| --- | --- | --- | --- |',
      propsMarkdown,
    ].join('\n');
    const ok = await copyToClipboard(markdown, `Copied ${spec.name} markdown guide`);
    if (ok) {
      setCopiedPage(true);
      setTimeout(() => setCopiedPage(false), 1800);
    }
  };

  return (
    <DocsLayout onOpenSearch={onOpenSearch} toc={TOC_ITEMS}>
      <section id="overview" className="component-overview" aria-label="Overview and installation">
        <div className="shadcn-top-bar">
          <nav className="doc-breadcrumb" aria-label="Breadcrumb">
            <Link to="/components">Components</Link>
            <span aria-hidden="true">/</span>
            <span>{spec.category}</span>
            <span aria-hidden="true">/</span>
            <strong>{spec.name}</strong>
          </nav>

          <div className="shadcn-top-actions">
            <UiButton size="sm" variant="ghost" onUiClick={handleCopyPage}>
              <span className="btn-inner">
                {copiedPage ? <CheckIcon /> : <CopyIcon />}
                <span>{copiedPage ? 'Copied' : 'Copy Page'}</span>
              </span>
            </UiButton>
            <nav className="shadcn-pager-arrows" aria-label="Adjacent component navigation">
              {prev && (
                <Link to={`/components/${prev.id}`} aria-label={`Previous component, ${prev.name}`} title={`Previous: ${prev.name}`}>
                  &larr;
                </Link>
              )}
              {next && (
                <Link to={`/components/${next.id}`} aria-label={`Next component, ${next.name}`} title={`Next: ${next.name}`}>
                  &rarr;
                </Link>
              )}
            </nav>
          </div>
        </div>

        <header className="reference-heading">
          <h1>{spec.name}</h1>
          <p>{introductions[spec.id] ?? spec.summary}</p>
          <div className="doc-badges" style={{ marginTop: 14 }}>
            <span className="meta-chip">&lt;{spec.tag}&gt;</span>
            {spec.reactExports.map((exp) => (
              <span className="meta-chip" key={exp}>{exp}</span>
            ))}
            <a href="#examples" className="reference-anchor-chip">Examples &darr;</a>
            <a href="#api" className="reference-anchor-chip">API Reference &darr;</a>
          </div>
        </header>

        {/* Hero Preview | Code Card */}
        <ComponentLesson key={spec.id} spec={spec} />

        {/* Unified Tabbed Installation Block matching shadcn/ui CLI | Manual */}
        <section id="installation" className="reference-step">
          <h2 className="doc-h2" style={{ marginTop: 0 }}>
            <span>Installation</span>
            <span className="doc-h2-anchor">#installation</span>
          </h2>
          <div className="demo-box demo-box-shadcn">
            <div className="demo-toolbar is-top">
              <div className="demo-toolbar-left">
                <UiTabs
                  size="sm"
                  value={installMode}
                  onUiTabsChange={(e) => setInstallMode(e.detail.value as 'cli' | 'manual')}
                >
                  <UiTabPanel value="cli" label="CLI" />
                  <UiTabPanel value="manual" label="Manual" />
                </UiTabs>
              </div>
              {installMode === 'cli' && (
                <div className="setup-options" role="group" aria-label="Package manager">
                  {(Object.keys(commands) as (keyof typeof commands)[]).map((name) => (
                    <button key={name} type="button" aria-pressed={manager === name} onClick={() => setManager(name)}>
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="demo-code-pane">
              {installMode === 'cli' ? (
                <CodeBlock
                  key={manager}
                  code={installCommand}
                  language="bash"
                  title={`${manager} · ${PACKAGE_INFO.name}@${PACKAGE_INFO.version}`}
                />
              ) : (
                <CodeBlock
                  key={`manual-${spec.id}`}
                  code={manualSubpathSnippet}
                  language="ts"
                  title={`Tree-shakeable Custom Element · ${spec.subpathImport}`}
                />
              )}
            </div>
          </div>
        </section>

        {/* Concise Usage Section matching shadcn/ui two-block flow */}
        <section id="usage" className="reference-step">
          <h2 className="doc-h2" style={{ marginTop: 0 }}>
            <span>Usage</span>
            <span className="doc-h2-anchor">#usage</span>
          </h2>
          <CodeBlock code={importReactSnippet} language="tsx" title="Import" />
          <CodeBlock code={spec.basicDemo.snippets.react} language="tsx" title={`Basic <${spec.reactExports[0]}>`} />
          <ComponentUsage spec={spec} />
        </section>

        <details className="overview-notes">
          <summary>Technical details &amp; sub-elements</summary>
          <p>{spec.summary}</p>
          <div className="doc-badges">
            <span className="meta-chip">&lt;{spec.tag}&gt;</span>
            {[spec.subpathImport, ...(spec.subElements ?? []), ...spec.badges].map((tag) => (
              <span className="meta-chip" key={tag}>{tag}</span>
            ))}
          </div>
        </details>
      </section>

      {/* Examples Umbrella Section matching ui.shadcn.com/docs/components/base/button */}
      <section id="examples" className="doc-section">
        <h2 className="doc-h2">
          <span>Examples</span>
          <span className="doc-h2-anchor">#examples</span>
        </h2>

        <div id="variants" className="shadcn-example-group">
          <h3 className="doc-h3">Variants</h3>
          <DemoBlock
            description={spec.variantsDemo.description}
            caption={spec.variantsDemo.caption || spec.variantsDemo.title}
            stretch={spec.variantsDemo.stretch}
            allowBackdropSwitch={spec.variantsDemo.allowBackdropSwitch}
            snippets={spec.variantsDemo.snippets}
          >
            {spec.variantsDemo.render()}
          </DemoBlock>
        </div>

        <div id="sizes" className="shadcn-example-group">
          <h3 className="doc-h3">Sizes</h3>
          <DemoBlock
            description={spec.sizesDemo.description}
            caption={spec.sizesDemo.caption || spec.sizesDemo.title}
            stretch={spec.sizesDemo.stretch}
            allowBackdropSwitch={spec.sizesDemo.allowBackdropSwitch}
            snippets={spec.sizesDemo.snippets}
          >
            {spec.sizesDemo.render()}
          </DemoBlock>
        </div>

        <div id="states" className="shadcn-example-group">
          <h3 className="doc-h3">States</h3>
          <DemoBlock
            description={spec.statesDemo.description}
            caption={spec.statesDemo.caption || spec.statesDemo.title}
            stretch={spec.statesDemo.stretch}
            allowBackdropSwitch={spec.statesDemo.allowBackdropSwitch}
            snippets={spec.statesDemo.snippets}
          >
            {spec.statesDemo.render()}
          </DemoBlock>
        </div>

        <div id="customization" className="shadcn-example-group">
          <h3 className="doc-h3">Customization</h3>
          <DemoBlock
            description={spec.customizationDemo.description}
            caption={spec.customizationDemo.caption || spec.customizationDemo.title}
            stretch={spec.customizationDemo.stretch}
            allowBackdropSwitch={spec.customizationDemo.allowBackdropSwitch}
            snippets={spec.customizationDemo.snippets}
          >
            {spec.customizationDemo.render()}
          </DemoBlock>
        </div>
      </section>

      {/* 8. Interactive Playground + Preview/Code tabs + Copy */}
      <section id="playground" className="doc-section">
        <h2 className="doc-h2">
          <span>Interactive Playground</span>
          <span className="doc-h2-anchor">#playground</span>
        </h2>
        <p className="doc-p muted">
          Change a setting, try the result, then copy the code for your version.
        </p>
        <ComponentPlayground spec={spec} />
      </section>

      {/* 9. Props, Events, Methods & CSS Parts API Reference */}
      <section id="api" className="doc-section">
        <h2 className="doc-h2">
          <span>API Reference</span>
          <span className="doc-h2-anchor">#api</span>
        </h2>

        <h3 className="doc-h3">Properties &amp; Attributes</h3>
        <div className="api-table-wrap">
          <table className="api-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Type</th>
                <th>Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {spec.propsApi.map((row) => (
                <tr key={row.name}>
                  <td><code>{row.name}</code></td>
                  <td><code>{row.type}</code></td>
                  <td><code>{row.defaultValue}</code></td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="doc-h3">Custom Events &amp; React Handlers</h3>
        <div className="api-table-wrap">
          <table className="api-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Detail Payload</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {spec.eventsApi.map((row) => (
                <tr key={row.name}>
                  <td><code>{row.name}</code></td>
                  <td><code>{row.payload}</code></td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {spec.methodsApi && spec.methodsApi.length > 0 && (
          <>
            <h3 className="doc-h3">Imperative Element / Facade Methods</h3>
            <div className="api-table-wrap">
              <table className="api-table">
                <thead>
                  <tr>
                    <th>Method</th>
                    <th>Signature</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {spec.methodsApi.map((row) => (
                    <tr key={row.name}>
                      <td><code>{row.name}</code></td>
                      <td><code>{row.signature}</code></td>
                      <td>{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <h3 className="doc-h3">Slots, Shadow Parts &amp; Custom Properties</h3>
        <div className="api-table-wrap">
          <table className="api-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Kind</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {spec.partsAndTokensApi.map((row) => (
                <tr key={`${row.kind}-${row.name}`}>
                  <td><code>{row.name}</code></td>
                  <td><span className="meta-chip">{row.kind}</span></td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 10. Accessibility Guidelines */}
      <section id="accessibility" className="doc-section">
        <h2 className="doc-h2">
          <span>Accessibility</span>
          <span className="doc-h2-anchor">#accessibility</span>
        </h2>
        <div className="silica-panel">
          <ul className="doc-list">
            {spec.a11yGuidelines.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 12. Best Practices (Do's and Don'ts) */}
      <section id="best-practices" className="doc-section">
        <h2 className="doc-h2">
          <span>Best Practices</span>
          <span className="doc-h2-anchor">#best-practices</span>
        </h2>
        <div className="do-dont-grid">
          <div className="guideline-box is-do">
            <span className="guideline-title">Recommended</span>
            <ul className="doc-list">
              {spec.bestPractices.dos.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="guideline-box is-dont">
            <span className="guideline-title">Avoid</span>
            <ul className="doc-list">
              {spec.bestPractices.donts.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Sibling Prev / Next Component Navigation */}
      <nav className="prev-next-grid" aria-label="Component pagination">
        {prev ? (
          <Link to={`/components/${prev.id}`} className="pager-link">
            <span className="pager-kicker">Previous</span>
            <span className="pager-title">{prev.name}</span>
          </Link>
        ) : (
          <div />
        )}
        {next && (
          <Link to={`/components/${next.id}`} className="pager-link is-next">
            <span className="pager-kicker">Next</span>
            <span className="pager-title">{next.name}</span>
          </Link>
        )}
      </nav>
    </DocsLayout>
  );
}
