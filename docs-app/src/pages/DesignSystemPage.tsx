import { useState } from 'react';
import { UiButton, UiDropdown, UiInput, UiTabPanel, UiTabs, UiToggle } from 'silica-ui/react';
import { CodeBlock } from '../components/CodeBlock';
import { DocsLayout, type TocItem } from '../components/DocsLayout';
import { useTheme } from '../context/ThemeContext';
import { copyToClipboard } from '../utils/clipboard';
import { usePageMeta } from '../utils/seo';

interface DesignSystemPageProps {
  onOpenSearch: () => void;
}

const TOC: TocItem[] = [
  { id: 'colors', label: 'Colors & Palettes' },
  { id: 'typography', label: 'Typography' },
  { id: 'spacing', label: 'Spacing Scale' },
  { id: 'border-radius', label: 'Asymmetric Radius' },
  { id: 'elevation', label: 'Elevation & Contours' },
  { id: 'sizing', label: 'Component Sizing (36/44/52)' },
  { id: 'motion', label: 'Motion & Reduced Motion' },
  { id: 'themes', label: 'Light & Dark Tokens' },
];

interface SwatchDef {
  name: string;
  cssVar: string;
  lightHex: string;
  darkHex: string;
}

const CORE_SWATCHES: SwatchDef[] = [
  { name: 'Canvas', cssVar: '--canvas', lightHex: '#f2f3f5', darkHex: '#19191e' },
  { name: 'Surface', cssVar: '--surface', lightHex: '#fcfcfd', darkHex: '#24242b' },
  { name: 'Raised', cssVar: '--raised', lightHex: '#ffffff', darkHex: '#2d2c35' },
  { name: 'Paper', cssVar: '--paper', lightHex: '#e9e6ef', darkHex: '#34303e' },
  { name: 'Hairline', cssVar: '--line', lightHex: '#cdd1d9', darkHex: '#4b4857' },
  { name: 'Solid Edge', cssVar: '--edge-solid', lightHex: '#c8cdd9', darkHex: '#596176' },
  { name: 'Primary Text', cssVar: '--text', lightHex: '#252936', darkHex: '#eef0f6' },
  { name: 'Muted Text', cssVar: '--muted', lightHex: '#646c7d', darkHex: '#a4acbd' },
  { name: 'Accent', cssVar: '--accent', lightHex: '#5854b4', darkHex: '#c7bdf2' },
  { name: 'Accent Hover', cssVar: '--accent-hover', lightHex: '#474395', darkHex: '#dacffb' },
  { name: 'Accent Soft', cssVar: '--accent-soft', lightHex: '#eeecf8', darkHex: '#373140' },
  { name: 'Focus Ring', cssVar: '--focus', lightHex: '#6469df', darkHex: '#b8b7ff' },
  { name: 'Index Notch', cssVar: '--index', lightHex: '#827bbd', darkHex: '#b6a7cf' },
  { name: 'Success', cssVar: '--color-status-success', lightHex: '#26745a', darkHex: '#8cd1b3' },
  { name: 'Warning', cssVar: '--color-status-warning', lightHex: '#886418', darkHex: '#e7c77f' },
  { name: 'Danger', cssVar: '--color-status-danger', lightHex: '#9e3446', darkHex: '#f3a4b1' },
];

const RADIUS_TOKENS = [
  { name: 'sm (Compact)', cssVar: '--radius-sm', value: '10px 4px 10px 4px' },
  { name: 'md (Controls)', cssVar: '--radius-md', value: '12px 5px 12px 5px' },
  { name: 'lg (Large)', cssVar: '--radius-lg', value: '15px 6px 15px 6px' },
  { name: 'card (Panels)', cssVar: '--radius-card', value: '18px 6px 18px 6px' },
  { name: 'raised (Layers)', cssVar: '--radius-raised', value: '17px 7px 17px 7px' },
  { name: 'contour (Arc)', cssVar: '--radius-contour', value: '19px 9px 19px 9px' },
  { name: 'item (Rows)', cssVar: '--radius-item', value: '9px 3px 9px 3px' },
  { name: 'icon (Square)', cssVar: '--radius-icon', value: '10px 3px 10px 3px' },
  { name: 'pill (Badges)', cssVar: '--radius-pill', value: '9999px' },
];

const SPACING_STEPS = [4, 8, 12, 16, 24, 32, 40, 48, 64];

const TYPE_RAMP = [
  { role: 'xs / sm Control', rem: '0.6875rem', px: '11px', usage: 'Badges, monospace labels, sm button/input text' },
  { role: 'md Control', rem: '0.75rem', px: '12px', usage: 'Default 44px button/input labels, UI metadata' },
  { role: 'lg / Body Prose', rem: '0.875rem', px: '14px', usage: '52px control typography and standard documentation copy' },
  { role: 'Dialog Title', rem: '1.1875rem', px: '19px', usage: 'Modal dialog headings and focused view headers' },
];

