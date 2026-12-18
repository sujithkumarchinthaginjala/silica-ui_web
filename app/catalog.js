import { Snackbar, Toast } from '../src/index.js';

/**
 * MUI-style categorized catalog for all 14 Silica UI components.
 */
export const COMPONENT_CATEGORIES = [
  { id: 'Inputs', label: 'Inputs' },
  { id: 'Surfaces', label: 'Surfaces' },
  { id: 'Feedback', label: 'Feedback' },
  { id: 'Navigation', label: 'Navigation' },
  { id: 'Data Display', label: 'Data Display' },
];

export const COMPONENT_CATALOG = [
  // =========================================================================
  // INPUTS
  // =========================================================================
  {
    id: 'button',
    num: '01',
    name: 'Button',
    tag: 'ui-button',
    muiCategory: 'Inputs',
    badges: ['Matte Control', '36 / 44 / 52 px', '44px Hitbox'],
    summary:
      'Buttons allow users to take actions and make choices with a single tap. Built on a matte rest surface with primary vertical-bracket kinematics.',
    demos: [
      {
        id: 'basic-button',
        title: 'Basic button',
        description:
          'Silica UI buttons come in four semantic variants: primary (accent with vertical bracket), secondary (default matte surface), ghost, and danger.',
        render(stage, log) {
          for (const [variant, text] of [
            ['primary', 'Primary'],
            ['secondary', 'Secondary'],
            ['ghost', 'Ghost'],
            ['danger', 'Danger'],
          ]) {
            const b = document.createElement('ui-button');
            b.variant = variant;
            b.textContent = text;
            b.addEventListener('ui-click', (e) => log('ui-click', e.detail));
            stage.appendChild(b);
          }
        },
        snippets: {
          html: `<ui-button variant="primary">Primary</ui-button>\n<ui-button variant="secondary">Secondary</ui-button>\n<ui-button variant="ghost">Ghost</ui-button>\n<ui-button variant="danger">Danger</ui-button>`,
          react: `<UiButton variant="primary">Primary</UiButton>\n<UiButton variant="secondary">Secondary</UiButton>\n<UiButton variant="ghost">Ghost</UiButton>\n<UiButton variant="danger">Danger</UiButton>`,
          vue: `<UiButton variant="primary">Primary</UiButton>\n<UiButton variant="secondary">Secondary</UiButton>`,
          angular: `<ui-button variant="primary">Primary</ui-button>\n<ui-button variant="secondary">Secondary</ui-button>`,
        },
      },
      {
        id: 'button-sizes-states',
        title: 'Sizes & states',
        description:
          'Three height tiers (36 / 44 / 52 px) align cleanly with inputs and dropdowns. Supports loading spinners and disabled matte states.',
        render(stage, log) {
          for (const size of ['sm', 'md', 'lg']) {
            const b = document.createElement('ui-button');
            b.size = size;
            b.variant = 'secondary';
            b.textContent = `Size ${size.toUpperCase()}`;
            b.addEventListener('ui-click', (e) => log('ui-click', e.detail));
            stage.appendChild(b);
          }
          const load = document.createElement('ui-button');
          load.loading = true;
          load.textContent = 'Saving';
          const dis = document.createElement('ui-button');
          dis.disabled = true;
          dis.textContent = 'Disabled';
          stage.append(load, dis);
        },
        snippets: {
          html: `<ui-button size="sm">Size SM</ui-button>\n<ui-button size="md">Size MD</ui-button>\n<ui-button size="lg">Size LG</ui-button>\n<ui-button loading>Saving</ui-button>\n<ui-button disabled>Disabled</ui-button>`,
          react: `<UiButton size="sm">Size SM</UiButton>\n<UiButton size="md">Size MD</UiButton>\n<UiButton size="lg">Size LG</UiButton>\n<UiButton loading>Saving</UiButton>`,
          vue: `<UiButton size="sm">Size SM</UiButton>\n<UiButton loading>Saving</UiButton>`,
          angular: `<ui-button size="sm">Size SM</ui-button>\n<ui-button loading>Saving</ui-button>`,
        },
      },
    ],
    defaults: {
      variant: 'primary',
      size: 'md',
      label: 'Deploy workspace',
      loading: false,
      disabled: false,
    },
    controls: [
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { value: 'primary', label: 'Primary (Accent)' },
          { value: 'secondary', label: 'Secondary (Default)' },
          { value: 'ghost', label: 'Ghost' },
          { value: 'danger', label: 'Danger' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm · 36 px' },
          { value: 'md', label: 'md · 44 px' },
          { value: 'lg', label: 'lg · 52 px' },
        ],
      },
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'loading', label: 'Loading', type: 'toggle' },
      { key: 'disabled', label: 'Disabled', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const btn = document.createElement('ui-button');
      btn.variant = state.variant;
      btn.size = state.size;
      btn.loading = state.loading;
      btn.disabled = state.disabled;
      btn.textContent = state.label || 'Action';
      btn.addEventListener('ui-click', (e) => logEvent('ui-click', e.detail));
      container.appendChild(btn);
    },
    snippets: {
      html: (s) =>
        `<ui-button variant="${s.variant}" size="${s.size}"${s.loading ? ' loading' : ''}${s.disabled ? ' disabled' : ''}>${s.label}</ui-button>`,
      react: (s) =>
        `<UiButton variant="${s.variant}" size="${s.size}"${s.loading ? ' loading' : ''}${s.disabled ? ' disabled' : ''} onUiClick={(e) => console.log(e.detail)}>\n  ${s.label}\n</UiButton>`,
      vue: (s) =>
        `<UiButton variant="${s.variant}" size="${s.size}"${s.loading ? ' loading' : ''}${s.disabled ? ' disabled' : ''}>${s.label}</UiButton>`,
      angular: (s) =>
        `<ui-button variant="${s.variant}" size="${s.size}"${s.loading ? ' loading' : ''}${s.disabled ? ' disabled' : ''}>${s.label}</ui-button>`,
    },
    api: [
      ['variant', 'attr / prop', "'secondary' | 'primary' | 'accent' | 'ghost' | 'danger'"],
      ['size', 'attr / prop', "'sm' (36px) | 'md' (44px) | 'lg' (52px)"],
      ['loading', 'boolean', 'Shows inline spinner, sets aria-busy="true", blocks clicks'],
      ['disabled', 'boolean', 'Disables native button and applies canvas matte surface'],
      ['ui-click', 'CustomEvent', 'detail: { variant, size }'],
      ['button', '::part', 'Inner <button> element'],
    ],
    howItWorks: [
      {
        title: 'Shadow DOM & Touch Target',
        detail: 'Attaches an open ShadowRoot with delegatesFocus: true wrapping a native <button part="button">. A centered ::after pseudo-hitbox guarantees a 44px minimum touch target even on size="sm" (36px).',
      },
      {
        title: 'Primary Bracket & Sizing Contract',
        detail: 'Consumes shared controlSizes tokens (36 / 44 / 52px heights and 10 / 12 / 15px asymmetric diagonal radii). Primary and accent variants render a 5px ::before vertical bracket that compresses from 13px to 7px on hover and 3px on active.',
      },
      {
        title: 'Loading, Disabled & Keyboard Kinematics',
        detail: 'Setting loading sets aria-busy="true", disables the inner button, and reveals an inline CSS spinner. Pressing Enter or Space runs a GSAP elastic micro-press (0.98 -> 1) when reduced-motion is off and dispatches ui-click.',
      },
    ],
  },

  {
    id: 'input',
    num: '02',
    name: 'Text Field / Input',
    tag: 'ui-input',
    muiCategory: 'Inputs',
    badges: ['Form-Associated', 'Raised Popovers', '10 Input Types'],
    summary:
      'Form-associated input with trailing vertical state bar, live constraint & domain validation, password strength meter, and raised-contour dial-code, calendar, and time popovers.',
    stretch: true,
    demos: [
      {
        id: 'basic-inputs',
        title: 'Basic text & validation states',
        description:
          'Supports persistent labels, helper text, clearable buttons, and automatic trailing vertical state bars for idle, focused, valid, and error states.',
        stretch: true,
        render(stage, log) {
          const grid = document.createElement('div');
          grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;width:100%;';
          const i1 = document.createElement('ui-input');
          i1.setAttribute('label', 'Workspace Name');
          i1.setAttribute('placeholder', 'silica-studio');
          i1.setAttribute('clearable', '');
          i1.setAttribute('helper', 'Lowercase slug.');
          i1.addEventListener('ui-input', (e) => log('ui-input', e.detail));

          const i2 = document.createElement('ui-input');
          i2.setAttribute('type', 'email');
          i2.setAttribute('label', 'Contact Email');
          i2.setAttribute('value', 'team@');
          i2.setAttribute('error', 'Enter a valid email address.');
          grid.append(i1, i2);
          stage.appendChild(grid);
        },
        snippets: {
          html: `<ui-input label="Workspace Name" placeholder="silica-studio" clearable helper="Lowercase slug."></ui-input>\n<ui-input type="email" label="Contact Email" error="Enter a valid email address."></ui-input>`,
          react: `<UiInput label="Workspace Name" placeholder="silica-studio" clearable onUiInput={(e) => console.log(e.detail)} />`,
          vue: `<UiInput v-model="name" label="Workspace Name" clearable />`,
          angular: `<ui-input formControlName="name" label="Workspace Name" clearable></ui-input>`,
        },
      },
      {
        id: 'input-pickers',
        title: 'Raised popovers: dial code, date & time',
        description:
          'Phone, date, and time fields mount temporary popovers styled with RAISED_CONTOUR_CSS (1px dual-arc contour + 3px blurred membrane).',
        stretch: true,
        render(stage, log) {
          const grid = document.createElement('div');
          grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;width:100%;';
          const tel = document.createElement('ui-input');
          tel.setAttribute('type', 'tel');
          tel.setAttribute('dial-code', '+91');
          tel.setAttribute('label', 'Mobile');
          tel.setAttribute('placeholder', '98765 43210');

          const date = document.createElement('ui-input');
          date.setAttribute('type', 'date');
          date.setAttribute('label', 'Release Date');
          date.setAttribute('value', '2026-12-16');

          const time = document.createElement('ui-input');
          time.setAttribute('type', 'time');
          time.setAttribute('label', 'Window');
          time.setAttribute('value', '14:30');

          for (const el of [tel, date, time]) {
            el.addEventListener('ui-input-change', (e) => log('ui-input-change', e.detail));
          }
          grid.append(tel, date, time);
          stage.appendChild(grid);
        },
        snippets: {
          html: `<ui-input type="tel" dial-code="+91" label="Mobile"></ui-input>\n<ui-input type="date" label="Release Date" value="2026-12-16"></ui-input>\n<ui-input type="time" label="Window" value="14:30"></ui-input>`,
          react: `<UiInput type="tel" dialCode="+91" label="Mobile" />\n<UiInput type="date" label="Release Date" value="2026-12-16" />`,
          vue: `<UiInput v-model="date" type="date" label="Release Date" />`,
          angular: `<ui-input formControlName="date" type="date" label="Release Date"></ui-input>`,
        },
      },
    ],
    defaults: {
      type: 'password',
      size: 'md',
      label: 'Vault Password',
      placeholder: 'Enter strong password',
      helper: 'Live strength meter & policy pills.',
      required: true,
      clearable: true,
      showCount: false,
      disabled: false,
    },
    controls: [
      {
        key: 'type',
        label: 'Type',
        type: 'select',
        options: [
          { value: 'text', label: 'text' },
          { value: 'email', label: 'email' },
          { value: 'password', label: 'password (strength)' },
          { value: 'search', label: 'search' },
          { value: 'tel', label: 'tel (dial-code)' },
          { value: 'date', label: 'date (calendar)' },
          { value: 'time', label: 'time (12h picker)' },
          { value: 'textarea', label: 'textarea' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm · 36 px' },
          { value: 'md', label: 'md · 44 px' },
          { value: 'lg', label: 'lg · 52 px' },
        ],
      },
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'required', label: 'Required', type: 'toggle' },
      { key: 'clearable', label: 'Clearable', type: 'toggle' },
      { key: 'showCount', label: 'Show Count', type: 'toggle' },
      { key: 'disabled', label: 'Disabled', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const input = document.createElement('ui-input');
      input.setAttribute('type', state.type);
      input.setAttribute('size', state.size);
      input.setAttribute('label', state.label);
      input.setAttribute('helper', state.helper);
      input.setAttribute('placeholder', state.type === 'tel' ? '98765 43210' : state.placeholder);
      if (state.type === 'tel') input.setAttribute('dial-code', '+91');
      if (state.type === 'password') {
        input.setAttribute('show-strength', '');
        input.setAttribute('require-upper', '');
        input.setAttribute('require-number', '');
        input.setAttribute('require-symbol', '');
      }
      if (state.required) input.setAttribute('required', '');
      if (state.clearable) input.setAttribute('clearable', '');
      if (state.showCount) input.setAttribute('show-count', '');
      if (state.disabled) input.setAttribute('disabled', '');
      input.addEventListener('ui-input', (e) => logEvent('ui-input', e.detail));
      input.addEventListener('ui-input-change', (e) => logEvent('ui-input-change', e.detail));

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;width:100%;';
      const valBtn = document.createElement('ui-button');
      valBtn.size = 'sm';
      valBtn.variant = 'secondary';
      valBtn.textContent = 'Validate';
      valBtn.addEventListener('ui-click', () => {
        const valid = input.validate();
        logEvent('validate()', { valid, value: input.value });
      });
      row.appendChild(valBtn);
      container.append(input, row);
    },
    snippets: {
      html: (s) =>
        `<ui-input type="${s.type}" size="${s.size}" label="${s.label}"${s.type === 'password' ? ' show-strength require-upper require-number' : ''}${s.required ? ' required' : ''}${s.clearable ? ' clearable' : ''}></ui-input>`,
      react: (s) =>
        `<UiInput type="${s.type}" size="${s.size}" label="${s.label}"${s.required ? ' required' : ''} onUiInput={(e) => console.log(e.detail)} />`,
      vue: (s) =>
        `<UiInput v-model="value" type="${s.type}" size="${s.size}" label="${s.label}" />`,
      angular: (s) =>
        `<ui-input formControlName="field" type="${s.type}" size="${s.size}" label="${s.label}"></ui-input>`,
    },
    api: [
      ['type', 'attribute', 'text | email | password | search | number | tel | url | date | time | textarea'],
      ['dial-code', 'attribute', 'Enables searchable country dial-code popover on type="tel"'],
      ['show-strength', 'boolean', 'Renders 4-segment meter & policy pills on type="password"'],
      ['validate() / setError()', 'methods', 'Programmatic & constraint validation'],
      ['ui-input / ui-input-change', 'CustomEvent', 'detail: { name, value, dialCode?, fullNumber? }'],
      ['shell / popover', '::part', 'Input border container & floating raised popover'],
    ],
    howItWorks: [
      {
        title: 'Trailing Vertical State Bar',
        detail: 'The matte .input-shell uses ::after to render a 4px status bar that morphs color and height across idle (13px --line), focused (20px --accent), valid (13px success), and error (7px danger).',
      },
      {
        title: 'Form Association & Validation Engine',
        detail: 'Declares static formAssociated = true with ElementInternals (setFormValue, setValidity, formResetCallback, formDisabledCallback). Supports restrict character filtering, email allowed-domains/blocked-domains, password rule pills + 4-bar strength meter, and per-rule error-* overrides.',
      },
      {
        title: 'Raised Contour Pickers',
        detail: 'For type="tel" (with dial-code), type="date", and type="time", clicking the trigger opens a .glass-popover.raised-layer panel using RAISED_CONTOUR_CSS and GSAP entrance/exit transitions.',
      },
    ],
  },

  {
    id: 'checkbox',
    num: '03',
    name: 'Checkbox',
    tag: 'ui-checkbox',
    muiCategory: 'Inputs',
    badges: ['Form-Associated', 'Indeterminate', 'Card Variant'],
    summary:
      'Checkboxes allow the user to select one or more items from a set, with indeterminate mixed state, badge/description slots, and a full-width card presentation.',
    demos: [
      {
        id: 'checkbox-states',
        title: 'Checked, indeterminate & card checkboxes',
        description:
          'Supports compact inline rows and card-framed selection rows with trailing pill badges.',
        render(stage, log) {
          const col = document.createElement('div');
          col.style.cssText = 'display:flex;flex-direction:column;gap:8px;width:100%;max-width:380px;';
          const c1 = document.createElement('ui-checkbox');
          c1.checked = true;
          c1.label = 'Product updates';
          const c2 = document.createElement('ui-checkbox');
          c2.indeterminate = true;
          c2.label = 'Partial project selection';
          const c3 = document.createElement('ui-checkbox');
          c3.variant = 'card';
          c3.checked = true;
          c3.badge = 'Recommended';
          c3.label = 'Telemetry audit';
          c3.description = 'Sync accessibility and interaction metrics.';
          for (const el of [c1, c2, c3]) {
            el.addEventListener('ui-checkbox-change', (e) => log('ui-checkbox-change', e.detail));
          }
          col.append(c1, c2, c3);
          stage.appendChild(col);
        },
        snippets: {
          html: `<ui-checkbox checked label="Product updates"></ui-checkbox>\n<ui-checkbox indeterminate label="Partial project selection"></ui-checkbox>\n<ui-checkbox variant="card" checked badge="Recommended" label="Telemetry audit" description="Sync accessibility metrics."></ui-checkbox>`,
          react: `<UiCheckbox checked label="Product updates" onUiCheckboxChange={(e) => console.log(e.detail)} />`,
          vue: `<UiCheckbox v-model="checked" label="Product updates" />`,
          angular: `<ui-checkbox formControlName="agreed" label="Product updates"></ui-checkbox>`,
        },
      },
    ],
    defaults: {
      variant: 'default',
      size: 'md',
      label: 'Enable workspace audit telemetry',
      badge: 'Live',
      description: 'Captures component interaction events locally.',
      checked: true,
      indeterminate: false,
      disabled: false,
    },
    controls: [
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { value: 'default', label: 'default' },
          { value: 'card', label: 'card' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm · 16 px box' },
          { value: 'md', label: 'md · 20 px box' },
          { value: 'lg', label: 'lg · 24 px box' },
        ],
      },
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'checked', label: 'Checked', type: 'toggle' },
      { key: 'indeterminate', label: 'Indeterminate', type: 'toggle' },
      { key: 'disabled', label: 'Disabled', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const cb = document.createElement('ui-checkbox');
      cb.variant = state.variant;
      cb.size = state.size;
      cb.label = state.label;
      if (state.badge) cb.badge = state.badge;
      if (state.description) cb.description = state.description;
      cb.checked = state.checked;
      cb.indeterminate = state.indeterminate;
      cb.disabled = state.disabled;
      cb.addEventListener('ui-checkbox-change', (e) => logEvent('ui-checkbox-change', e.detail));
      container.appendChild(cb);
    },
    snippets: {
      html: (s) =>
        `<ui-checkbox variant="${s.variant}" size="${s.size}"${s.checked ? ' checked' : ''}${s.indeterminate ? ' indeterminate' : ''}${s.disabled ? ' disabled' : ''} badge="${s.badge}">${s.label}</ui-checkbox>`,
      react: (s) =>
        `<UiCheckbox variant="${s.variant}" size="${s.size}" checked={${s.checked}} onUiCheckboxChange={(e) => console.log(e.detail)} label="${s.label}" />`,
      vue: (s) => `<UiCheckbox v-model="checked" variant="${s.variant}" label="${s.label}" />`,
      angular: (s) => `<ui-checkbox formControlName="agreed" variant="${s.variant}" label="${s.label}"></ui-checkbox>`,
    },
    api: [
      ['checked / indeterminate', 'boolean', 'Checked state or mixed horizontal bar'],
      ['variant', 'attr / prop', "'default' | 'card'"],
      ['required / error', 'attr / prop', 'Native ElementInternals constraint validation'],
      ['ui-checkbox-change', 'CustomEvent', 'detail: { checked, indeterminate, value, name }'],
      ['base / box / glyph / label / badge / error', '::part', 'Shadow parts for styling'],
    ],
    howItWorks: [
      {
        title: 'Native Checkbox + CustomStateSet',
        detail: 'Wraps an invisible native <input type="checkbox"> inside an asymmetric 6px/2px .box. Syncs :state(checked), :state(indeterminate), :state(disabled), and :state(invalid) on ElementInternals.',
      },
      {
        title: 'SVG Stroke-Dashoffset Geometry',
        detail: 'Both the checkmark (.check-path, dasharray 22) and mixed bar (.indet-path, dasharray 14) animate cleanly via stroke-dashoffset transitions paired with a GSAP elastic scale bounce on check.',
      },
      {
        title: 'Constraint Validation & Card Mode',
        detail: 'Participates in native <form> submission and reset. Setting variant="card" expands the row into a full-width matte card container that highlights its border when checked.',
      },
    ],
  },

  {
    id: 'radio',
    num: '04',
    name: 'Radio Group',
    tag: 'ui-radio-group',
    muiCategory: 'Inputs',
    badges: ['Form-Associated', 'Roving TabIndex', 'Nested Checkboxes'],
    summary:
      'The Radio Group allows the user to select one option from a set with roving tabindex, RTL-aware arrow wraparound, card layouts, and collapsible child checkboxes.',
    stretch: true,
    demos: [
      {
        id: 'radio-basic',
        title: 'Standard & card radio group',
        description:
          'Supports vertical/horizontal alignment and collapsible slot="children" checkboxes that unlock when their parent radio option is active.',
        stretch: true,
        render(stage, log) {
          const rg = document.createElement('ui-radio-group');
          rg.label = 'Deployment environment';
          rg.variant = 'cards';
          rg.value = 'staging';
          rg.innerHTML = `
            <ui-radio value="staging" label="Staging" description="Pre-release verification cluster." collapsible>
              <ui-checkbox slot="children" checked label="Auto-run axe-core accessibility sweep"></ui-checkbox>
            </ui-radio>
            <ui-radio value="prod" label="Production" badge="Protected" description="Global edge distribution."></ui-radio>
          `;
          rg.addEventListener('ui-radio-change', (e) => log('ui-radio-change', { value: e.detail.value }));
          stage.appendChild(rg);
        },
        snippets: {
          html: `<ui-radio-group label="Deployment environment" variant="cards" value="staging">\n  <ui-radio value="staging" label="Staging" collapsible>\n    <ui-checkbox slot="children" checked label="Auto-run axe-core sweep"></ui-checkbox>\n  </ui-radio>\n  <ui-radio value="prod" label="Production" badge="Protected"></ui-radio>\n</ui-radio-group>`,
          react: `<UiRadioGroup variant="cards" value="staging" onUiRadioChange={(e) => console.log(e.detail)}>\n  <UiRadio value="staging" label="Staging" />\n  <UiRadio value="prod" label="Production" />\n</UiRadioGroup>`,
          vue: `<UiRadioGroup v-model="env" variant="cards">\n  <UiRadio value="staging" label="Staging" />\n</UiRadioGroup>`,
          angular: `<ui-radio-group formControlName="env" variant="cards">\n  <ui-radio value="staging" label="Staging"></ui-radio>\n</ui-radio-group>`,
        },
      },
    ],
    defaults: {
      variant: 'cards',
      orientation: 'vertical',
      size: 'md',
      value: 'team',
      disabled: false,
    },
    controls: [
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { value: 'default', label: 'default' },
          { value: 'cards', label: 'cards' },
        ],
      },
      {
        key: 'orientation',
        label: 'Orientation',
        type: 'select',
        options: [
          { value: 'vertical', label: 'vertical' },
          { value: 'horizontal', label: 'horizontal' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm' },
          { value: 'md', label: 'md' },
          { value: 'lg', label: 'lg' },
        ],
      },
      { key: 'disabled', label: 'Disabled', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const group = document.createElement('ui-radio-group');
      group.name = 'explorer-tier';
      group.label = 'Workspace visibility';
      group.variant = state.variant;
      group.orientation = state.orientation;
      group.size = state.size;
      group.value = state.value;
      group.disabled = state.disabled;
      group.innerHTML = `
        <ui-radio value="private" label="Private" description="Visible only to invited members."></ui-radio>
        <ui-radio value="team" label="Workspace" badge="Recommended" description="Shared with all collaborators."></ui-radio>
        <ui-radio value="public" label="Public showcase" description="Indexed for external inspection."></ui-radio>
      `;
      group.addEventListener('ui-radio-change', (e) => {
        state.value = e.detail.value;
        logEvent('ui-radio-change', { value: e.detail.value, previousValue: e.detail.previousValue });
      });
      container.appendChild(group);
    },
    snippets: {
      html: (s) =>
        `<ui-radio-group name="tier" variant="${s.variant}" orientation="${s.orientation}" size="${s.size}" value="${s.value}">\n  <ui-radio value="private" label="Private"></ui-radio>\n  <ui-radio value="team" label="Workspace"></ui-radio>\n</ui-radio-group>`,
      react: (s) =>
        `<UiRadioGroup variant="${s.variant}" orientation="${s.orientation}" value="${s.value}">\n  <UiRadio value="private" label="Private" />\n</UiRadioGroup>`,
      vue: (s) => `<UiRadioGroup v-model="tier" variant="${s.variant}"></UiRadioGroup>`,
      angular: (s) => `<ui-radio-group formControlName="tier" variant="${s.variant}"></ui-radio-group>`,
    },
    api: [
      ['variant', 'attr / prop', "'default' | 'cards' (group) · 'default' | 'card' (radio)"],
      ['orientation', 'attr / prop', "'vertical' | 'horizontal'"],
      ['collapsible', 'boolean (ui-radio)', 'Reveals slot="children" checkboxes only when selected'],
      ['ui-radio-change', 'CustomEvent', 'detail: { value, previousValue, selectedOption }'],
      ['label / options', '::part', 'Group label and radiogroup options container'],
    ],
    howItWorks: [
      {
        title: 'Roving TabIndex & RTL Keyboard Navigation',
        detail: 'UiRadioGroup manages role="radiogroup" and assigns tabIndex=0 only to the checked (or first enabled) UiRadio. ArrowUp/Down/Left/Right (RTL-aware), Home, and End wrap around enabled options and skip disabled ones.',
      },
      {
        title: 'Nested Collapsible Child Checkboxes',
        detail: 'UiRadio projects direct child <ui-checkbox> elements into slot="children" and automatically disables/locks them whenever the parent radio option is unchecked.',
      },
      {
        title: 'Form Participation',
        detail: 'UiRadioGroup is formAssociated = true, submitting the selected value in FormData, propagating size/variant/disabled to child radios, and supporting required/custom validity.',
      },
    ],
  },

  {
    id: 'toggle',
    num: '05',
    name: 'Switch / Toggle',
    tag: 'ui-toggle',
    muiCategory: 'Inputs',
    badges: ['Form-Associated', 'Drag-to-Toggle', 'Capsule / Rail'],
    summary:
      'Switches toggle the state of a single setting on or off. Features GSAP liquid-droplet thumb stretch, capsule and rail silhouettes, and direct pointer drag.',
    demos: [
      {
        id: 'toggle-shapes',
        title: 'Capsule & rail silhouettes',
        description:
          'Supports click, keyboard Space/Enter, and direct drag-to-toggle across the track.',
        render(stage, log) {
          const col = document.createElement('div');
          col.style.cssText = 'display:flex;flex-direction:column;gap:8px;width:100%;max-width:340px;';
          const t1 = document.createElement('ui-toggle');
          t1.checked = true;
          t1.setAttribute('description', 'Standard capsule silhouette.');
          t1.textContent = 'Live theme sync';
          const t2 = document.createElement('ui-toggle');
          t2.shape = 'rail';
          t2.setAttribute('description', 'Slim floating rail silhouette.');
          t2.textContent = 'Compact rail mode';
          for (const el of [t1, t2]) {
            el.addEventListener('ui-toggle-change', (e) => log('ui-toggle-change', e.detail));
          }
          col.append(t1, t2);
          stage.appendChild(col);
        },
        snippets: {
          html: `<ui-toggle checked description="Standard capsule.">Live theme sync</ui-toggle>\n<ui-toggle shape="rail" description="Slim floating rail.">Compact rail mode</ui-toggle>`,
          react: `<UiToggle checked onUiToggleChange={(e) => console.log(e.detail)}>Live theme sync</UiToggle>`,
          vue: `<UiToggle v-model="enabled">Live theme sync</UiToggle>`,
          angular: `<ui-toggle formControlName="enabled">Live theme sync</ui-toggle>`,
        },
      },
    ],
    defaults: {
      shape: 'capsule',
      size: 'md',
      labelPosition: 'right',
      checked: true,
      disabled: false,
      label: 'Sync optical theme tokens',
      description: 'Automatically tracks data-theme across shadow roots.',
    },
    controls: [
      {
        key: 'shape',
        label: 'Shape',
        type: 'select',
        options: [
          { value: 'capsule', label: 'capsule' },
          { value: 'rail', label: 'rail' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm' },
          { value: 'md', label: 'md' },
          { value: 'lg', label: 'lg' },
        ],
      },
      {
        key: 'labelPosition',
        label: 'Label Position',
        type: 'select',
        options: [
          { value: 'right', label: 'right' },
          { value: 'left', label: 'left' },
        ],
      },
      { key: 'checked', label: 'Checked', type: 'toggle' },
      { key: 'disabled', label: 'Disabled', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const toggle = document.createElement('ui-toggle');
      toggle.shape = state.shape;
      toggle.size = state.size;
      toggle.labelPosition = state.labelPosition;
      toggle.checked = state.checked;
      toggle.disabled = state.disabled;
      toggle.setAttribute('description', state.description);
      toggle.textContent = state.label;
      toggle.addEventListener('ui-toggle-change', (e) => {
        state.checked = e.detail.checked;
        logEvent('ui-toggle-change', e.detail);
      });
      container.appendChild(toggle);
    },
    snippets: {
      html: (s) =>
        `<ui-toggle shape="${s.shape}" size="${s.size}" label-position="${s.labelPosition}"${s.checked ? ' checked' : ''}>${s.label}</ui-toggle>`,
      react: (s) =>
        `<UiToggle shape="${s.shape}" size="${s.size}" checked={${s.checked}}>${s.label}</UiToggle>`,
      vue: (s) => `<UiToggle v-model="enabled" shape="${s.shape}">${s.label}</UiToggle>`,
      angular: (s) => `<ui-toggle formControlName="enabled" shape="${s.shape}">${s.label}</ui-toggle>`,
    },
    api: [
      ['shape', 'attr / prop', "'capsule' | 'rail'"],
      ['label-position', 'attr / prop', "'right' | 'left'"],
      ['checked / required / disabled', 'boolean', 'Form-associated switch state'],
      ['ui-toggle-change', 'CustomEvent', 'detail: { checked, name, value, trigger }'],
      ['button / track / channel / thumb / label', '::part', 'Switch internal elements'],
    ],
    howItWorks: [
      {
        title: 'Liquid-Droplet GSAP Thumb Physics',
        detail: 'On pointerdown, the asymmetric 16x16 thumb stretches horizontally (1.24x width, 0.94 scaleY) in press anticipation; on toggle, a two-phase GSAP timeline bridges across the 40x24 track before snapping to rest.',
      },
      {
        title: 'Direct Drag-to-Toggle',
        detail: 'Tracks pointer movement across the track once delta > 5px, setting :state(dragging) and committing ON/OFF if released past 42% of maxTravel—otherwise releasing smoothly back.',
      },
      {
        title: 'Accessible Switch & Form Value',
        detail: 'Renders <button role="switch" aria-checked>, supports shape="capsule" or shape="rail", flips label side with label-position="left", and submits value via ElementInternals.',
      },
    ],
  },

  {
    id: 'dropdown',
    num: '06',
    name: 'Select / Dropdown',
    tag: 'ui-dropdown',
    muiCategory: 'Inputs',
    badges: ['Raised Contour', 'Meniscus Fill', 'Stamp Physics'],
    summary:
      'Select components collect user-provided information from a list of options. Its raised menu carries the dual-arc contour perimeter and liquid meniscus fill.',
    demos: [
      {
        id: 'dropdown-basic',
        title: 'Default & accent dropdown',
        description:
          'Open the menu to see sequential GSAP option landing, 1px contour light around the raised menu, and SVG wave selection fill.',
        render(stage, log) {
          const dd1 = document.createElement('ui-dropdown');
          dd1.value = 'team';
          dd1.variant = 'accent';
          dd1.setAttribute('aria-label', 'Workspace plan');
          dd1.innerHTML = `
            <option value="personal">Personal</option>
            <option value="team" data-meta="Active">Team Studio</option>
            <option value="business" data-meta="SLA">Business</option>
            <option value="enterprise" disabled>Enterprise</option>
          `;
          dd1.addEventListener('ui-dropdown-change', (e) => log('ui-dropdown-change', e.detail));
          stage.appendChild(dd1);
        },
        snippets: {
          html: `<ui-dropdown variant="accent" value="team">\n  <option value="personal">Personal</option>\n  <option value="team" data-meta="Active">Team Studio</option>\n  <option value="business" data-meta="SLA">Business</option>\n</ui-dropdown>`,
          react: `<UiDropdown variant="accent" value="team" onUiDropdownChange={(e) => console.log(e.detail)}>\n  <option value="team">Team Studio</option>\n</UiDropdown>`,
          vue: `<UiDropdown v-model="plan" variant="accent">\n  <option value="team">Team Studio</option>\n</UiDropdown>`,
          angular: `<ui-dropdown formControlName="plan" variant="accent">\n  <option value="team">Team Studio</option>\n</ui-dropdown>`,
        },
      },
    ],
    defaults: {
      variant: 'accent',
      size: 'md',
      fillDirection: 'vertical',
      stamp: 'on',
      value: 'team',
      disabled: false,
    },
    controls: [
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { value: 'default', label: 'default' },
          { value: 'accent', label: 'accent' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm · 36 px' },
          { value: 'md', label: 'md · 44 px' },
          { value: 'lg', label: 'lg · 52 px' },
        ],
      },
      {
        key: 'fillDirection',
        label: 'Fill Direction',
        type: 'select',
        options: [
          { value: 'vertical', label: 'vertical' },
          { value: 'horizontal', label: 'horizontal' },
        ],
      },
      {
        key: 'stamp',
        label: 'Stamp Impact',
        type: 'select',
        options: [
          { value: 'on', label: 'on' },
          { value: 'off', label: 'off' },
        ],
      },
      { key: 'disabled', label: 'Disabled', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const dd = document.createElement('ui-dropdown');
      dd.variant = state.variant;
      dd.size = state.size;
      dd.fillDirection = state.fillDirection;
      dd.stamp = state.stamp;
      dd.value = state.value;
      dd.disabled = state.disabled;
      dd.setAttribute('aria-label', 'Workspace plan');
      dd.innerHTML = `
        <option value="personal">Personal</option>
        <option value="team" data-meta="Active">Team Studio</option>
        <option value="business" data-meta="SLA">Business</option>
        <option value="enterprise" disabled>Enterprise</option>
      `;
      dd.addEventListener('ui-dropdown-change', (e) => {
        state.value = e.detail.value;
        logEvent('ui-dropdown-change', e.detail);
      });
      container.appendChild(dd);
    },
    snippets: {
      html: (s) =>
        `<ui-dropdown variant="${s.variant}" size="${s.size}" fill-direction="${s.fillDirection}" stamp="${s.stamp}" value="${s.value}">\n  <option value="personal">Personal</option>\n  <option value="team" data-meta="Active">Team Studio</option>\n</ui-dropdown>`,
      react: (s) =>
        `<UiDropdown variant="${s.variant}" size="${s.size}" value="${s.value}">...</UiDropdown>`,
      vue: (s) => `<UiDropdown v-model="plan" variant="${s.variant}">...</UiDropdown>`,
      angular: (s) => `<ui-dropdown formControlName="plan" variant="${s.variant}">...</ui-dropdown>`,
    },
    api: [
      ['value / placeholder / variant / size', 'attr / prop', 'Selection state & 36/44/52px trigger scale'],
      ['fill-direction', 'attr / prop', "'vertical' | 'horizontal' SVG wave fill"],
      ['stamp', 'attr / prop', "'on' | 'off' diamond reticle impact animation"],
      ['open() / close() / toggle()', 'methods', 'Programmatic popover control'],
      ['ui-dropdown-change', 'CustomEvent', 'detail: { value, label }'],
      ['trigger / menu', '::part', 'Trigger button & raised contour menu'],
    ],
    howItWorks: [
      {
        title: 'Declarative Option Parsing & Raised Menu',
        detail: 'Observes slotted light-DOM <option> nodes (including data-meta and disabled/<optgroup disabled>) and projects them into a .menu.raised-layer listbox using RAISED_CONTOUR_CSS.',
      },
      {
        title: 'Sequential Stack Landing & Tuck',
        detail: 'Opening animates the menu height step-by-step while each option drops sequentially from behind the option above it; closing reverses the tuck from bottom to top.',
      },
      {
        title: 'Stamp Physics & Liquid Meniscus Fill',
        detail: 'Selecting an option drains the previous selection, optionally drops the crystalline diamond indicator with back.out(2.4) impact (stamp="on"), and animates an SVG sine wave fill horizontally or vertically.',
      },
    ],
  },

  // =========================================================================
  // SURFACES
  // =========================================================================
  {
    id: 'card',
    num: '07',
    name: 'Card',
    tag: 'ui-card',
    muiCategory: 'Surfaces',
    badges: ['Index Notch', '@container', 'Selectable'],
    summary:
      'Cards contain content and actions about a single subject. Flat matte at rest with a top-left index notch; selection extends the notch and adds a corner mark.',
    stretch: true,
    demos: [
      {
        id: 'card-pair',
        title: 'Default & selected card',
        description:
          'Selection adds color and expands the top index notch without adding drop shadows.',
        stretch: true,
        render(stage, log) {
          const grid = document.createElement('div');
          grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;width:100%;';
          const c1 = document.createElement('ui-card');
          c1.cardId = 'default-specimen';
          c1.selectable = true;
          c1.innerHTML = `
            <div slot="header" style="font:11px ui-monospace,monospace;color:var(--muted);">WORKSPACE</div>
            <h4 style="font-size:15px;font-weight:600;margin:0;">Design system</h4>
            <p style="font-size:12px;color:var(--muted);margin:0;">Click to toggle selection state.</p>
          `;
          const c2 = document.createElement('ui-card');
          c2.cardId = 'selected-specimen';
          c2.selectable = true;
          c2.selected = true;
          c2.innerHTML = `
            <div slot="header" style="font:11px ui-monospace,monospace;color:var(--accent);">SELECTED</div>
            <h4 style="font-size:15px;font-weight:600;margin:0;">Active node</h4>
            <p style="font-size:12px;color:var(--muted);margin:0;">Extended notch + corner diamond mark.</p>
          `;
          for (const el of [c1, c2]) {
            el.addEventListener('ui-card-select', (e) => log('ui-card-select', e.detail));
          }
          grid.append(c1, c2);
          stage.appendChild(grid);
        },
        snippets: {
          html: `<ui-card selectable>\n  <div slot="header">WORKSPACE</div>\n  <h4>Design system</h4>\n</ui-card>\n<ui-card selectable selected>\n  <div slot="header">SELECTED</div>\n  <h4>Active node</h4>\n</ui-card>`,
          react: `<UiCard selectable selected onUiCardSelect={(e) => console.log(e.detail)}>...</UiCard>`,
          vue: `<UiCard selectable selected>...</UiCard>`,
          angular: `<ui-card selectable selected>...</ui-card>`,
        },
      },
    ],
    defaults: {
      variant: 'glass',
      tone: '',
      size: 'md',
      orientation: 'vertical',
      interactive: true,
      selectable: true,
      selected: false,
      loading: false,
    },
    controls: [
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { value: 'glass', label: 'glass (Surface)' },
          { value: 'elevated', label: 'elevated (Raised)' },
          { value: 'recessed', label: 'recessed (Canvas)' },
          { value: 'accent', label: 'accent (Soft)' },
        ],
      },
      {
        key: 'tone',
        label: 'Semantic Tone',
        type: 'select',
        options: [
          { value: '', label: 'None' },
          { value: 'primary', label: 'Primary' },
          { value: 'success', label: 'Success' },
          { value: 'warning', label: 'Warning' },
          { value: 'danger', label: 'Danger' },
        ],
      },
      {
        key: 'orientation',
        label: 'Orientation',
        type: 'select',
        options: [
          { value: 'vertical', label: 'Vertical' },
          { value: 'horizontal', label: 'Horizontal (@container)' },
        ],
      },
      { key: 'selectable', label: 'Selectable', type: 'toggle' },
      { key: 'selected', label: 'Selected', type: 'toggle' },
      { key: 'loading', label: 'Loading Scan', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const card = document.createElement('ui-card');
      card.cardId = 'demo-card';
      card.variant = state.variant;
      if (state.tone) card.tone = state.tone;
      card.size = state.size;
      card.orientation = state.orientation;
      card.interactive = state.interactive;
      card.selectable = state.selectable;
      card.selected = state.selected;
      card.loading = state.loading;
      card.innerHTML = `
        <div slot="header" style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-family:var(--font-family-mono);color:var(--muted);">
          <span>WORKSPACE NODE</span>
          <span>v0.1.2</span>
        </div>
        <h4 style="font-size:15px;font-weight:600;margin:0;">Silica Optical Slab</h4>
        <p style="font-size:12px;color:var(--muted);line-height:1.6;margin:0;">
          Matte at rest with a top index notch. Nested controls are guarded from hijacking card clicks.
        </p>
        <div slot="footer" style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--muted);">
          <span>8 members</span>
          <ui-button size="sm" variant="secondary">Inspect</ui-button>
        </div>
      `;
      card.addEventListener('ui-card-select', (e) => logEvent('ui-card-select', e.detail));
      card.addEventListener('ui-card-click', (e) => logEvent('ui-card-click', e.detail));
      container.appendChild(card);
    },
    snippets: {
      html: (s) =>
        `<ui-card variant="${s.variant}"${s.tone ? ` tone="${s.tone}"` : ''} orientation="${s.orientation}"${s.selectable ? ' selectable' : ''}${s.selected ? ' selected' : ''}>\n  <div slot="header">Workspace Node</div>\n  <p>Card body content</p>\n</ui-card>`,
      react: (s) => `<UiCard variant="${s.variant}"${s.selectable ? ' selectable' : ''}>...</UiCard>`,
      vue: (s) => `<UiCard variant="${s.variant}"${s.selectable ? ' selectable' : ''}>...</UiCard>`,
      angular: (s) => `<ui-card variant="${s.variant}"${s.selectable ? ' selectable' : ''}>...</ui-card>`,
    },
    api: [
      ['variant', 'attr / prop', "'glass' | 'elevated' | 'recessed' | 'accent'"],
      ['tone', 'attr / prop', "'primary' | 'success' | 'warning' | 'danger'"],
      ['orientation', 'attr / prop', "'vertical' | 'horizontal' (collapses < 520px)"],
      ['selectable / selected', 'boolean', 'Toggles selection state, notch width & diamond marker'],
      ['ui-card-select / ui-card-click', 'CustomEvent', 'detail: { cardId, selected / variant }'],
      ['base / media / header / body / footer', '::part', 'Card shell & slot containers'],
    ],
    howItWorks: [
      {
        title: 'Index Notch & Selection Geometry',
        detail: 'Uses ::before to anchor a 20x3px matte top-left index notch. When selected (or :state(selected)), the notch extends to 36px in --accent and ::after places a 5x5px 45-degree diamond mark at the top right.',
      },
      {
        title: 'Container-Responsive Split Layout',
        detail: 'Declares container-type: inline-size on :host so orientation="horizontal" renders a 2-column grid above 520px and collapses cleanly into a vertical stack below 520px.',
      },
      {
        title: 'Nested Control Click Guard',
        detail: 'Inspects event.composedPath() on click so interactive inner buttons, inputs, or links inside the card are never hijacked by card-level ui-card-click or ui-card-select events.',
      },
    ],
  },

  {
    id: 'accordion',
    num: '08',
    name: 'Accordion',
    tag: 'ui-accordion',
    muiCategory: 'Surfaces',
    badges: ['Split / Flush', 'Hover Glide', 'WAI-ARIA Keys'],
    summary:
      'Accordions allow users to show and hide sections of related content on a page, with separated split-deck or flush stack presentations.',
    stretch: true,
    demos: [
      {
        id: 'accordion-separated',
        title: 'Separated split-deck & flush stack',
        description:
          'Hover over closed items to glide the soft highlight, and use ArrowUp / ArrowDown / Home / End for WAI-ARIA keyboard navigation.',
        stretch: true,
        render(stage, log) {
          const acc = document.createElement('ui-accordion');
          acc.variant = 'separated';
          acc.innerHTML = `
            <ui-accordion-item value="one" heading="Who can access this workspace?" meta="01" open>
              <p style="margin:0;font-size:13px;color:var(--muted);">Invited members view shared components; owners manage permissions.</p>
            </ui-accordion-item>
            <ui-accordion-item value="two" heading="How are raised layers styled?" meta="02">
              <p style="margin:0;font-size:13px;color:var(--muted);">Temporary layers use RAISED_CONTOUR_CSS with 1px dual-arc conic paint.</p>
            </ui-accordion-item>
          `;
          acc.addEventListener('ui-accordion-change', (e) => log('ui-accordion-change', e.detail));
          stage.appendChild(acc);
        },
        snippets: {
          html: `<ui-accordion variant="separated">\n  <ui-accordion-item value="one" heading="Question 1" meta="01" open>Answer</ui-accordion-item>\n  <ui-accordion-item value="two" heading="Question 2" meta="02">Answer</ui-accordion-item>\n</ui-accordion>`,
          react: `<UiAccordion variant="separated" onUiAccordionChange={(e) => console.log(e.detail)}>...</UiAccordion>`,
          vue: `<UiAccordion variant="separated">...</UiAccordion>`,
          angular: `<ui-accordion variant="separated">...</ui-accordion>`,
        },
      },
    ],
    defaults: {
      variant: 'separated',
      size: 'md',
      multiple: false,
    },
    controls: [
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { value: 'separated', label: 'separated (Split Deck)' },
          { value: 'flush', label: 'flush (Elevated Stack)' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm' },
          { value: 'md', label: 'md' },
          { value: 'lg', label: 'lg' },
        ],
      },
      { key: 'multiple', label: 'Multiple Open', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const acc = document.createElement('ui-accordion');
      acc.variant = state.variant;
      acc.size = state.size;
      acc.multiple = state.multiple;
      acc.innerHTML = `
        <ui-accordion-item value="geometry" heading="Asymmetric corner geometry" meta="01" open>
          <p style="margin:0;font-size:13px;color:var(--muted);">Diagonal radii (12px 5px) unify every primitive and composite layer.</p>
        </ui-accordion-item>
        <ui-accordion-item value="contour" heading="Raised contour membrane" meta="02">
          <p style="margin:0;font-size:13px;color:var(--muted);">Only temporary layers above the workspace reveal a 1px dual-arc contour.</p>
        </ui-accordion-item>
        <ui-accordion-item value="motion" heading="Composited GSAP kinematics" meta="03">
          <p style="margin:0;font-size:13px;color:var(--muted);">Respects prefers-reduced-motion and --ui-motion-speed tokens.</p>
        </ui-accordion-item>
      `;
      acc.addEventListener('ui-accordion-change', (e) => logEvent('ui-accordion-change', e.detail));
      container.appendChild(acc);
    },
    snippets: {
      html: (s) =>
        `<ui-accordion variant="${s.variant}" size="${s.size}"${s.multiple ? ' multiple' : ''}>\n  <ui-accordion-item value="one" heading="First Plate" meta="01" open>Content</ui-accordion-item>\n</ui-accordion>`,
      react: (s) => `<UiAccordion variant="${s.variant}" size="${s.size}">...</UiAccordion>`,
      vue: (s) => `<UiAccordion variant="${s.variant}" size="${s.size}">...</UiAccordion>`,
      angular: (s) => `<ui-accordion variant="${s.variant}" size="${s.size}">...</ui-accordion>`,
    },
    api: [
      ['variant', 'attr / prop', "'separated' | 'flush'"],
      ['multiple', 'boolean', 'Allows multiple items open simultaneously'],
      ['meta (item)', 'attr / prop', 'Leading tabular monospace label'],
      ['ui-accordion-change', 'CustomEvent', 'detail: { accordionId, value, open, openValues }'],
      ['base / item / trigger / icon / panel', '::part', 'Accordion & item shadow parts'],
    ],
    howItWorks: [
      {
        title: 'CSS Grid-Track Unfolding + GSAP Focus-In',
        detail: 'Each UiAccordionItem uses CSS grid-template-rows: 0fr -> 1fr on .panel-clip alongside GSAP opacity/y reveal on .panel-inner and a plus-to-minus morphing bar reticle.',
      },
      {
        title: 'Magnetic Hover Glide & Sibling Dimming',
        detail: 'UiAccordion tracks ui-accordion-item-hover events from closed items and glides a shared .hover-glide plate behind them via GSAP, while dimming inactive siblings (data-dimmed="true") when an item is open.',
      },
      {
        title: 'Single vs. Multiple & Keyboard Navigation',
        detail: 'Listening for ui-accordion-item-request lets UiAccordion enforce single-open or multiple modes and handle ArrowUp, ArrowDown, Home, and End across non-disabled triggers.',
      },
    ],
  },

  // =========================================================================
  // FEEDBACK
  // =========================================================================
  {
    id: 'modal',
    num: '09',
    name: 'Dialog / Modal',
    tag: 'ui-modal',
    muiCategory: 'Feedback',
    badges: ['Top-Layer <dialog>', '1:1 Trigger Morph', 'Pull-to-Rewind'],
    summary:
      'Dialogs inform users about a task and can contain critical information or require decisions. Features 1:1 bounding-rect trigger morphing and multi-view height transitions.',
    demos: [
      {
        id: 'modal-morph',
        title: 'Dialog & side sheet morph',
        description:
          'Pass the trigger element to modal.show(trigger) to morph directly from its geometry and rewind back on Escape or pull-to-rewind.',
        render(stage, log) {
          const modal = document.createElement('ui-modal');
          modal.size = 'md';
          modal.setAttribute('view', 'confirm');
          modal.innerHTML = `
            <ui-modal-view name="confirm">
              <h3 style="font-size:19px;font-weight:550;margin:0 0 8px;">Save workspace changes?</h3>
              <p style="font-size:13px;color:var(--muted);margin:0 0 16px;">Changes will apply across Chalk and Graphite themes.</p>
              <div style="display:flex;gap:8px;justify-content:flex-end;">
                <ui-button size="sm" variant="secondary" data-modal-view="details">View Details</ui-button>
                <ui-button size="sm" variant="primary" data-modal-close="saved">Save</ui-button>
              </div>
            </ui-modal-view>
            <ui-modal-view name="details">
              <h3 style="font-size:19px;font-weight:550;margin:0 0 8px;">Multi-View Height Morph</h3>
              <p style="font-size:13px;color:var(--muted);margin:0 0 16px;">Modal shell animates height smoothly between views.</p>
              <div style="display:flex;gap:8px;justify-content:flex-end;">
                <ui-button size="sm" variant="ghost" data-modal-view="confirm">Back</ui-button>
                <ui-button size="sm" variant="primary" data-modal-close="done">Done</ui-button>
              </div>
            </ui-modal-view>
          `;
          modal.addEventListener('ui-modal-open', (e) => log('ui-modal-open', e.detail));
          modal.addEventListener('ui-modal-close', (e) => log('ui-modal-close', e.detail));

          const btnDialog = document.createElement('ui-button');
          btnDialog.variant = 'primary';
          btnDialog.textContent = 'Open Center Dialog';
          btnDialog.addEventListener('ui-click', () => {
            modal.placement = 'center';
            modal.show(btnDialog);
          });

          const btnSheet = document.createElement('ui-button');
          btnSheet.variant = 'secondary';
          btnSheet.textContent = 'Open Side Sheet';
          btnSheet.addEventListener('ui-click', () => {
            modal.placement = 'sheet';
            modal.show(btnSheet);
          });

          stage.append(btnDialog, btnSheet, modal);
        },
        snippets: {
          html: `<ui-button id="open-btn" variant="primary">Open Dialog</ui-button>\n<ui-modal id="my-modal" size="md" placement="center">\n  <h3>Save changes?</h3>\n  <ui-button data-modal-close="saved">Save</ui-button>\n</ui-modal>`,
          react: `<UiModal ref={modalRef} size="md" placement="center">...</UiModal>`,
          vue: `<UiModal ref="modal" size="md" placement="center">...</UiModal>`,
          angular: `<ui-modal size="md" placement="center">...</ui-modal>`,
        },
      },
    ],
    defaults: {
      size: 'md',
      placement: 'center',
      tone: '',
      persistent: false,
    },
    controls: [
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm · 390 px' },
          { value: 'md', label: 'md · 480 px' },
          { value: 'lg', label: 'lg · 660 px' },
        ],
      },
      {
        key: 'placement',
        label: 'Placement',
        type: 'select',
        options: [
          { value: 'center', label: 'center (Dialog)' },
          { value: 'sheet', label: 'sheet (Right Drawer)' },
        ],
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: [
          { value: '', label: 'Neutral' },
          { value: 'success', label: 'Success' },
          { value: 'warning', label: 'Warning' },
          { value: 'danger', label: 'Danger' },
        ],
      },
      { key: 'persistent', label: 'Persistent', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const openBtn = document.createElement('ui-button');
      openBtn.variant = 'primary';
      openBtn.textContent = state.placement === 'sheet' ? 'Morph into Sheet' : 'Morph into Modal';
      const modal = document.createElement('ui-modal');
      modal.size = state.size;
      modal.placement = state.placement;
      if (state.tone) modal.tone = state.tone;
      modal.persistent = state.persistent;
      modal.setAttribute('view', 'confirm');
      modal.innerHTML = `
        <ui-modal-view name="confirm">
          <h3 style="font-size:19px;font-weight:550;margin:0 0 8px;">Interactive Modal</h3>
          <p style="font-size:13px;color:var(--muted);margin:0 0 16px;">Drag the top grab bar or press Escape.</p>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <ui-button size="sm" variant="primary" data-modal-close="confirmed">Confirm</ui-button>
          </div>
        </ui-modal-view>
      `;
      openBtn.addEventListener('ui-click', () => modal.show(openBtn));
      modal.addEventListener('ui-modal-open', (e) => logEvent('ui-modal-open', e.detail));
      modal.addEventListener('ui-modal-close', (e) => logEvent('ui-modal-close', e.detail));
      modal.addEventListener('ui-modal-blocked', (e) => logEvent('ui-modal-blocked', e.detail));
      container.append(openBtn, modal);
    },
    snippets: {
      html: (s) =>
        `<ui-modal size="${s.size}" placement="${s.placement}"${s.tone ? ` tone="${s.tone}"` : ''}${s.persistent ? ' persistent' : ''}>...</ui-modal>`,
      react: (s) => `<UiModal ref={modalRef} size="${s.size}" placement="${s.placement}">...</UiModal>`,
      vue: (s) => `<UiModal ref="modal" size="${s.size}" placement="${s.placement}">...</UiModal>`,
      angular: (s) => `<ui-modal size="${s.size}" placement="${s.placement}">...</ui-modal>`,
    },
    api: [
      ['show(sourceEl) / close(reason)', 'methods', 'Opens with optional 1:1 trigger-rect morph & focus return'],
      ['placement / size / tone', 'attr / prop', "'center' | 'sheet' · 'sm' | 'md' | 'lg' · semantic tone"],
      ['persistent', 'boolean', 'Blocks Escape/backdrop/pull close with elastic rebound'],
      ['setView(name) / [data-modal-view]', 'method / attr', 'Switches <ui-modal-view> with height morph'],
      ['ui-modal-open / view / close / blocked', 'CustomEvent', 'Lifecycle and block telemetry'],
    ],
    howItWorks: [
      {
        title: 'Native Top-Layer <dialog> + 1:1 Trigger Morph',
        detail: 'Calls dialog.showModal() inside Shadow DOM and measures sourceEl.getBoundingClientRect() to morph the .morph-shell.raised-layer directly from the trigger button—hiding the trigger during open and restoring focus on close.',
      },
      {
        title: 'Multi-View Height Morphing',
        detail: 'Declarative <ui-modal-view name="..."> panels and [data-modal-view] / [data-modal-close] delegation let the modal measure the incoming view height and smoothly animate shell height and position.',
      },
      {
        title: 'Pull-to-Rewind & Persistent Guard',
        detail: 'Dragging the top .grab-bar pulls the modal down (or right in placement="sheet") with backdrop fade; releasing past 82px closes it, while persistent mode applies 0.22x rubber-band resistance and an elastic rebound.',
      },
    ],
  },

  {
    id: 'snackbar',
    num: '10',
    name: 'Snackbar',
    tag: 'ui-snackbar',
    muiCategory: 'Feedback',
    badges: ['Raised Contour', 'Decay Filament', 'Mechanical Replace'],
    summary:
      'Snackbars provide brief notifications about app processes at the bottom of the screen, rendered in a split-chassis raised dock with a 1.5px decay timer.',
    demos: [
      {
        id: 'snackbar-inline',
        title: 'Inline specimen & live dock trigger',
        description:
          'Hovering or focusing pauses the 1.5px decay filament; consecutive calls trigger a vertical slot-roll replacement.',
        render(stage, log) {
          const s = document.createElement('ui-snackbar');
          s.setAttribute('inline', '');
          s.setAttribute('open', '');
          s.setAttribute('duration', '0');
          s.variant = 'info';
          s.message = 'Workspace changes saved.';
          const btn = document.createElement('ui-button');
          btn.size = 'sm';
          btn.variant = 'secondary';
          btn.textContent = 'Show Live Snackbar';
          btn.addEventListener('ui-click', () => {
            Snackbar.show({ message: 'Workspace changes saved.', variant: 'success', duration: 3500 });
            log('Snackbar.show()', { variant: 'success' });
          });
          stage.append(s, btn);
        },
        snippets: {
          html: `<ui-snackbar variant="success" message="Workspace changes saved." open></ui-snackbar>`,
          react: `Snackbar.show({ message: 'Workspace changes saved.', variant: 'success' });`,
          vue: `this.$snackbar.show({ message: 'Workspace changes saved.', variant: 'success' });`,
          angular: `Snackbar.show({ message: 'Workspace changes saved.', variant: 'success' });`,
        },
      },
    ],
    defaults: {
      variant: 'info',
      size: 'md',
      position: 'bottom-center',
      message: 'Workspace tokens synchronized cleanly.',
    },
    controls: [
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { value: 'info', label: 'info' },
          { value: 'success', label: 'success' },
          { value: 'warning', label: 'warning' },
          { value: 'error', label: 'error' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm · 36 px' },
          { value: 'md', label: 'md · 44 px' },
          { value: 'lg', label: 'lg · 52 px' },
        ],
      },
      {
        key: 'position',
        label: 'Live Position',
        type: 'select',
        options: [
          { value: 'bottom-center', label: 'bottom-center' },
          { value: 'bottom-left', label: 'bottom-left' },
        ],
      },
      { key: 'message', label: 'Message', type: 'text' },
    ],
    render(container, state, logEvent) {
      const inlineSnack = document.createElement('ui-snackbar');
      inlineSnack.setAttribute('inline', '');
      inlineSnack.setAttribute('open', '');
      inlineSnack.setAttribute('duration', '0');
      inlineSnack.variant = state.variant;
      inlineSnack.size = state.size;
      inlineSnack.message = state.message;
      const triggerBtn = document.createElement('ui-button');
      triggerBtn.size = 'sm';
      triggerBtn.variant = 'primary';
      triggerBtn.textContent = 'Trigger Live Snackbar';
      triggerBtn.addEventListener('ui-click', () => {
        Snackbar.configure({ position: state.position, size: state.size });
        Snackbar.show({ message: state.message, variant: state.variant, size: state.size, duration: 4000 });
        logEvent('Snackbar.show()', { variant: state.variant, message: state.message });
      });
      container.append(inlineSnack, triggerBtn);
    },
    snippets: {
      html: (s) => `<ui-snackbar variant="${s.variant}" size="${s.size}" message="${s.message}" open></ui-snackbar>`,
      react: (s) => `Snackbar.show({ message: '${s.message}', variant: '${s.variant}' });`,
      vue: (s) => `this.$snackbar.show({ message: '${s.message}', variant: '${s.variant}' });`,
      angular: (s) => `Snackbar.show({ message: '${s.message}', variant: '${s.variant}' });`,
    },
    api: [
      ['Snackbar.show(opts)', 'facade', '{ message, variant, duration, size }'],
      ['variant', 'attr / prop', "'info' | 'success' | 'warning' | 'error'"],
      ['position', 'attr / prop', "'bottom-center' | 'bottom-left'"],
      ['inline', 'boolean', 'Static inline rendering for documentation/stages'],
      ['ui-snackbar-open / replace / dismiss', 'CustomEvent', 'detail: { message, variant, reason? }'],
    ],
    howItWorks: [
      {
        title: 'Split-Chassis Raised Dock',
        detail: 'Renders .dock-chassis.raised-layer with a left compartment (2px semantic status filament + truncated message) and a recessed right close compartment, plus a 1.5px GSAP scaleX decay timer along the bottom.',
      },
      {
        title: 'Mechanical Shutter Replace',
        detail: 'When Snackbar.show() is called while already open, GSAP rolls out the old message vertically, measures the new width, morphs the chassis width smoothly, and rolls the new text in.',
      },
      {
        title: 'Pause-on-Hover & Singleton Facade',
        detail: 'Pointer hover or keyboard focus pauses the decay tween; Escape dismisses non-inline docks. Calling Snackbar.show() auto-mounts and reuses a singleton <ui-snackbar> on document.body.',
      },
    ],
  },

  {
    id: 'toast',
    num: '11',
    name: 'Toast & Stack',
    tag: 'ui-toast',
    muiCategory: 'Feedback',
    badges: ['Raised Contour', 'Swipe Dismiss', 'Promise Morph'],
    summary:
      'Rich stacked notifications with 2px vertical slit entrance, magnetic 3D deck stacking, horizontal swipe dismissal, and async Toast.promise() morphing.',
    demos: [
      {
        id: 'toast-promise',
        title: 'Toast blade & async promise morph',
        description:
          'Toast.promise() mounts a pulsing pending blade that morphs cleanly into success or error in place.',
        render(stage, log) {
          const t = document.createElement('ui-toast');
          t.setAttribute('inline', '');
          t.setAttribute('duration', '0');
          t.variant = 'success';
          t.title = 'Invitation sent';
          t.description = 'Alex can now collaborate in Silica Studio.';

          const b = document.createElement('ui-button');
          b.size = 'sm';
          b.variant = 'primary';
          b.textContent = 'Run Toast.promise()';
          b.addEventListener('ui-click', () => {
            Toast.promise(
              () => new Promise((r) => setTimeout(r, 1000)),
              {
                pending: { title: 'Building package…', description: 'Bundling ESM & CJS targets' },
                resolved: { title: 'Build complete', description: '22 elements ready.' },
                error: { title: 'Build failed' },
              }
            );
            log('Toast.promise()', { state: 'pending -> success' });
          });
          stage.append(t, b);
        },
        snippets: {
          html: `<ui-toast variant="success" title="Invitation sent" description="Alex can now collaborate."></ui-toast>`,
          react: `Toast.promise(deployFn, {\n  pending: { title: 'Deploying…' },\n  resolved: { title: 'Deployment live' },\n  error: { title: 'Failed' },\n});`,
          vue: `this.$toast.show({ title: 'Invitation sent', variant: 'success' });`,
          angular: `Toast.show({ title: 'Invitation sent', variant: 'success' });`,
        },
      },
    ],
    defaults: {
      variant: 'success',
      size: 'md',
      title: 'Deployment verified',
      description: 'Dual ESM & CJS artifacts published to edge.',
      position: 'top-right',
    },
    controls: [
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { value: 'info', label: 'info' },
          { value: 'success', label: 'success' },
          { value: 'warning', label: 'warning' },
          { value: 'error', label: 'error' },
          { value: 'pending', label: 'pending' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm' },
          { value: 'md', label: 'md' },
          { value: 'lg', label: 'lg' },
        ],
      },
      {
        key: 'position',
        label: 'Stack Anchor',
        type: 'select',
        options: [
          { value: 'top-right', label: 'top-right' },
          { value: 'bottom-right', label: 'bottom-right' },
          { value: 'top-center', label: 'top-center' },
          { value: 'bottom-left', label: 'bottom-left' },
        ],
      },
      { key: 'title', label: 'Title', type: 'text' },
    ],
    render(container, state, logEvent) {
      const inlineToast = document.createElement('ui-toast');
      inlineToast.setAttribute('inline', '');
      inlineToast.setAttribute('duration', '0');
      inlineToast.variant = state.variant;
      inlineToast.size = state.size;
      inlineToast.title = state.title;
      inlineToast.description = state.description;
      const pushBtn = document.createElement('ui-button');
      pushBtn.size = 'sm';
      pushBtn.variant = 'primary';
      pushBtn.textContent = 'Push Live Toast';
      pushBtn.addEventListener('ui-click', () => {
        Toast.configure({ position: state.position, mode: 'deck' });
        Toast.show({ title: state.title, description: state.description, variant: state.variant, size: state.size });
        logEvent('Toast.show()', { variant: state.variant, title: state.title });
      });
      container.append(inlineToast, pushBtn);
    },
    snippets: {
      html: (s) => `<ui-toast variant="${s.variant}" size="${s.size}" title="${s.title}"></ui-toast>`,
      react: (s) => `Toast.show({ title: '${s.title}', variant: '${s.variant}' });`,
      vue: (s) => `this.$toast.show({ title: '${s.title}', variant: '${s.variant}' });`,
      angular: (s) => `Toast.show({ title: '${s.title}', variant: '${s.variant}' });`,
    },
    api: [
      ['Toast.show(opts) / promise()', 'facade', 'Zero-setup stacked notifications & async morphing'],
      ['variant', 'attr / prop', "'info' | 'success' | 'warning' | 'error' | 'pending'"],
      ['position / mode (stack)', 'attr / prop', "'top-right' | 'bottom-right' | 'top-center' | 'bottom-left' · 'deck' | 'expanded'"],
      ['morph(nextOpts)', 'method', 'In-place status & text transition'],
      ['ui-toast-open / morph / dismiss', 'CustomEvent', 'detail: { id, variant, title, reason? }'],
    ],
    howItWorks: [
      {
        title: 'Kinetic Aperture Slip & Swipe Dismissal',
        detail: 'Each <ui-toast> enters by unzipping horizontally via GSAP clipPath from a 2px vertical .edge-slit. Dragging horizontally past 84px dismisses the blade along the swipe direction.',
      },
      {
        title: 'Magnetic 3D Deck Stacking',
        detail: '<ui-toast-stack mode="deck"> layers up to 3 visible blades with progressive scale and Y offsets, fanning open smoothly into an expanded stack on pointerenter or focusin.',
      },
      {
        title: 'In-Place Toast.promise() Morphing',
        detail: 'Toast.promise() mounts a pulsing pending blade (duration: 0) and calls blade.morph() in place when the Promise resolves or rejects, updating ARIA live announcements automatically.',
      },
    ],
  },

  // =========================================================================
  // NAVIGATION
  // =========================================================================
  {
    id: 'tabs',
    num: '12',
    name: 'Tabs',
    tag: 'ui-tabs',
    muiCategory: 'Navigation',
    badges: ['Gliding Lens', 'Segmented Mode', 'Roving TabIndex'],
    summary:
      'Tabs organize and allow navigation between groups of related content, featuring a gliding accent-soft lens and 18px hairline indicator bar.',
    stretch: true,
    demos: [
      {
        id: 'tabs-basic',
        title: 'Basic tabs & segmented control',
        description:
          'Include <ui-tab-panel> content for full tabbed views, or omit panel content to render a compact segmented switch.',
        stretch: true,
        render(stage, log) {
          const tabs = document.createElement('ui-tabs');
          tabs.value = 'overview';
          tabs.innerHTML = `
            <ui-tab-panel value="overview" label="Overview">
              <p style="margin:0;font-size:13px;color:var(--muted);">Overview panel with directional GSAP slide-in.</p>
            </ui-tab-panel>
            <ui-tab-panel value="members" label="Members">
              <p style="margin:0;font-size:13px;color:var(--muted);">8 collaborators synced across Chalk & Graphite themes.</p>
            </ui-tab-panel>
            <ui-tab-panel value="disabled" label="Archived" disabled></ui-tab-panel>
          `;
          tabs.addEventListener('ui-tabs-change', (e) => log('ui-tabs-change', e.detail));
          stage.appendChild(tabs);
        },
        snippets: {
          html: `<ui-tabs value="overview">\n  <ui-tab-panel value="overview" label="Overview">Overview content</ui-tab-panel>\n  <ui-tab-panel value="members" label="Members">Members content</ui-tab-panel>\n</ui-tabs>`,
          react: `<UiTabs value="overview" onChange={(e) => console.log(e.detail)}>...</UiTabs>`,
          vue: `<UiTabs v-model="tab">...</UiTabs>`,
          angular: `<ui-tabs value="overview">...</ui-tabs>`,
        },
      },
    ],
    defaults: {
      orientation: 'horizontal',
      size: 'md',
      value: 'overview',
    },
    controls: [
      {
        key: 'orientation',
        label: 'Orientation',
        type: 'select',
        options: [
          { value: 'horizontal', label: 'horizontal' },
          { value: 'vertical', label: 'vertical' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm · 36 px' },
          { value: 'md', label: 'md · 44 px' },
          { value: 'lg', label: 'lg · 52 px' },
        ],
      },
    ],
    render(container, state, logEvent) {
      const tabs = document.createElement('ui-tabs');
      tabs.setAttribute('orientation', state.orientation);
      tabs.setAttribute('size', state.size);
      tabs.value = state.value;
      tabs.innerHTML = `
        <ui-tab-panel value="overview" label="Overview">
          <p style="margin:0;font-size:13px;color:var(--muted);">Matte workspace tabs with gliding accent-soft lens.</p>
        </ui-tab-panel>
        <ui-tab-panel value="tokens" label="Tokens">
          <p style="margin:0;font-size:13px;color:var(--muted);">Inherits --accent, --accent-soft, and --control-height-*.</p>
        </ui-tab-panel>
        <ui-tab-panel value="a11y" label="Accessibility">
          <p style="margin:0;font-size:13px;color:var(--muted);">Arrow keys, Home/End, and roving tabindex built-in.</p>
        </ui-tab-panel>
      `;
      tabs.addEventListener('ui-tabs-change', (e) => {
        state.value = e.detail.value;
        logEvent('ui-tabs-change', e.detail);
      });
      container.appendChild(tabs);
    },
    snippets: {
      html: (s) => `<ui-tabs value="${s.value}" orientation="${s.orientation}" size="${s.size}">...</ui-tabs>`,
      react: (s) => `<UiTabs value="${s.value}" orientation="${s.orientation}">...</UiTabs>`,
      vue: (s) => `<UiTabs v-model="tab" orientation="${s.orientation}">...</UiTabs>`,
      angular: (s) => `<ui-tabs value="${s.value}" orientation="${s.orientation}">...</ui-tabs>`,
    },
    api: [
      ['value', 'attr / prop', 'Active tab panel value'],
      ['orientation / size', 'attr / prop', "'horizontal' | 'vertical' · 'sm' | 'md' | 'lg'"],
      ['ui-tabs-change / change', 'CustomEvent', 'detail: { value, label, index }'],
      ['root / tablist / lens / panels', '::part', 'Tabs structural shadow parts'],
    ],
    howItWorks: [
      {
        title: 'Gliding Lens & Hairline Beam',
        detail: 'Measures the active tab button offsets (via ResizeObserver & fonts.ready) and animates .lens with a two-stage GSAP stretch-and-settle timeline plus an 18px .lens-beam indicator.',
      },
      {
        title: 'Standalone Segmented Mode',
        detail: 'When slotted <ui-tab-panel> elements have empty innerHTML, .panels-wrap hides automatically so <ui-tabs> doubles as a compact horizontal or vertical segmented control.',
      },
      {
        title: 'Shadow-Boundary ARIA & Keyboard Nav',
        detail: 'Generates aria-label on light-DOM panels (avoiding broken cross-shadow ID refs), applies roving tabIndex, and handles ArrowLeft/Right/Up/Down, Home, and End while skipping disabled tabs.',
      },
    ],
  },

  {
    id: 'stepper',
    num: '13',
    name: 'Stepper',
    tag: 'ui-stepper',
    muiCategory: 'Navigation',
    badges: ['Linear Guard', 'Split / Inline', '@container'],
    summary:
      'Steppers convey progress through numbered steps, with sliding 2px active indicators, asymmetric badges, linear mode enforcement, and responsive collapse.',
    stretch: true,
    demos: [
      {
        id: 'stepper-basic',
        title: 'Horizontal linear stepper',
        description:
          'Enable linear mode to prevent jumping ahead past uncompleted steps.',
        stretch: true,
        render(stage, log) {
          const st = document.createElement('ui-stepper');
          st.setAttribute('active', '0');
          st.innerHTML = `
            <ui-step step-id="s1" label="Details"></ui-step>
            <ui-step step-id="s2" label="Members"></ui-step>
            <ui-step step-id="s3" label="Review"></ui-step>
            <ui-step-panel step-id="s1"><p style="margin:0;font-size:13px;color:var(--muted);">Name your workspace.</p></ui-step-panel>
            <ui-step-panel step-id="s2"><p style="margin:0;font-size:13px;color:var(--muted);">Invite collaborators.</p></ui-step-panel>
            <ui-step-panel step-id="s3"><p style="margin:0;font-size:13px;color:var(--muted);">Confirm and deploy.</p></ui-step-panel>
          `;
          st.addEventListener('ui-step-change', (e) => log('ui-step-change', { index: e.detail.index }));
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;justify-content:space-between;width:100%;margin-top:8px;';
          const prev = document.createElement('ui-button');
          prev.size = 'sm';
          prev.textContent = 'Back';
          prev.addEventListener('ui-click', () => st.prev());
          const next = document.createElement('ui-button');
          next.size = 'sm';
          next.variant = 'primary';
          next.textContent = 'Continue';
          next.addEventListener('ui-click', () => st.next());
          row.append(prev, next);
          stage.append(st, row);
        },
        snippets: {
          html: `<ui-stepper active="0" linear>\n  <ui-step step-id="s1" label="Details"></ui-step>\n  <ui-step step-id="s2" label="Members"></ui-step>\n  <ui-step-panel step-id="s1">Step 1</ui-step-panel>\n</ui-stepper>`,
          react: `<UiStepper active={0} linear onUiStepChange={(e) => console.log(e.detail)}>...</UiStepper>`,
          vue: `<UiStepper :active="0" linear>...</UiStepper>`,
          angular: `<ui-stepper active="0" linear>...</ui-stepper>`,
        },
      },
    ],
    defaults: {
      orientation: 'horizontal',
      layout: 'split',
      size: 'md',
      linear: false,
    },
    controls: [
      {
        key: 'orientation',
        label: 'Orientation',
        type: 'select',
        options: [
          { value: 'horizontal', label: 'horizontal' },
          { value: 'vertical', label: 'vertical' },
        ],
      },
      {
        key: 'layout',
        label: 'Vertical Layout',
        type: 'select',
        options: [
          { value: 'split', label: 'split' },
          { value: 'inline', label: 'inline' },
        ],
      },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm' },
          { value: 'md', label: 'md' },
          { value: 'lg', label: 'lg' },
        ],
      },
      { key: 'linear', label: 'Linear Mode', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const stepper = document.createElement('ui-stepper');
      stepper.orientation = state.orientation;
      stepper.layout = state.layout;
      stepper.size = state.size;
      stepper.linear = state.linear;
      stepper.setAttribute('active', '0');
      stepper.innerHTML = `
        <ui-step step-id="build" label="Build" description="Compile bundle"></ui-step>
        <ui-step step-id="verify" label="Verify" description="Run Axe & tests"></ui-step>
        <ui-step step-id="publish" label="Publish" description="Ship package"></ui-step>
        <ui-step-panel step-id="build"><p style="margin:0;font-size:13px;color:var(--muted);">Step 1: Compile dual ESM & CJS library artifacts.</p></ui-step-panel>
        <ui-step-panel step-id="verify"><p style="margin:0;font-size:13px;color:var(--muted);">Step 2: Run automated Playwright and axe-core checks.</p></ui-step-panel>
        <ui-step-panel step-id="publish"><p style="margin:0;font-size:13px;color:var(--muted);">Step 3: Tag release and distribute tokens.</p></ui-step-panel>
      `;
      stepper.addEventListener('ui-step-change', (e) =>
        logEvent('ui-step-change', { index: e.detail.index, stepId: e.detail.stepId })
      );
      stepper.addEventListener('ui-step-blocked', (e) => logEvent('ui-step-blocked', e.detail));
      const nav = document.createElement('div');
      nav.style.cssText = 'display:flex;gap:8px;justify-content:space-between;width:100%;';
      const backBtn = document.createElement('ui-button');
      backBtn.size = 'sm';
      backBtn.textContent = 'Back';
      backBtn.addEventListener('ui-click', () => stepper.prev());
      const nextBtn = document.createElement('ui-button');
      nextBtn.size = 'sm';
      nextBtn.variant = 'primary';
      nextBtn.textContent = 'Continue';
      nextBtn.addEventListener('ui-click', () => stepper.next());
      nav.append(backBtn, nextBtn);
      container.append(stepper, nav);
    },
    snippets: {
      html: (s) => `<ui-stepper orientation="${s.orientation}" layout="${s.layout}" size="${s.size}"${s.linear ? ' linear' : ''}>...</ui-stepper>`,
      react: (s) => `<UiStepper orientation="${s.orientation}" size="${s.size}">...</UiStepper>`,
      vue: (s) => `<UiStepper orientation="${s.orientation}" size="${s.size}">...</UiStepper>`,
      angular: (s) => `<ui-stepper orientation="${s.orientation}" size="${s.size}">...</ui-stepper>`,
    },
    api: [
      ['active / orientation / layout / linear', 'attr / prop', 'Active index, axis, vertical split/inline, and guard mode'],
      ['next() / prev() / goTo(i) / reset()', 'methods', 'Workflow progression and state reset'],
      ['setStepState(index, state)', 'method', "'completed' | 'error' | 'disabled' | 'active'"],
      ['ui-step-change / blocked / ui-complete', 'CustomEvent', 'Progression & linear-block events'],
    ],
    howItWorks: [
      {
        title: 'Slot-Projected Step & Panel Pairing',
        detail: 'Reads child <ui-step> and <ui-step-panel> elements via MutationObserver, pairing panels by step-id or index and projecting the active panel into either .stage (split) or inline accordion slot.',
      },
      {
        title: 'Linear Guard & Elastic Error Shake',
        detail: 'When linear is set, jumping ahead past uncompleted or error steps shakes the target plate with GSAP elastic.out, announces a screen-reader status message, and dispatches ui-step-blocked.',
      },
      {
        title: 'Responsive Container Collapse',
        detail: 'Tracks container width (@container max-width: 520px / 680px) and ResizeObserver to realign the 2px sliding .lens bar seamlessly between horizontal and vertical orientations.',
      },
    ],
  },

  // =========================================================================
  // DATA DISPLAY
  // =========================================================================
  {
    id: 'carousel',
    num: '14',
    name: 'Carousel',
    tag: 'ui-carousel',
    muiCategory: 'Data Display',
    badges: ['Drag / Scrub', 'Autoplay', 'RTL-Aware'],
    summary:
      'A matte slide deck with pointer swipe, direct scrub-bar navigation, optional autoplay progress bar, and RTL-aware keyboard controls.',
    stretch: true,
    demos: [
      {
        id: 'carousel-basic',
        title: 'Looping slide carousel',
        description:
          'Drag slides horizontally, click dots in the footer scrub rail, or use ArrowLeft / ArrowRight.',
        stretch: true,
        render(stage, log) {
          const car = document.createElement('ui-carousel');
          car.size = 'sm';
          car.loop = true;
          car.innerHTML = `
            <ui-carousel-slide style="padding:20px;">
              <span style="font:10px ui-monospace,monospace;color:var(--accent);display:block;margin-bottom:8px;">01 / SURFACE</span>
              <h4 style="font-size:16px;font-weight:600;margin-bottom:4px;">Matte resting plane</h4>
              <p style="font-size:12px;color:var(--muted);">Zero visual noise on rest containers.</p>
            </ui-carousel-slide>
            <ui-carousel-slide style="padding:20px;">
              <span style="font:10px ui-monospace,monospace;color:var(--accent);display:block;margin-bottom:8px;">02 / ELEVATION</span>
              <h4 style="font-size:16px;font-weight:600;margin-bottom:4px;">Light at the edge</h4>
              <p style="font-size:12px;color:var(--muted);">Raised layers reveal a crisp 1px contour.</p>
            </ui-carousel-slide>
          `;
          car.addEventListener('ui-carousel-change', (e) => log('ui-carousel-change', e.detail));
          stage.appendChild(car);
        },
        snippets: {
          html: `<ui-carousel size="md" loop>\n  <ui-carousel-slide>Slide 1</ui-carousel-slide>\n  <ui-carousel-slide>Slide 2</ui-carousel-slide>\n</ui-carousel>`,
          react: `<UiCarousel size="md" loop onUiCarouselChange={(e) => console.log(e.detail)}>...</UiCarousel>`,
          vue: `<UiCarousel v-model="idx" size="md" loop>...</UiCarousel>`,
          angular: `<ui-carousel size="md" loop>...</ui-carousel>`,
        },
      },
    ],
    defaults: {
      size: 'md',
      loop: true,
      autoplay: false,
      interval: 3500,
    },
    controls: [
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: [
          { value: 'sm', label: 'sm · 170 px' },
          { value: 'md', label: 'md · 190 px' },
          { value: 'lg', label: 'lg · 240 px' },
        ],
      },
      { key: 'loop', label: 'Loop', type: 'toggle' },
      { key: 'autoplay', label: 'Autoplay', type: 'toggle' },
    ],
    render(container, state, logEvent) {
      const car = document.createElement('ui-carousel');
      car.size = state.size;
      car.loop = state.loop;
      car.autoplay = state.autoplay;
      car.interval = state.interval;
      car.innerHTML = `
        <ui-carousel-slide style="padding:24px;">
          <span style="font:10px ui-monospace,monospace;color:var(--accent);display:block;margin-bottom:12px;">01 / SURFACE</span>
          <h4 style="font-size:18px;font-weight:550;margin:0 0 6px;">Matte resting plane.</h4>
          <p style="font-size:12px;color:var(--muted);margin:0;">Quiet typography and clean 1px hairlines keep focus on content.</p>
        </ui-carousel-slide>
        <ui-carousel-slide style="padding:24px;">
          <span style="font:10px ui-monospace,monospace;color:var(--accent);display:block;margin-bottom:12px;">02 / GEOMETRY</span>
          <h4 style="font-size:18px;font-weight:550;margin:0 0 6px;">Asymmetric silhouette.</h4>
          <p style="font-size:12px;color:var(--muted);margin:0;">Shared 18px/6px diagonal corners tie cards and carousels together.</p>
        </ui-carousel-slide>
        <ui-carousel-slide style="padding:24px;">
          <span style="font:10px ui-monospace,monospace;color:var(--accent);display:block;margin-bottom:12px;">03 / ELEVATION</span>
          <h4 style="font-size:18px;font-weight:550;margin:0 0 6px;">Light only when lifted.</h4>
          <p style="font-size:12px;color:var(--muted);margin:0;">Temporary layers carry the dual-arc contour edge.</p>
        </ui-carousel-slide>
      `;
      car.addEventListener('ui-carousel-change', (e) => logEvent('ui-carousel-change', e.detail));
      container.appendChild(car);
    },
    snippets: {
      html: (s) => `<ui-carousel size="${s.size}"${s.loop ? ' loop' : ''}${s.autoplay ? ' autoplay' : ''}>...</ui-carousel>`,
      react: (s) => `<UiCarousel size="${s.size}"${s.loop ? ' loop' : ''}>...</UiCarousel>`,
      vue: (s) => `<UiCarousel v-model="idx" size="${s.size}">...</UiCarousel>`,
      angular: (s) => `<ui-carousel size="${s.size}">...</ui-carousel>`,
    },
    api: [
      ['index', 'attr / prop', 'Zero-based active slide index'],
      ['loop / autoplay / interval', 'attr / prop', 'Circular wrapping & auto-advance timer'],
      ['goTo(i) / next() / prev()', 'methods', 'Programmatic slide navigation'],
      ['ui-carousel-change', 'CustomEvent', 'detail: { index, previousIndex, total }'],
      ['root / stage / slide / prev / next / scrubber', '::part', 'Carousel parts'],
    ],
    howItWorks: [
      {
        title: 'Slot-Projected Slide Deck',
        detail: 'Each light-DOM <ui-carousel-slide> is assigned a numbered slot="slide-i" inside .slide-card containers, with aria-hidden and pointer-events synced to the active index.',
      },
      {
        title: 'Pointer Drag & Direct Scrub Rail',
        detail: 'Dragging the stage past 58px calls next() or prev(); dragging across the footer .scrub-rail maps pointer X ratio directly to slide indices while animating the active dot width (10px -> 20px).',
      },
      {
        title: 'Autoplay Pause & RTL Keyboard Nav',
        detail: 'GSAP drives the top 2px .scrub-progress filament for autoplay and pauses automatically on pointerenter or focusin; ArrowLeft/Right flip behavior automatically in dir="rtl".',
      },
    ],
  },
];

