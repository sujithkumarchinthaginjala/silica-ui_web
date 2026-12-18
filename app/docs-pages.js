import { Snackbar, Toast } from '../src/index.js';
import { TOKEN_SWATCHES } from './catalog.js';

/**
 * Pure Component Library Application navigation tree (no Getting Started prose docs):
 * - Components (Inputs, Surfaces, Feedback, Navigation, Data Display)
 * - System & Architecture (Tokens & Scale, How Silica Works)
 * - Live Application (Release Console)
 */
export const DOC_GROUPS = [
  {
    id: 'components',
    label: 'Components',
    isComponentsTree: true,
  },
  {
    id: 'system',
    label: 'System & Architecture',
    items: [
      { id: 'theming', label: 'Tokens & Scale' },
      { id: 'standards', label: 'How Silica Works' },
    ],
  },
  {
    id: 'live-app',
    label: 'Live Application',
    items: [{ id: 'playground', label: 'Release Console' }],
  },
];

export function renderDocPage(pageId, helpers) {
  const { createDemoBox, appState, applySystemSettings } = helpers;

  if (pageId === 'theming') {
    return {
      breadcrumb: ['Silica UI', 'System & Architecture', 'Tokens & Scale'],
      title: 'Tokens & Scale',
      tag: 'tokens.css',
      lead: 'Two-tier CSS design token system pairing Chalk (Light) and Graphite (Dark) color roles with the shared 36 / 44 / 52 px asymmetric sizing contract.',
      badges: ['01 Chalk', '02 Graphite', '36 / 44 / 52 px'],
      sections: [
        {
          id: 'color-roles',
          heading: 'Semantic color roles',
          build(sec) {
            sec.innerHTML += `<p class="doc-p muted">Click any token swatch to copy its CSS custom property reference.</p>`;
            const grid = document.createElement('div');
            grid.className = 'swatch-grid';
            for (const s of TOKEN_SWATCHES) {
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'swatch-card';
              btn.innerHTML = `
                <span class="swatch-chip" style="background:var(${s.varName})"></span>
                <span class="swatch-name">${s.name}</span>
                <span class="swatch-var">${s.varName}</span>
                <span style="font-size:11px;color:var(--muted);">${s.role}</span>
              `;
              btn.addEventListener('click', async () => {
                try {
                  await navigator.clipboard.writeText(`var(${s.varName})`);
                } catch {}
                Snackbar.show({ message: `Copied var(${s.varName})`, variant: 'info', duration: 2200 });
              });
              grid.appendChild(btn);
            }
            sec.appendChild(grid);
          },
        },
        {
          id: 'sizing-contract',
          heading: 'Control size contract (36 / 44 / 52 px)',
          build(sec) {
            sec.appendChild(
              createDemoBox({
                id: 'tokens-scale',
                caption: 'controlSizes · sm / md / lg alignment',
                stretch: true,
                render(stage) {
                  const stack = document.createElement('div');
                  stack.style.cssText = 'display:flex;flex-direction:column;gap:12px;width:100%;';
                  for (const [sz, lbl] of [
                    ['sm', 'Small · 36 px · 10px 4px'],
                    ['md', 'Medium · 44 px · 12px 5px'],
                    ['lg', 'Large · 52 px · 15px 6px'],
                  ]) {
                    const row = document.createElement('div');
                    row.style.cssText = 'display:grid;grid-template-columns:minmax(180px,1fr) auto;gap:12px;align-items:end;';
                    const inp = document.createElement('ui-input');
                    inp.setAttribute('size', sz);
                    inp.setAttribute('label', lbl);
                    inp.setAttribute('placeholder', `${sz} input`);
                    const btn = document.createElement('ui-button');
                    btn.size = sz;
                    btn.variant = 'primary';
                    btn.textContent = `Save ${sz.toUpperCase()}`;
                    row.append(inp, btn);
                    stack.appendChild(row);
                  }
                  stage.appendChild(stack);
                },
                snippets: {
                  html: `<ui-input size="sm" label="Small"></ui-input>\n<ui-button size="sm" variant="primary">Save SM</ui-button>`,
                  react: `<UiInput size="md" label="Medium" />\n<UiButton size="md" variant="primary">Save MD</UiButton>`,
                  vue: `<UiInput size="lg" label="Large" />\n<UiButton size="lg" variant="primary">Save LG</UiButton>`,
                  angular: `<ui-input size="md" label="Medium"></ui-input>`,
                },
              })
            );
          },
        },
      ],
    };
  }

  if (pageId === 'standards') {
    return {
      breadcrumb: ['Silica UI', 'System & Architecture', 'How Silica Works'],
      title: 'How Silica Works',
      tag: 'Architecture',
      lead: 'How the Silica UI runtime composes Shadow DOM stylesheets, ElementInternals forms, GSAP kinematics, and raised contour layers.',
      badges: ['adoptedStyleSheets', 'ElementInternals', 'RAISED_CONTOUR_CSS', 'GSAP'],
      sections: [
        {
          id: 'how-layers-work',
          heading: 'How surface layering works',
          build(sec) {
            const grid = document.createElement('div');
            grid.className = 'how-grid';
            for (const item of [
              {
                title: 'Matte Workspace Plane',
                detail: 'Primitives and layout containers render flat matte (--surface / --canvas) with 1px --line borders and --shadow-glass: none, eliminating ambient visual noise.',
              },
              {
                title: 'RAISED_CONTOUR_CSS',
                detail: 'Temporary overlays (Dropdown menus, Input popovers, Modals, Snackbars, Toasts) add .raised-layer: a 3px backdrop-filter blur membrane (::before) and 1px dual-arc conic-gradient border (::after + .contour-light).',
              },
              {
                title: 'Per-Document adoptedStyleSheets',
                detail: 'createSheet() and applyStyles() cache one CSSStyleSheet per Document via WeakMap, avoiding duplicate style parsing across dozens of Shadow DOM instances.',
              },
              {
                title: 'Solid Edge & Forced-Colors Fallbacks',
                detail: 'Adding .solid-edges or [contour="off"] swaps blurred membranes for crisp --edge-solid borders, and @media (forced-colors: active) switches to system CanvasText and Highlight tokens.',
              },
            ]) {
              const card = document.createElement('div');
              card.className = 'how-card';
              card.innerHTML = `<h3>${item.title}</h3><p>${item.detail}</p>`;
              grid.appendChild(card);
            }
            sec.appendChild(grid);
          },
        },
        {
          id: 'how-registration-works',
          heading: 'How registration & adapters work',
          build(sec) {
            sec.innerHTML += `
              <pre class="code-pre">// Side-effect-free barrel vs. auto-registration\nimport { registerAll, ensureElementDefined, Snackbar, Toast } from 'silica-ui';\nregisterAll(); // Idempotently defines all 22 custom elements\n\n// Or import a single primitive\nimport { defineButton } from 'silica-ui/button';\ndefineButton();</pre>
            `;
          },
        },
        {
          id: 'motion-speed',
          heading: 'How GSAP motion speed works',
          build(sec) {
            sec.innerHTML += `<p class="doc-p muted">getMotionSpeed(hostEl) reads the element's speed attribute or --ui-motion-speed CSS variable (default 0.8), scaling every GSAP timeline and skipping motion when prefers-reduced-motion matches.</p>`;
            const tabs = document.createElement('ui-tabs');
            tabs.setAttribute('size', 'sm');
            tabs.value = appState.motionSpeed;
            tabs.innerHTML = `
              <ui-tab-panel value="0.4" label="0.4x Slow"></ui-tab-panel>
              <ui-tab-panel value="0.8" label="0.8x Normal"></ui-tab-panel>
              <ui-tab-panel value="1.2" label="1.2x Fast"></ui-tab-panel>
            `;
            tabs.addEventListener('ui-tabs-change', (e) => {
              appState.motionSpeed = e.detail.value;
              applySystemSettings();
              Snackbar.show({ message: `Motion speed: ${e.detail.value}x`, variant: 'info', duration: 2200 });
            });
            sec.appendChild(tabs);
          },
        },
      ],
    };
  }

  // playground
  return {
    breadcrumb: ['Silica UI', 'Live Application', 'Release Console'],
    title: 'Release Console',
    tag: '14 Components Live',
    lead: 'Full interactive application workflow integrating all 14 Silica UI components: Stepper validation, Dropdown, Radio Group, Checkbox, Toggle, Accordion, 1:1 Modal morph, and Toast.promise().',
    badges: ['Full Integration', 'Linear Stepper', '1:1 Modal Morph'],
    sections: [
      {
        id: 'console',
        heading: 'Interactive deployment workflow',
        build(sec) {
          const card = document.createElement('ui-card');
          card.setAttribute('padding', 'md');
          card.innerHTML = `
            <ui-stepper id="pg-stepper" active="0" linear label="Release deployment steps">
              <ui-step step-id="config" label="Configuration" description="Name & owner"></ui-step>
              <ui-step step-id="policy" label="Runtime & Gate" description="Tier & checks"></ui-step>
              <ui-step step-id="launch" label="Review & Launch" description="Confirm release"></ui-step>

              <ui-step-panel step-id="config">
                <div class="pg-form-grid">
                  <ui-input id="pg-ws-name" label="Workspace Slug" value="silica-studio" pattern="^[a-z0-9-]+$" required clearable helper="Lowercase slug only."></ui-input>
                  <ui-input id="pg-ws-email" type="email" label="Owner Email" value="team@silica.dev" required clearable helper="Receives deployment alerts."></ui-input>
                </div>
                <div style="margin-top:14px;">
                  <ui-dropdown id="pg-region" value="eu-west" variant="accent" aria-label="Deployment region">
                    <option value="us-east" data-meta="18 ms">US East</option>
                    <option value="eu-west" data-meta="Default">EU West</option>
                    <option value="ap-south" data-meta="26 ms">AP South</option>
                  </ui-dropdown>
                </div>
              </ui-step-panel>

              <ui-step-panel step-id="policy">
                <div style="display:flex;flex-direction:column;gap:14px;">
                  <ui-radio-group id="pg-strategy" label="Rollout Strategy" variant="cards" orientation="horizontal" value="canary">
                    <ui-radio value="canary" label="Canary (10%)" description="Gradual verification."></ui-radio>
                    <ui-radio value="blue-green" label="Blue-Green" description="Instant cutover."></ui-radio>
                  </ui-radio-group>
                  <ui-checkbox id="pg-audit" checked badge="Required" label="Capture WCAG & telemetry audit"></ui-checkbox>
                  <ui-toggle id="pg-hitl" checked description="Require operator confirmation before promotion.">Human-in-the-loop gate</ui-toggle>
                </div>
              </ui-step-panel>

              <ui-step-panel step-id="launch">
                <ui-accordion variant="separated" size="sm">
                  <ui-accordion-item value="summary" heading="Deployment summary" meta="READY" open>
                    <p id="pg-summary-text" style="margin:0;font-size:13px;color:var(--muted);">Workspace configured and verified for launch.</p>
                  </ui-accordion-item>
                  <ui-accordion-item value="checks" heading="Standards checklist" meta="WCAG AA">
                    <p style="margin:0;font-size:13px;color:var(--muted);">Matte rest controls, 1px raised contour overlays, and ElementInternals form states verified.</p>
                  </ui-accordion-item>
                </ui-accordion>
              </ui-step-panel>
            </ui-stepper>

            <div class="pg-step-actions">
              <ui-button id="pg-prev-btn" size="sm" variant="secondary" disabled>Back</ui-button>
              <div style="display:flex;gap:8px;">
                <ui-button id="pg-reset-btn" size="sm" variant="ghost">Reset</ui-button>
                <ui-button id="pg-next-btn" size="sm" variant="primary">Continue</ui-button>
              </div>
            </div>
          `;

          const modal = document.createElement('ui-modal');
          modal.id = 'pg-modal';
          modal.size = 'md';
          modal.setAttribute('view', 'confirm');
          modal.innerHTML = `
            <ui-modal-view name="confirm">
              <h3 style="font-size:19px;font-weight:550;margin:0 0 8px;">Launch workspace release?</h3>
              <p style="font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 16px;">Promoting verified configuration to edge runtime.</p>
              <div style="display:flex;gap:8px;justify-content:flex-end;">
                <ui-button size="sm" variant="secondary" data-modal-close="cancel">Cancel</ui-button>
                <ui-button id="pg-launch-confirm" size="sm" variant="primary">Launch Now</ui-button>
              </div>
            </ui-modal-view>
          `;

          sec.append(card, modal);

          const stepper = card.querySelector('#pg-stepper');
          const prevBtn = card.querySelector('#pg-prev-btn');
          const nextBtn = card.querySelector('#pg-next-btn');
          const resetBtn = card.querySelector('#pg-reset-btn');
          const wsName = card.querySelector('#pg-ws-name');
          const wsEmail = card.querySelector('#pg-ws-email');
          const region = card.querySelector('#pg-region');
          const strategy = card.querySelector('#pg-strategy');
          const summaryText = card.querySelector('#pg-summary-text');

          const sync = () => {
            prevBtn.disabled = stepper.active === 0;
            nextBtn.textContent = stepper.active >= 2 ? 'Launch Release' : 'Continue';
            if (summaryText) {
              summaryText.textContent = `Workspace "${wsName.value || 'untitled'}" (${wsEmail.value}) · Region: ${region.value} · Strategy: ${strategy.value}.`;
            }
          };

          prevBtn.addEventListener('ui-click', () => {
            stepper.prev();
            sync();
          });

          nextBtn.addEventListener('ui-click', () => {
            if (stepper.active === 0) {
              if (!wsName.validate() || !wsEmail.validate()) {
                Snackbar.show({ message: 'Fix highlighted fields before continuing.', variant: 'error' });
                return;
              }
              stepper.next();
              sync();
              return;
            }
            if (stepper.active === 1) {
              stepper.next();
              sync();
              return;
            }
            modal.show(nextBtn);
          });

          resetBtn.addEventListener('ui-click', () => {
            stepper.reset();
            wsName.reset();
            wsEmail.reset();
            sync();
            Snackbar.show({ message: 'Workflow reset.', variant: 'info', duration: 2200 });
          });

          stepper.addEventListener('ui-step-change', sync);

          modal.querySelector('#pg-launch-confirm').addEventListener('ui-click', () => {
            modal.close('confirmed');
            Toast.promise(
              () => new Promise((r) => setTimeout(r, 1000)),
              {
                pending: { title: 'Deploying release…', description: `Target: ${wsName.value}` },
                resolved: { title: 'Release live', description: `${wsName.value} promoted via ${strategy.value}.` },
                error: { title: 'Release failed' },
              }
            );
          });
        },
      },
    ],
  };
}
