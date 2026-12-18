import { useState, type ReactNode } from 'react';
import { UiButton, UiTabPanel, UiTabs } from 'silica-ui/react';
import { copyToClipboard } from '../utils/clipboard';
import type { CodeLanguage } from '../utils/syntaxHighlight';
import { CodeBlock } from './CodeBlock';
import { CheckIcon, CopyIcon } from './Icons';

export interface CodeSnippets {
  react: string;
  html?: string;
  vue?: string;
  angular?: string;
}

interface DemoBlockProps {
  id?: string;
  title?: string;
  description?: string;
  caption?: string;
  stretch?: boolean;
  keepPreview?: boolean;
  defaultTab?: 'preview' | 'code';
  allowBackdropSwitch?: boolean;
  snippets: CodeSnippets;
  children: ReactNode;
}

const BACKGROUNDS = ['canvas', 'surface', 'tinted', 'split'] as const;

export function DemoBlock({
  id,
  title,
  description,
  caption = 'Live Preview',
  stretch = false,
  keepPreview = false,
  defaultTab = 'preview',
  allowBackdropSwitch = false,
  snippets,
  children,
}: DemoBlockProps) {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>(defaultTab);
  const [lang, setLang] = useState<'react' | 'html' | 'vue' | 'angular'>('react');
  const [scopedTheme, setScopedTheme] = useState<'inherit' | 'light' | 'dark'>('inherit');
  const [bgMode, setBgMode] = useState<(typeof BACKGROUNDS)[number]>('canvas');
  const [copied, setCopied] = useState(false);

  const availableLangs = (['react', 'html', 'vue', 'angular'] as const).filter(
    (k) => Boolean(snippets[k])
  );
  const currentLang = availableLangs.includes(lang) ? lang : availableLangs[0] || 'react';
  const currentCode = snippets[currentLang] || snippets.react;

  const langToSyntax: Record<string, CodeLanguage> = {
    react: 'tsx',
    html: 'html',
    vue: 'vue',
    angular: 'angular',
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(currentCode, `Copied ${currentLang.toUpperCase()} example`);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const cycleTheme = () => {
    const order: Array<'inherit' | 'light' | 'dark'> = ['inherit', 'light', 'dark'];
    setScopedTheme(order[(order.indexOf(scopedTheme) + 1) % order.length]);
  };

  const cycleBg = () => {
    setBgMode(BACKGROUNDS[(BACKGROUNDS.indexOf(bgMode) + 1) % BACKGROUNDS.length]);
  };

  const stageClasses = [
    'demo-stage',
    stretch ? 'stretch' : '',
    bgMode !== 'canvas' ? `bg-${bgMode}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div id={id} className={`demo-box demo-box-shadcn ${activeTab === 'code' ? 'has-code-open' : ''}`}>
      {(title || description) && (
        <div className="demo-box-intro">
          {title && <h3 className="doc-h3" style={{ marginTop: 0 }}>{title}</h3>}
          {description && (
            <p className="doc-p muted" style={{ marginTop: 4, fontSize: 13 }}>
              {description}
            </p>
          )}
        </div>
      )}

      {/* Top Preview | Code Switcher Bar matching ui.shadcn.com/docs/components/base/button */}
      <div className="demo-toolbar is-top">
        <div className="demo-toolbar-left">
          <UiTabs
            size="sm"
            value={activeTab}
            onUiTabsChange={(e) => setActiveTab(e.detail.value as 'preview' | 'code')}
          >
            <UiTabPanel value="preview" label="Preview" />
            <UiTabPanel value="code" label="Code" />
          </UiTabs>
          {caption && <span className="demo-caption">{caption}</span>}
        </div>

        <div className="demo-toolbar-right">
          {allowBackdropSwitch && activeTab === 'preview' && (
            <UiButton size="sm" variant="ghost" onUiClick={cycleBg}>
              Bg: {bgMode}
            </UiButton>
          )}
          {activeTab === 'preview' && (
            <UiButton size="sm" variant="ghost" onUiClick={cycleTheme}>
              Theme: {scopedTheme === 'inherit' ? 'Sync' : scopedTheme === 'light' ? 'Chalk' : 'Graphite'}
            </UiButton>
          )}
          <UiButton size="sm" variant="ghost" onUiClick={handleCopy}>
            <span className="btn-inner">
              {copied ? <CheckIcon /> : <CopyIcon />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </span>
          </UiButton>
        </div>
      </div>

      {(keepPreview || activeTab === 'preview') && (
        <div
          style={activeTab === 'code' ? { display: 'none' } : undefined}
          className={stageClasses}
          data-theme={scopedTheme === 'inherit' ? undefined : scopedTheme}
        >
          {children}
        </div>
      )}
      {activeTab === 'code' && (
        <div className="demo-code-pane">
          {availableLangs.length > 1 && (
            <div style={{ marginBottom: 12 }}>
              <UiTabs
                size="sm"
                value={currentLang}
                onUiTabsChange={(e) => setLang(e.detail.value as typeof lang)}
              >
                {availableLangs.map((k) => (
                  <UiTabPanel
                    key={k}
                    value={k}
                    label={k === 'react' ? 'React' : k === 'html' ? 'HTML' : k === 'vue' ? 'Vue' : 'Angular'}
                  />
                ))}
              </UiTabs>
            </div>
          )}
          <CodeBlock
            code={currentCode}
            language={langToSyntax[currentLang] || 'tsx'}
            title={`${caption} · ${currentLang.toUpperCase()}`}
          />
        </div>
      )}
    </div>
  );
}