export const TOKEN_SWATCHES = [
  { name: 'Canvas', varName: '--canvas', role: 'App & page background plane' },
  { name: 'Surface', varName: '--surface', role: 'Matte rest controls & cards' },
  { name: 'Raised', varName: '--raised', role: 'Temporary floating layers' },
  { name: 'Paper', varName: '--paper', role: 'Editorial tint surface' },
  { name: 'Border Line', varName: '--line', role: '1px structural hairline' },
  { name: 'Edge Solid', varName: '--edge-solid', role: 'Solid-edge fallback border' },
  { name: 'Text Primary', varName: '--text', role: 'High-contrast body ink' },
  { name: 'Text Muted', varName: '--muted', role: 'Secondary labels & metadata' },
  { name: 'Accent', varName: '--accent', role: 'Primary Iris interactive fill' },
  { name: 'Accent Soft', varName: '--accent-soft', role: 'Hover & active soft tint' },
  { name: 'Focus Ring', varName: '--focus', role: '2px keyboard focus outline' },
  { name: 'Success', varName: '--color-status-success', role: 'Valid & completed state' },
  { name: 'Warning', varName: '--color-status-warning', role: 'Caution & pending state' },
  { name: 'Danger', varName: '--color-status-danger', role: 'Error & destructive state' },
  { name: 'Contour A', varName: '--contour-a', role: 'Primary raised arc light' },
  { name: 'Contour B', varName: '--contour-b', role: 'Secondary raised arc light' },
];
