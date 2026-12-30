import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { SilCopyButton, SilThemeSwitch } from 'silica-ui/react';
import type { SilicaThemeId } from '../data/themes';
import { CATALOG_VERSION, type CatalogExample } from '../data/catalog';
import { FRAMEWORKS, usageCode, type Framework } from '../data/catalogApi';
import { bindActions } from '../data/previewActions';
import { tokenizeCode, type CodeLanguage } from '../utils/syntaxHighlight';
function CopyCode({ code }: { code: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [code]);
  return (
    <SilCopyButton className="catalog-copy" value={code} size="sm"
      label={failed ? 'Select to copy' : 'Copy code'} copiedLabel="Copied"
      onSilCopy={event => setFailed(!event.detail.ok)} />
  );
}

export function CatalogCode({ code, language = 'tsx', filename }: { code: string; language?: CodeLanguage; filename?: string }) {
  return (
    <div className="catalog-code">
      <div className="catalog-code-header">
        <span>{filename ?? language}</span>
        <CopyCode code={code} />
      </div>
      <pre tabIndex={0}><code>{tokenizeCode(code, language).map((token, index) => (
        <span key={index} className={`catalog-token-${token.type}`}>{token.value}</span>
      ))}</code></pre>
    </div>
  );
}

export function PackageInstall() {
  const [manager, setManager] = useState('npm');
  const interactive = useClientReady();
  const commands: Record<string, string> = {
    npm: `npm install silica-ui@${CATALOG_VERSION}`,
    pnpm: `pnpm add silica-ui@${CATALOG_VERSION}`,
    yarn: `yarn add silica-ui@${CATALOG_VERSION}`,
    bun: `bun add silica-ui@${CATALOG_VERSION}`,
  };
  return (
    <>
      <div className="catalog-framework-tabs" role="group" aria-label="Package manager">
        {Object.keys(commands).map(item => <button key={item} type="button" disabled={!interactive} aria-pressed={item === manager} onClick={() => setManager(item)}>{item}</button>)}
      </div>
      <CatalogCode code={commands[manager]} language="bash" filename="Terminal" />
    </>
  );
}

// Framework-specific snippets use the browser HTML parser.
const noSubscription = () => () => {};

// Pre-rendered controls become actionable once React can handle user input.
export function useClientReady() {
  return useSyncExternalStore(noSubscription, () => true, () => false);
}

export function FrameworkCode({ markup, theme }: { markup: string; theme?: SilicaThemeId }) {
  const [framework, setFramework] = useState<Framework>('React');
  const client = useClientReady();
  if (!client) return <CatalogCode code={markup} language="html" filename="HTML markup" />;
  const code = usageCode(markup, framework, theme);
  const language: CodeLanguage = framework === 'React' ? 'tsx' : framework === 'Vue' ? 'vue' : framework === 'Angular' ? 'angular' : 'html';
  const filename = framework === 'React' ? 'Example.tsx' : framework === 'Vue' ? 'Example.vue' : framework === 'Angular' ? 'example.component.ts' : 'index.html (bundler)';
  return (
    <div className="catalog-framework-code">
      <div className="catalog-framework-tabs" role="group" aria-label="Choose framework">
        {FRAMEWORKS.map(item => <button key={item} type="button" aria-pressed={framework === item} onClick={() => setFramework(item)}>{item}</button>)}
      </div>
      <CatalogCode code={code} language={language} filename={filename} />
    </div>
  );
}

const pendingPreviews = new Map<Element, () => void>();
let previewObserver: IntersectionObserver | undefined;

function observePreview(element: HTMLElement, reveal: () => void) {
  // One observer batches the cards approaching the viewport into a React update.
  previewObserver ??= new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      pendingPreviews.get(entry.target)?.();
      pendingPreviews.delete(entry.target);
      previewObserver?.unobserve(entry.target);
    }
  }, { rootMargin: '360px' });
  pendingPreviews.set(element, reveal);
  previewObserver.observe(element);
  return () => {
    pendingPreviews.delete(element);
    previewObserver?.unobserve(element);
    if (!pendingPreviews.size) {
      previewObserver?.disconnect();
      previewObserver = undefined;
    }
  };
}

export function Preview({ markup, wide = false, lazy = false, inheritTheme = false, theme }: { markup: string; wide?: boolean; lazy?: boolean; inheritTheme?: boolean; theme?: SilicaThemeId }) {
  const surface = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!lazy);
  const [interactive, setInteractive] = useState(false);
  const previewMarkup = useMemo(() => ({ __html: markup }), [markup]);

  useEffect(() => {
    if (visible || !surface.current) return;
    return observePreview(surface.current, () => setVisible(true));
  }, [visible]);

  useEffect(() => {
    const root = surface.current;
    if (!root || !visible) return;
    const cleanup = bindActions(root);
    setInteractive(true);
    return cleanup;
  }, [visible, markup]);

  return (
    <div ref={surface} inert={!interactive} className={`catalog-preview${wide ? ' catalog-preview-wide' : ''}`}
      data-theme={inheritTheme ? undefined : theme ?? 'dark'}>
      {visible && <div className="catalog-preview-body" dangerouslySetInnerHTML={previewMarkup} />}
    </div>
  );
}

export function ExampleCard({ example, wide, initialTab = 'preview', themeable = true }: { example: CatalogExample; wide?: boolean; initialTab?: 'preview' | 'code'; themeable?: boolean }) {
  const [tab, setTab] = useState<'preview' | 'code'>(initialTab);
  const interactive = useClientReady();
  const [theme, setTheme] = useState<SilicaThemeId>('dark');
  return (
    <div className="catalog-example-card">
      <div className="catalog-example-toolbar">
        <div className="catalog-example-tabs" role="group" aria-label={`${example.title} view`}>
          <button type="button" disabled={!interactive} aria-pressed={tab === 'preview'} onClick={() => setTab('preview')}>Preview</button>
          <button type="button" disabled={!interactive} aria-pressed={tab === 'code'} onClick={() => setTab('code')}>Code</button>
        </div>
        {themeable ? (
          <SilThemeSwitch className="catalog-theme-switch" mode="all" size="sm" noApply noSync
            aria-label={`Theme for ${example.title}`} value={theme}
            onSilThemeChange={event => setTheme(event.detail.theme)} />
        ) : <span className="catalog-preview-theme"><i /> Graphite</span>}
      </div>
      <div hidden={tab !== 'preview'}><Preview markup={example.markup} wide={wide} theme={themeable ? theme : undefined} /></div>
      {tab === 'code' && <FrameworkCode markup={example.markup} theme={themeable ? theme : undefined} />}
    </div>
  );
}


