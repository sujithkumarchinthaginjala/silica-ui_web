import { useEffect, useState } from 'react';
import {
  UiButton,
  UiDropdown,
  UiInput,
  UiTabPanel,
  UiTabs,
  UiToggle,
} from 'silica-ui/react';
import type { ComponentDocSpec, PlaygroundValues } from '../data/componentTypes';
import { copyToClipboard } from '../utils/clipboard';
import type { CodeLanguage } from '../utils/syntaxHighlight';
import { CodeBlock } from './CodeBlock';
import { CheckIcon, CopyIcon } from './Icons';

interface TelemetryEntry {
  id: number;
  time: string;
  eventName: string;
  detail: string;
}

interface ComponentPlaygroundProps {
  spec: ComponentDocSpec;
}

export function ComponentPlayground({ spec }: ComponentPlaygroundProps) {
  const { playground } = spec;
  const [values, setValues] = useState<PlaygroundValues>(() => ({ ...playground.defaults }));
  const [scopedTheme, setScopedTheme] = useState<'inherit' | 'light' | 'dark'>('inherit');
  const [viewTab, setViewTab] = useState<'preview' | 'code'>('preview');
  const [lang, setLang] = useState<'react' | 'html' | 'vue' | 'angular'>('react');
  const [copied, setCopied] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetryEntry[]>([]);

  useEffect(() => {
    setValues({ ...spec.playground.defaults });
    setTelemetry([]);
    setViewTab('preview');
  }, [spec]);

  const logEvent = (eventName: string, detail: unknown) => {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    let formatted = '';
    try {
      formatted = detail === undefined ? '—' : JSON.stringify(detail);
    } catch {
      formatted = String(detail);
    }

    setTelemetry((prev) => [
      { id: Date.now() + Math.random(), time, eventName, detail: formatted },
      ...prev.slice(0, 14),
    ]);
  };

  const updateValue = (key: string, nextVal: string | boolean | number) => {
    setValues((prev) => ({ ...prev, [key]: nextVal }));
  };

  const resetDefaults = () => {
    setValues({ ...playground.defaults });
    setScopedTheme('inherit');
  };

  const currentCode = playground.snippets[lang](values);

  const langToSyntax: Record<string, CodeLanguage> = {
    react: 'tsx',
    html: 'html',
    vue: 'vue',
    angular: 'angular',
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(currentCode, `Copied ${lang.toUpperCase()} playground code`);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const cycleTheme = () => {
    const order: Array<'inherit' | 'light' | 'dark'> = ['inherit', 'light', 'dark'];
    setScopedTheme(order[(order.indexOf(scopedTheme) + 1) % order.length]);
  };

  return (
    <div className="playground-grid">
      {/* Left: Top Toolbar + Stage + Live Dynamic Code Drawer */}
      <div className="demo-box demo-box-shadcn has-code-open">
        <div className="demo-toolbar is-top">
          <div className="demo-toolbar-left">
            <UiTabs
              size="sm"
              value={viewTab}
              onUiTabsChange={(e) => setViewTab(e.detail.value as 'preview' | 'code')}
            >
              <UiTabPanel value="preview" label="Preview" />
              <UiTabPanel value="code" label="Code" />
            </UiTabs>
          </div>

          <div className="demo-toolbar-right">
            <UiButton size="sm" variant="ghost" onUiClick={cycleTheme}>
              Theme: {scopedTheme === 'inherit' ? 'Sync' : scopedTheme === 'light' ? 'Chalk' : 'Graphite'}
            </UiButton>
            <UiButton size="sm" variant="ghost" onUiClick={handleCopy}>
              <span className="btn-inner">
                {copied ? <CheckIcon /> : <CopyIcon />}
                <span>{copied ? 'Copied' : 'Copy Code'}</span>
              </span>
            </UiButton>
          </div>
        </div>

        {viewTab === 'preview' ? (
          <div
            className={`demo-stage ${playground.stretch ? 'stretch' : ''}`}
            data-theme={scopedTheme === 'inherit' ? undefined : scopedTheme}
            style={{ minHeight: 220 }}
          >
            {playground.render(values, logEvent)}
          </div>
        ) : (
          <div className="demo-code-pane">
            <div style={{ marginBottom: 12 }}>
              <UiTabs
                size="sm"
                value={lang}
                onUiTabsChange={(e) => setLang(e.detail.value as typeof lang)}
              >
                <UiTabPanel value="react" label="React" />
                <UiTabPanel value="html" label="HTML" />
                <UiTabPanel value="vue" label="Vue" />
                <UiTabPanel value="angular" label="Angular" />
              </UiTabs>
            </div>
            <CodeBlock
              code={currentCode}
              language={langToSyntax[lang] || 'tsx'}
              title={`Generated ${spec.name} · ${lang.toUpperCase()}`}
            />
          </div>
        )}

        {/* Always-accessible compact generated snippet preview under Preview tab */}
        {viewTab === 'preview' && (
          <div className="demo-code-drawer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <UiTabs
                size="sm"
                value={lang}
                onUiTabsChange={(e) => setLang(e.detail.value as typeof lang)}
              >
                <UiTabPanel value="react" label="React" />
                <UiTabPanel value="html" label="HTML" />
                <UiTabPanel value="vue" label="Vue" />
                <UiTabPanel value="angular" label="Angular" />
              </UiTabs>
              <span className="demo-caption">Live props synced</span>
            </div>
            <CodeBlock
              code={currentCode}
              language={langToSyntax[lang] || 'tsx'}
              title={`${spec.name} · ${lang.toUpperCase()}`}
            />
          </div>
        )}
      </div>

      {/* Right: Controls Inspector + Event Telemetry */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="inspector-box">
          <div className="inspector-head">
            <span>Controls</span>
            <UiButton size="sm" variant="ghost" onUiClick={resetDefaults}>
              Reset
            </UiButton>
          </div>

          {playground.controls.map((ctrl) => {
            if (ctrl.type === 'select' && ctrl.options) {
              return (
                <div key={ctrl.key} className="control-field">
                  <span className="control-caption">{ctrl.label}</span>
                  <UiDropdown
                    size="sm"
                    value={String(values[ctrl.key] ?? '')}
                    aria-label={ctrl.label}
                    onUiDropdownChange={(e) => updateValue(ctrl.key, e.detail.value)}
                  >
                    {ctrl.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </UiDropdown>
                </div>
              );
            }

            if (ctrl.type === 'toggle') {
              return (
                <div key={ctrl.key} style={{ paddingBlock: 2 }}>
                  <UiToggle
                    size="sm"
                    checked={Boolean(values[ctrl.key])}
                    ariaLabel={ctrl.label}
                    onUiToggleChange={(e) => updateValue(ctrl.key, e.detail.checked)}
                  >
                    {ctrl.label}
                  </UiToggle>
                </div>
              );
            }

            return (
              <div key={ctrl.key} className="control-field">
                <UiInput
                  size="sm"
                  type={ctrl.type === 'number' ? 'number' : 'text'}
                  label={ctrl.label}
                  value={String(values[ctrl.key] ?? '')}
                  onUiInput={(e) =>
                    updateValue(
                      ctrl.key,
                      ctrl.type === 'number' ? Number(e.detail.value) : e.detail.value
                    )
                  }
                />
              </div>
            );
          })}
        </div>

        <div className="inspector-box">
          <div className="inspector-head">
            <span>Event Telemetry</span>
            {telemetry.length > 0 && (
              <UiButton size="sm" variant="ghost" onUiClick={() => setTelemetry([])}>
                Clear
              </UiButton>
            )}
          </div>

          {telemetry.length === 0 ? (
            <div className="telemetry-empty">
              Interact with {spec.name} in the stage to capture live CustomEvents.
            </div>
          ) : (
            <div className="telemetry-list" aria-live="polite">
              {telemetry.map((entry) => (
                <div key={entry.id} className="telemetry-row">
                  <span style={{ color: 'var(--muted)', marginInlineEnd: 8 }}>{entry.time}</span>
                  <span className="telemetry-evt">{entry.eventName}</span>
                  <span>{entry.detail}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
