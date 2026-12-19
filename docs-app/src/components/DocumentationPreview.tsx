import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CheckIcon, ChevronDownIcon, CopyIcon } from './Icons';
import { SILICA_THEMES, exampleThemeColors, type SilicaThemeId } from '../data/themes';
import { watchThemeSpecimen } from '../utils/exhibitionThemes';
import { CATALOG_VERSION, type CatalogExample } from '../data/catalog';
import { FRAMEWORKS, usageCode, type Framework } from '../data/catalogApi';
import { bindActions } from '../data/previewActions.js';
import { tokenizeCode, type CodeLanguage } from '../utils/syntaxHighlight';
function CopyCode({ code }: { code: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('idle'), 1800);
  }

  return (
    <button className="catalog-copy" type="button" onClick={copy} aria-label={status === 'copied' ? 'Copied' : 'Copy code'}>
      {status === 'copied' ? <CheckIcon /> : <CopyIcon />}
      <span>{status === 'copied' ? 'Copied' : status === 'failed' ? 'Select to copy' : 'Copy'}</span>
    </button>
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
  const commands: Record<string, string> = {
    npm: `npm install silica-ui@${CATALOG_VERSION}`,
    pnpm: `pnpm add silica-ui@${CATALOG_VERSION}`,
    yarn: `yarn add silica-ui@${CATALOG_VERSION}`,
    bun: `bun add silica-ui@${CATALOG_VERSION}`,
  };
  return (
    <>
      <div className="catalog-framework-tabs" role="group" aria-label="Package manager">
        {Object.keys(commands).map(item => <button key={item} type="button" aria-pressed={item === manager} onClick={() => setManager(item)}>{item}</button>)}
      </div>
      <CatalogCode code={commands[manager]} language="bash" filename="Terminal" />
    </>
  );
}

export function FrameworkCode({ markup, theme }: { markup: string; theme?: SilicaThemeId }) {
  const [framework, setFramework] = useState<Framework>('React');
  const code = usageCode(markup, framework, theme);
  const language: CodeLanguage = framework === 'React' ? 'tsx' : framework === 'Vue' ? 'vue' : framework === 'Angular' ? 'angular' : 'html';
  const filename = framework === 'React' ? 'Example.jsx' : framework === 'Vue' ? 'Example.vue' : framework === 'Angular' ? 'example.component.ts' : 'index.html (bundler)';
  return (
    <div className="catalog-framework-code">
      <div className="catalog-framework-tabs" role="group" aria-label="Choose framework">
        {FRAMEWORKS.map(item => <button key={item} type="button" aria-pressed={framework === item} onClick={() => setFramework(item)}>{item}</button>)}
      </div>
      <CatalogCode code={code} language={language} filename={filename} />
    </div>
  );
}

export function Preview({ markup, wide = false, lazy = false, inheritTheme = false, theme }: { markup: string; wide?: boolean; lazy?: boolean; inheritTheme?: boolean; theme?: SilicaThemeId }) {
  const surface = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!lazy);
  const previewMarkup = useMemo(() => ({ __html: markup }), [markup]);

  useEffect(() => {
    if (visible || !surface.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '160px' });
    observer.observe(surface.current);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    const root = surface.current;
    if (!root || !visible) return;
    return bindActions(root);
  }, [visible, markup]);

  useEffect(() => {
    if (!surface.current || !theme) return;
    return watchThemeSpecimen(surface.current).disconnect;
  }, [theme]);

  return (
    <div ref={surface} className={`catalog-preview${wide ? ' catalog-preview-wide' : ''}`}
      data-theme={inheritTheme ? undefined : theme ?? 'dark'}
      style={theme ? exampleThemeColors(theme) as CSSProperties : undefined}>
      {visible && <div className="catalog-preview-body" dangerouslySetInnerHTML={previewMarkup} />}
    </div>
  );
}

export function ExampleCard({ example, wide, initialTab = 'preview', themeable = false }: { example: CatalogExample; wide?: boolean; initialTab?: 'preview' | 'code'; themeable?: boolean }) {
  const [tab, setTab] = useState<'preview' | 'code'>(initialTab);
  const [theme, setTheme] = useState<SilicaThemeId>('dark');
  return (
    <div className="catalog-example-card">
      <div className="catalog-example-toolbar">
        <div className="catalog-example-tabs" role="group" aria-label={`${example.title} view`}>
          <button type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')}>Preview</button>
          <button type="button" aria-pressed={tab === 'code'} onClick={() => setTab('code')}>Code</button>
        </div>
        {themeable ? (
          <div className="catalog-theme-select">
            <select aria-label={`Theme for ${example.title}`} value={theme} onChange={event => setTheme(event.target.value as SilicaThemeId)}>
              {SILICA_THEMES.map(palette => <option key={palette.id} value={palette.id}>{palette.name}</option>)}
            </select>
            <ChevronDownIcon />
          </div>
        ) : <span className="catalog-preview-theme"><i /> Graphite</span>}
      </div>
      <div hidden={tab !== 'preview'}><Preview markup={example.markup} wide={wide} theme={themeable ? theme : undefined} /></div>
      {tab === 'code' && <FrameworkCode markup={example.markup} theme={themeable ? theme : undefined} />}
    </div>
  );
}