export default function DesignSystemPage({ onOpenSearch }: DesignSystemPageProps) {
  const { theme, setTheme, contourOn, toggleContour, solidEdges, toggleSolidEdges, motionSpeed, setMotionSpeed } = useTheme();
  const [sizePreview, setSizePreview] = useState<'sm' | 'md' | 'lg'>('md');

  usePageMeta(
    'Design System & Tokens',
    'Inspect Silica UI Chalk & Graphite palettes, asymmetric corner radii, contour light optics, 36/44/52 px sizing, spacing, typography, and motion tokens.'
  );

  return (
    <DocsLayout onOpenSearch={onOpenSearch} toc={TOC}>
      <header className="doc-header">
        <div className="doc-kicker">Foundations</div>
        <h1 className="doc-title">Silica UI Design System</h1>
        <p className="doc-lead">
          Every token below is extracted directly from <code>src/tokens/tokens.js</code>, <code>primitives.css</code>, <code>semantic.css</code>, and <code>control-sizes.js</code>. Zero unverified values.
        </p>
      </header>

      {/* Colors */}
      <section id="colors" className="doc-section">
        <h2 className="doc-h2">
          <span>Colors &amp; Palettes</span>
          <span className="doc-h2-anchor">#colors</span>
        </h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <p className="doc-p muted">
            Click any swatch to copy <code>var(--token)</code>. Switch between Chalk and Graphite to verify live hex contrast.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <UiButton size="sm" variant={theme === 'light' ? 'primary' : 'secondary'} onUiClick={() => setTheme('light')}>
              Chalk (Light)
            </UiButton>
            <UiButton size="sm" variant={theme === 'dark' ? 'primary' : 'secondary'} onUiClick={() => setTheme('dark')}>
              Graphite (Dark)
            </UiButton>
          </div>
        </div>

        <div className="swatch-grid">
          {CORE_SWATCHES.map((sw) => (
            <button
              key={sw.cssVar}
              type="button"
              className="swatch-card"
              onClick={() => void copyToClipboard(`var(${sw.cssVar})`, `Copied var(${sw.cssVar})`)}
            >
              <span
                className="swatch-chip"
                style={{ background: `var(${sw.cssVar})` }}
                aria-hidden="true"
              />
              <span className="swatch-name">{sw.name}</span>
              <span className="swatch-var">{sw.cssVar}</span>
              <span className="swatch-var">
                L: {sw.lightHex} · D: {sw.darkHex}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section id="typography" className="doc-section">
        <h2 className="doc-h2">
          <span>Typography</span>
          <span className="doc-h2-anchor">#typography</span>
        </h2>
        <p className="doc-p muted">
          Pair crisp geometric UI sans (<code>Plus Jakarta Sans</code> / <code>Inter</code> / system UI) with technical monospace (<code>JetBrains Mono</code>) for tags, props, and numeric metadata.
        </p>
        <div className="api-table-wrap">
          <table className="api-table">
            <thead>
              <tr>
                <th>Scale Role</th>
                <th>Size (rem / px)</th>
                <th>Sample &amp; Usage</th>
              </tr>
            </thead>
            <tbody>
              {TYPE_RAMP.map((row) => (
                <tr key={row.role}>
                  <td><strong>{row.role}</strong></td>
                  <td><code>{row.rem}</code> / <code>{row.px}</code></td>
                  <td>
                    <div style={{ fontSize: row.px, fontWeight: 550 }}>Silica Optical Surface</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{row.usage}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Spacing */}
      <section id="spacing" className="doc-section">
        <h2 className="doc-h2">
          <span>Spacing Scale</span>
          <span className="doc-h2-anchor">#spacing</span>
        </h2>
        <div className="silica-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {SPACING_STEPS.map((px) => (
            <div key={px} style={{ display: 'grid', gridTemplateColumns: '88px 1fr', alignItems: 'center', gap: 12 }}>
              <code style={{ fontSize: 12 }}>{px}px</code>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    height: 12,
                    width: `${px * 3}px`,
                    maxWidth: '100%',
                    borderRadius: '4px 2px',
                    background: 'var(--accent)',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{px / 16}rem</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Asymmetric Radii */}
      <section id="border-radius" className="doc-section">
        <h2 className="doc-h2">
          <span>Asymmetric Border Radius</span>
          <span className="doc-h2-anchor">#border-radius</span>
        </h2>
        <p className="doc-p muted">
          Instead of uniform rounding, Silica alternates larger start/end diagonal radii against tighter corners (<code>12px 5px 12px 5px</code>) to establish unmistakable silhouette directionality.
        </p>
        <div className="swatch-grid">
          {RADIUS_TOKENS.map((r) => (
            <div key={r.name} className="swatch-card" style={{ cursor: 'default' }}>
              <div
                style={{
                  height: 46,
                  border: '1.5px solid var(--accent)',
                  background: 'var(--accent-soft)',
                  borderRadius: r.value,
                }}
              />
              <span className="swatch-name">{r.name}</span>
              <span className="swatch-var">{r.cssVar}</span>
              <span className="swatch-var">{r.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Elevation & Contour Light */}
      <section id="elevation" className="doc-section">
        <h2 className="doc-h2">
          <span>Elevation &amp; Interrupted Contour Light</span>
          <span className="doc-h2-anchor">#elevation</span>
        </h2>
        <p className="doc-p">
          <strong>Still, until lifted. Then a trace of light.</strong> Resting matte layers sit quiet on Chalk or Graphite paper with 1px hairlines. Only temporary elevated surfaces (Dropdown menus, Modal dialogs, Toast decks, Raised bars) carry dual-arc contour borders masked via <code>--contour-a</code> and <code>--contour-b</code>.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          <div className="silica-panel indexed">
            <span className="doc-kicker">Resting Surface</span>
            <p className="doc-p" style={{ marginTop: 8 }}>
              Flat <code>--surface</code> with <code>1px solid var(--line)</code>, top-left index notch, zero neon glow.
            </p>
          </div>

          <div className="raised-specimen" style={{ padding: 20 }}>
            <span className="raised-specimen-light" aria-hidden="true" />
            <span className="doc-kicker">Raised Contour Layer</span>
            <p className="doc-p" style={{ marginTop: 8 }}>
              Conic light arc around <code>--raised</code> + soft backdrop membrane blur.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
              <UiToggle size="sm" checked={contourOn} onUiToggleChange={toggleContour}>
                Contour Light
              </UiToggle>
              <UiToggle size="sm" checked={solidEdges} onUiToggleChange={toggleSolidEdges}>
                Solid Edges
              </UiToggle>
            </div>
          </div>
        </div>
      </section>

      {/* Component Sizing */}
      <section id="sizing" className="doc-section">
        <h2 className="doc-h2">
          <span>Component Sizing (36px · 44px · 52px)</span>
          <span className="doc-h2-anchor">#sizing</span>
        </h2>
        <p className="doc-p muted">
          Interactive inputs, dropdown triggers, buttons, and tabs align on a strict three-tier vertical grid defined in <code>src/tokens/control-sizes.js</code>.
        </p>

        <div className="silica-panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span className="doc-kicker">Live Toolbar Alignment Check ({sizePreview === 'sm' ? '36px' : sizePreview === 'md' ? '44px' : '52px'})</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <UiButton
                  key={sz}
                  size="sm"
                  variant={sizePreview === sz ? 'primary' : 'secondary'}
                  onUiClick={() => setSizePreview(sz)}
                >
                  {sz} ({sz === 'sm' ? '36px' : sz === 'md' ? '44px' : '52px'})
                </UiButton>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'end' }}>
            <UiInput size={sizePreview} placeholder={`Input ${sizePreview}`} />
            <UiDropdown size={sizePreview} value="opt1" aria-label="Matched height dropdown">
              <option value="opt1">Dropdown ({sizePreview})</option>
              <option value="opt2">Option B</option>
            </UiDropdown>
            <UiButton size={sizePreview} variant="primary">
              Button ({sizePreview})
            </UiButton>
          </div>
        </div>
      </section>

      {/* Motion & Transitions */}
      <section id="motion" className="doc-section">
        <h2 className="doc-h2">
          <span>Motion &amp; Reduced Motion</span>
          <span className="doc-h2-anchor">#motion</span>
        </h2>
        <p className="doc-p">
          Transitions use GSAP kinematics scaled by <code>--ui-motion-speed</code> (default <code>0.8</code>) or per-element <code>speed</code> props, and collapse gracefully when OS <code>prefers-reduced-motion: reduce</code> is active.
        </p>

        <div className="silica-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="doc-kicker">Active Motion Tier</span>
            {(['0.4', '0.8', '1.2'] as const).map((tier) => (
              <UiButton
                key={tier}
                size="sm"
                variant={motionSpeed === tier ? 'primary' : 'secondary'}
                onUiClick={() => setMotionSpeed(tier)}
              >
                {tier}x ({tier === '0.4' ? 'Snappy' : tier === '0.8' ? 'Calibrated' : 'Unhurried'})
              </UiButton>
            ))}
          </div>
          <UiTabs size="sm" value="t1">
            <UiTabPanel value="t1" label="Test Lens" />
            <UiTabPanel value="t2" label="Glide" />
            <UiTabPanel value="t3" label="Physics" />
          </UiTabs>
        </div>
      </section>

      {/* Light & Dark Token Import Reference */}
      <section id="themes" className="doc-section">
        <h2 className="doc-h2">
          <span>Token Consumption in CSS &amp; JS</span>
          <span className="doc-h2-anchor">#themes</span>
        </h2>
        <CodeBlock
          language="tsx"
          title="Import compiled token CSS or JS objects"
          code={`// 1. Load Chalk & Graphite CSS variables\nimport 'silica-ui/tokens.css';\n\n// 2. Or inspect programmatic token constants in JS/TS\nimport { CHALK_TOKENS, GRAPHITE_TOKENS, CONTROL_SIZES } from 'silica-ui/tokens';\nconsole.log(CONTROL_SIZES.md.height); // '44px'`}
        />
      </section>
    </DocsLayout>
  );
}
