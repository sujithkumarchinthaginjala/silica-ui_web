import { useState } from 'react';
import {
  UiButton,
  UiCheckbox,
  UiDropdown,
  UiInput,
  UiRadio,
  UiRadioGroup,
  UiToggle,
} from 'silica-ui/react';
import { ArrowRightIcon, PlusIcon } from '../../components/Icons';
import type { ComponentDocSpec } from '../componentTypes';

function ButtonBasicDemo() {
  const [clicks, setClicks] = useState(0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <UiButton variant="primary" onUiClick={() => setClicks((c) => c + 1)}>
          <PlusIcon /> Create workspace
        </UiButton>
        <UiButton variant="secondary" onUiClick={() => setClicks((c) => c + 1)}>
          Save draft
        </UiButton>
      </div>
      <span className="demo-caption">Activated {clicks} time{clicks === 1 ? '' : 's'}</span>
    </div>
  );
}

function InputBasicDemo() {
  const [slug, setSlug] = useState('silica-studio');
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, width: '100%' }}>
      <UiInput
        label="Workspace Slug"
        placeholder="e.g. silica-studio"
        value={slug}
        pattern="^[a-z0-9-]+$"
        required
        clearable
        helper="Lowercase letters, numbers, and hyphens."
        onUiInput={(e) => setSlug(e.detail.value)}
      />
      <UiInput
        type="password"
        label="Vault Password"
        placeholder="Create a strong password"
        required
        minlength={8}
        requireUpper
        requireNumber
        requireSymbol
        showStrength
        helper="Real-time policy rules and strength meter."
      />
    </div>
  );
}

function CheckboxStatesDemo() {
  const [items, setItems] = useState([true, false]);
  const allChecked = items.every(Boolean);
  const someChecked = items.some(Boolean) && !allChecked;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <UiCheckbox
        checked={allChecked}
        indeterminate={someChecked}
        badge="Parent"
        onUiCheckboxChange={(e) => {
          const next = e.detail.checked;
          setItems([next, next]);
        }}
      >
        All deployment regions
      </UiCheckbox>
      <div style={{ paddingInlineStart: 24, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <UiCheckbox
          checked={items[0]}
          onUiCheckboxChange={(e) => setItems([e.detail.checked, items[1]])}
        >
          eu-west-1
        </UiCheckbox>
        <UiCheckbox
          checked={items[1]}
          onUiCheckboxChange={(e) => setItems([items[0], e.detail.checked])}
        >
          us-east-1
        </UiCheckbox>
      </div>
      <UiCheckbox disabled checked>
        Managed security policy (locked)
      </UiCheckbox>
      <UiCheckbox error="Accepting the service agreement is required.">
        Accept SLA terms
      </UiCheckbox>
    </div>
  );
}

export const ACTIONS_AND_FORMS_SPECS: ComponentDocSpec[] = [
  // =========================================================================
  // 1. BUTTON
  // =========================================================================
  {
    id: 'button',
    name: 'Button',
    tag: 'ui-button',
    reactExports: ['UiButton'],
    subpathImport: 'silica-ui/button',
    category: 'Actions',
    badges: ['Matte Control', '36 / 44 / 52 px', '44 px Touch Target'],
    summary:
      'Buttons trigger actions or form submissions with a matte rest surface, crisp 1px borders, asymmetric corners, and a 44px minimum ergonomic hitbox across all sizes.',
    usageNotes: [
      'Wrap text or inline icons directly as children of <UiButton>. No wrapper span is required.',
      'Use variant="primary" (or its alias "accent") for the single primary action in a section; use "secondary" (default), "ghost", or "danger" for supporting or destructive actions.',
      'Setting loading disables pointer interaction, sets aria-busy="true" on the inner <button>, and reveals an inline spinner without resizing the rest height.',
    ],
    basicDemo: {
      id: 'button-basic',
      title: 'Basic button',
      description: 'Primary and secondary buttons responding to ui-click events.',
      caption: '<ui-button> basic activation',
      snippets: {
        react: `import { useState } from 'react';
import { UiButton } from 'silica-ui/react';

export function BasicButton() {
  const [clicks, setClicks] = useState(0);
  return (
    <UiButton variant="primary" onUiClick={() => setClicks((c) => c + 1)}>
      Create workspace ({clicks})
    </UiButton>
  );
}`,
        html: `<ui-button variant="primary">Create workspace</ui-button>
<ui-button variant="secondary">Save draft</ui-button>`,
        vue: `<UiButton variant="primary" @ui-click="handleClick">Create workspace</UiButton>`,
        angular: `<ui-button variant="primary" (ui-click)="handleClick()">Create workspace</ui-button>`,
      },
      render: () => <ButtonBasicDemo />,
    },
    variantsDemo: {
      id: 'button-variants',
      title: 'Variants',
      description:
        'Four semantic variants: primary (accent fill), secondary (matte surface), ghost (transparent), and danger (status-danger soft surface).',
      caption: 'variant="primary | secondary | ghost | danger"',
      snippets: {
        react: `<UiButton variant="primary">Primary</UiButton>
<UiButton variant="secondary">Secondary</UiButton>
<UiButton variant="ghost">Ghost</UiButton>
<UiButton variant="danger">Archive</UiButton>`,
        html: `<ui-button variant="primary">Primary</ui-button>
<ui-button variant="secondary">Secondary</ui-button>
<ui-button variant="ghost">Ghost</ui-button>
<ui-button variant="danger">Archive</ui-button>`,
      },
      render: () => (
        <>
          <UiButton variant="primary">
            <PlusIcon /> Primary
          </UiButton>
          <UiButton variant="secondary">Secondary</UiButton>
          <UiButton variant="ghost">
            Ghost <ArrowRightIcon />
          </UiButton>
          <UiButton variant="danger">Archive</UiButton>
        </>
      ),
    },
    sizesDemo: {
      id: 'button-sizes',
      title: 'Sizes (36 / 44 / 52 px)',
      description:
        'Buttons follow the shared controlSizes scale: sm (36px height, 10px 4px radius), md (44px, 12px 5px), and lg (52px, 15px 6px). Even sm maintains a 44px centered hit target via ::after.',
      caption: 'size="sm | md | lg"',
      snippets: {
        react: `<UiButton size="sm">Small (36px)</UiButton>
<UiButton size="md">Medium (44px)</UiButton>
<UiButton size="lg">Large (52px)</UiButton>`,
        html: `<ui-button size="sm">Small (36px)</ui-button>
<ui-button size="md">Medium (44px)</ui-button>
<ui-button size="lg">Large (52px)</ui-button>`,
      },
      render: () => (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <UiButton size="sm" variant="secondary">Small · 36px</UiButton>
          <UiButton size="md" variant="secondary">Medium · 44px</UiButton>
          <UiButton size="lg" variant="secondary">Large · 52px</UiButton>
        </div>
      ),
    },
    statesDemo: {
      id: 'button-states',
      title: 'States',
      description: 'Supports rest, loading (aria-busy="true" + spinner), and disabled states.',
      caption: 'loading & disabled states',
      snippets: {
        react: `<UiButton variant="primary">Ready</UiButton>
<UiButton variant="primary" loading>Saving…</UiButton>
<UiButton variant="secondary" disabled>Disabled</UiButton>`,
        html: `<ui-button variant="primary">Ready</ui-button>
<ui-button variant="primary" loading>Saving…</ui-button>
<ui-button variant="secondary" disabled>Disabled</ui-button>`,
      },
      render: () => (
        <>
          <UiButton variant="primary">Ready</UiButton>
          <UiButton variant="primary" loading>Saving…</UiButton>
          <UiButton variant="secondary" disabled>Disabled</UiButton>
          <UiButton variant="danger" disabled>Disabled danger</UiButton>
        </>
      ),
    },
    playground: {
      stretch: false,
      defaults: {
        variant: 'primary',
        size: 'md',
        label: 'Deploy workspace',
        withIcon: true,
        loading: false,
        disabled: false,
      },
      controls: [
        {
          key: 'variant',
          label: 'Variant',
          type: 'select',
          options: [
            { value: 'primary', label: 'primary' },
            { value: 'secondary', label: 'secondary' },
            { value: 'ghost', label: 'ghost' },
            { value: 'danger', label: 'danger' },
            { value: 'accent', label: 'accent (alias)' },
          ],
        },
        {
          key: 'size',
          label: 'Size',
          type: 'select',
          options: [
            { value: 'sm', label: 'sm · 36px' },
            { value: 'md', label: 'md · 44px' },
            { value: 'lg', label: 'lg · 52px' },
          ],
        },
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'withIcon', label: 'Include leading icon', type: 'toggle' },
        { key: 'loading', label: 'Loading', type: 'toggle' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
      ],
      render: (v, log) => (
        <UiButton
          variant={v.variant as 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent'}
          size={v.size as 'sm' | 'md' | 'lg'}
          loading={Boolean(v.loading)}
          disabled={Boolean(v.disabled)}
          onUiClick={(e) => log('ui-click', e.detail)}
        >
          {Boolean(v.withIcon) && <PlusIcon />}
          <span>{String(v.label || 'Action')}</span>
        </UiButton>
      ),
      snippets: {
        react: (v) =>
          `<UiButton\n  variant="${v.variant}"\n  size="${v.size}"${v.loading ? '\n  loading' : ''}${v.disabled ? '\n  disabled' : ''}\n  onUiClick={(e) => console.log(e.detail)}\n>\n  ${v.label}\n</UiButton>`,
        html: (v) =>
          `<ui-button variant="${v.variant}" size="${v.size}"${v.loading ? ' loading' : ''}${v.disabled ? ' disabled' : ''}>${v.label}</ui-button>`,
        vue: (v) =>
          `<UiButton variant="${v.variant}" size="${v.size}"${v.loading ? ' loading' : ''}${v.disabled ? ' disabled' : ''}>${v.label}</UiButton>`,
        angular: (v) =>
          `<ui-button variant="${v.variant}" size="${v.size}"${v.loading ? ' loading' : ''}${v.disabled ? ' disabled' : ''}>${v.label}</ui-button>`,
      },
    },
    propsApi: [
      {
        name: 'variant',
        type: "'secondary' | 'primary' | 'accent' | 'ghost' | 'danger'",
        defaultValue: "'secondary'",
        description: 'Visual emphasis and surface role of the button.',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        defaultValue: "'md'",
        description: 'Shared height/radius/typography tier (36px, 44px, 52px).',
      },
      {
        name: 'type',
        type: "'button' | 'submit' | 'reset'",
        defaultValue: "'button'",
        description: 'Native button type forwarded to the internal <button>.',
      },
      {
        name: 'loading',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Shows the inline spinner, sets aria-busy="true", and disables activation.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Disables interaction and renders matte canvas disabled styling.',
      },
      {
        name: 'aria-label',
        type: 'string',
        defaultValue: '—',
        description: 'Accessible label forwarded to the inner <button> for icon-only buttons.',
      },
    ],
    eventsApi: [
      {
        name: 'ui-click (onUiClick)',
        payload: '{ variant: string, size: string }',
        description: 'Bubbling, composed CustomEvent emitted when an enabled, non-loading button is clicked.',
      },
    ],
    partsAndTokensApi: [
      { name: 'default slot', kind: 'slot', description: 'Button label and inline SVG icons.' },
      { name: 'button', kind: 'csspart', description: 'Inner native <button> element.' },
      { name: '--ui-primary', kind: 'cssprop', description: 'Accent color for primary/accent and ghost buttons.' },
      { name: '--ui-control-height-sm / md / lg', kind: 'cssprop', description: 'Overrides button height per size tier.' },
      { name: '--ui-control-radius-sm / md / lg', kind: 'cssprop', description: 'Overrides asymmetric diagonal corner radii.' },
    ],
    a11yGuidelines: [
      'Shadow DOM uses delegatesFocus: true around a native <button type="..."> element, preserving Space/Enter activation and screen-reader announcements.',
      'An invisible centered ::after pseudo-element guarantees a minimum 44 × 44 px touch target even when size="sm" (36px).',
      'Always provide aria-label when rendering icon-only buttons.',
      'Respects prefers-reduced-motion: reduce by disabling CSS transitions, active press translation, spinner rotation, and GSAP keydown bounce.',
    ],
    customizationDemo: {
      id: 'button-custom',
      title: 'Customization via CSS variables & ::part()',
      description: 'Customize accent color or target ::part(button) without modifying library internals.',
      caption: '--ui-primary & ::part(button)',
      snippets: {
        react: `<div style={{ '--ui-primary': 'var(--color-status-success)' } as React.CSSProperties}>
  <UiButton variant="primary">Emerald Action</UiButton>
</div>`,
        html: `<ui-button variant="primary" style="--ui-primary: var(--color-status-success);">Emerald Action</ui-button>`,
      },
      render: () => (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', '--ui-primary': 'var(--color-status-success)' } as React.CSSProperties}>
          <UiButton variant="primary">Emerald Action</UiButton>
          <UiButton variant="ghost">Custom Ghost</UiButton>
        </div>
      ),
    },
    bestPractices: {
      dos: [
        'Keep one variant="primary" button per dialog footer or form action bar.',
        'Pair icon-only buttons with an explicit aria-label.',
        'Use loading during async submissions to prevent duplicate clicks while preserving layout height.',
      ],
      donts: [
        'Do not add heavy ambient drop shadows or gradients to resting buttons.',
        'Do not place multiple variant="danger" buttons side-by-side without clear confirmation.',
      ],
    },
  },

  // =========================================================================
  // 2. INPUT
  // =========================================================================
  {
    id: 'input',
    name: 'Input',
    tag: 'ui-input',
    reactExports: ['UiInput'],
    subpathImport: 'silica-ui/input',
    category: 'Form Controls',
    badges: ['Form-Associated', '10 Input Types', 'Raised Popovers'],
    summary:
      'Form-associated input supporting 10 input types, trailing vertical state bars, live domain & password policy validation, and raised-contour popovers for dial codes, calendar dates, and time selection.',
    usageNotes: [
      'UiInput participates directly in native <form> submission and reset via ElementInternals (formAssociated = true).',
      'Set type to text, email, password, search, number, tel, url, date, time, or textarea. When type="tel" and dialCode is supplied, a searchable country code popover opens.',
      'Use validate(), setError(msg), clearError(), setErrorMessages(map), and reset() via a React ref for imperative validation workflows.',
    ],
    basicDemo: {
      id: 'input-basic',
      title: 'Basic input & validation',
      description: 'Persistent label, clear button, pattern validation, and password strength meter.',
      caption: '<ui-input> text & password',
      stretch: true,
      snippets: {
        react: `<UiInput
  label="Workspace Slug"
  value={slug}
  pattern="^[a-z0-9-]+$"
  required
  clearable
  helper="Lowercase letters, numbers, and hyphens."
  onUiInput={(e) => setSlug(e.detail.value)}
/>
<UiInput
  type="password"
  label="Vault Password"
  required
  minlength={8}
  requireUpper
  requireNumber
  requireSymbol
  showStrength
/>`,
        html: `<ui-input label="Workspace Slug" pattern="^[a-z0-9-]+$" required clearable helper="Lowercase slug."></ui-input>
<ui-input type="password" label="Vault Password" required minlength="8" require-upper require-number require-symbol show-strength></ui-input>`,
      },
      render: () => <InputBasicDemo />,
    },
    variantsDemo: {
      id: 'input-types',
      title: 'Input types & raised popovers',
      description:
        'Supports tel (with searchable dial-code picker), date (calendar popover), time (hour/min/period picker), search, email, number, url, and textarea.',
      caption: 'type="tel | date | time | search | textarea"',
      stretch: true,
      allowBackdropSwitch: true,
      snippets: {
        react: `<UiInput type="tel" dialCode="+91" label="Mobile" placeholder="98765 43210" />
<UiInput type="date" label="Release Date" value="2026-12-16" />
<UiInput type="time" label="Maintenance Window" value="14:30" />
<UiInput type="textarea" label="Release Notes" rows={3} showCount maxlength={200} />`,
        html: `<ui-input type="tel" dial-code="+91" label="Mobile" placeholder="98765 43210"></ui-input>
<ui-input type="date" label="Release Date" value="2026-12-16"></ui-input>
<ui-input type="time" label="Maintenance Window" value="14:30"></ui-input>
<ui-input type="textarea" label="Release Notes" rows="3" show-count maxlength="200"></ui-input>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, width: '100%' }}>
          <UiInput type="tel" dialCode="+91" label="Mobile" placeholder="98765 43210" />
          <UiInput type="date" label="Release Date" value="2026-12-16" />
          <UiInput type="time" label="Maintenance Window" value="14:30" />
          <UiInput type="textarea" label="Release Notes" placeholder="Describe changes…" rows={3} showCount maxlength={200} />
        </div>
      ),
    },
    sizesDemo: {
      id: 'input-sizes',
      title: 'Sizes (36 / 44 / 52 px)',
      description: 'Matches UiButton and UiDropdown height tiers so inline form rows align on a single baseline.',
      caption: 'size="sm | md | lg"',
      stretch: true,
      snippets: {
        react: `<UiInput size="sm" label="Small (36px)" placeholder="Compact field" />
<UiInput size="md" label="Medium (44px)" placeholder="Default field" />
<UiInput size="lg" label="Large (52px)" placeholder="Spacious field" />`,
        html: `<ui-input size="sm" label="Small (36px)"></ui-input>
<ui-input size="md" label="Medium (44px)"></ui-input>
<ui-input size="lg" label="Large (52px)"></ui-input>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12, width: '100%' }}>
          <UiInput size="sm" label="Small · 36px" placeholder="Compact" />
          <UiInput size="md" label="Medium · 44px" placeholder="Default" />
          <UiInput size="lg" label="Large · 52px" placeholder="Large" />
        </div>
      ),
    },
    statesDemo: {
      id: 'input-states',
      title: 'States',
      description: 'Error, disabled, readonly, and helper states reflect on the trailing vertical state bar.',
      caption: 'error, disabled, readonly',
      stretch: true,
      snippets: {
        react: `<UiInput label="Contact Email" value="team@" error="Enter a complete email address." />
<UiInput label="Managed Domain" value="silica.studio" disabled helper="Locked by administrator." />
<UiInput label="API Fingerprint" value="sha256:9f82b1c" readonly helper="Read-only value." />`,
        html: `<ui-input label="Contact Email" value="team@" error="Enter a complete email address."></ui-input>
<ui-input label="Managed Domain" value="silica.studio" disabled></ui-input>
<ui-input label="API Fingerprint" value="sha256:9f82b1c" readonly></ui-input>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, width: '100%' }}>
          <UiInput label="Contact Email" value="team@" error="Enter a complete email address." />
          <UiInput label="Managed Domain" value="silica.studio" disabled helper="Locked by administrator." />
          <UiInput label="API Fingerprint" value="sha256:9f82b1c" readonly helper="Read-only token." />
        </div>
      ),
    },
    playground: {
      stretch: true,
      defaults: {
        type: 'text',
        size: 'md',
        label: 'Project Identifier',
        placeholder: 'Enter project name…',
        helper: 'Used in workspace routing.',
        error: '',
        required: true,
        clearable: true,
        showCount: false,
        disabled: false,
        readonly: false,
      },
      controls: [
        {
          key: 'type',
          label: 'Type',
          type: 'select',
          options: [
            { value: 'text', label: 'text' },
            { value: 'email', label: 'email' },
            { value: 'password', label: 'password' },
            { value: 'search', label: 'search' },
            { value: 'number', label: 'number' },
            { value: 'tel', label: 'tel' },
            { value: 'url', label: 'url' },
            { value: 'date', label: 'date' },
            { value: 'time', label: 'time' },
            { value: 'textarea', label: 'textarea' },
          ],
        },
        {
          key: 'size',
          label: 'Size',
          type: 'select',
          options: [
            { value: 'sm', label: 'sm · 36px' },
            { value: 'md', label: 'md · 44px' },
            { value: 'lg', label: 'lg · 52px' },
          ],
        },
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'placeholder', label: 'Placeholder', type: 'text' },
        { key: 'helper', label: 'Helper text', type: 'text' },
        { key: 'error', label: 'Error override', type: 'text' },
        { key: 'required', label: 'Required', type: 'toggle' },
        { key: 'clearable', label: 'Clearable', type: 'toggle' },
        { key: 'showCount', label: 'Show character count', type: 'toggle' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
        { key: 'readonly', label: 'Readonly', type: 'toggle' },
      ],
      render: (v, log) => (
        <div style={{ width: '100%', maxWidth: 440, marginInline: 'auto' }}>
          <UiInput
            type={v.type as 'text'}
            size={v.size as 'sm' | 'md' | 'lg'}
            label={String(v.label)}
            placeholder={String(v.placeholder)}
            helper={String(v.helper)}
            error={v.error ? String(v.error) : undefined}
            dialCode={v.type === 'tel' ? '+91' : undefined}
            showStrength={v.type === 'password'}
            requireUpper={v.type === 'password'}
            requireNumber={v.type === 'password'}
            required={Boolean(v.required)}
            clearable={Boolean(v.clearable)}
            showCount={Boolean(v.showCount)}
            disabled={Boolean(v.disabled)}
            readonly={Boolean(v.readonly)}
            onUiInput={(e) => log('ui-input', e.detail)}
            onUiInputChange={(e) => log('ui-input-change', e.detail)}
          />
        </div>
      ),
      snippets: {
        react: (v) =>
          `<UiInput\n  type="${v.type}"\n  size="${v.size}"\n  label="${v.label}"\n  placeholder="${v.placeholder}"${v.helper ? `\n  helper="${v.helper}"` : ''}${v.error ? `\n  error="${v.error}"` : ''}${v.type === 'tel' ? '\n  dialCode="+91"' : ''}${v.type === 'password' ? '\n  showStrength\n  requireUpper\n  requireNumber' : ''}${v.required ? '\n  required' : ''}${v.clearable ? '\n  clearable' : ''}${v.showCount ? '\n  showCount' : ''}${v.disabled ? '\n  disabled' : ''}${v.readonly ? '\n  readonly' : ''}\n  onUiInput={(e) => console.log(e.detail.value)}\n/>`,
        html: (v) =>
          `<ui-input type="${v.type}" size="${v.size}" label="${v.label}" placeholder="${v.placeholder}"${v.helper ? ` helper="${v.helper}"` : ''}${v.error ? ` error="${v.error}"` : ''}${v.required ? ' required' : ''}${v.clearable ? ' clearable' : ''}${v.showCount ? ' show-count' : ''}${v.disabled ? ' disabled' : ''}${v.readonly ? ' readonly' : ''}></ui-input>`,
        vue: (v) =>
          `<UiInput v-model="value" type="${v.type}" size="${v.size}" label="${v.label}"${v.clearable ? ' clearable' : ''}${v.required ? ' required' : ''} />`,
        angular: (v) =>
          `<ui-input formControlName="field" type="${v.type}" size="${v.size}" label="${v.label}"${v.clearable ? ' clearable' : ''}></ui-input>`,
      },
    },
    propsApi: [
      { name: 'type', type: "'text' | 'email' | 'password' | 'search' | 'number' | 'tel' | 'url' | 'date' | 'time' | 'textarea'", defaultValue: "'text'", description: 'Control type and optional popover picker.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Matches 36 / 44 / 52 px control heights.' },
      { name: 'label / placeholder / helper', type: 'string', defaultValue: "''", description: 'Field label, placeholder, and assistive helper copy.' },
      { name: 'value / name', type: 'string', defaultValue: "''", description: 'Current value (ISO YYYY-MM-DD for date, HH:MM for time) and FormData name.' },
      { name: 'required / disabled / readonly', type: 'boolean', defaultValue: 'false', description: 'Constraint validation and interaction flags.' },
      { name: 'clearable / showCount', type: 'boolean', defaultValue: 'false', description: 'Shows trailing clear button or live character counter.' },
      { name: 'dialCode', type: 'string', defaultValue: "'+91'", description: 'Enables country dial-code picker when type="tel".' },
      { name: 'allowedDomains / blockedDomains', type: 'string', defaultValue: "''", description: 'Comma-separated domain allow/block lists for type="email".' },
      { name: 'requireUpper / requireLower / requireNumber / requireSymbol / showStrength', type: 'boolean', defaultValue: 'false', description: 'Password policy rules and live strength bar.' },
      { name: 'pattern / restrict / minlength / maxlength / min / max / step / rows', type: 'string | number', defaultValue: '—', description: 'Live input sanitization and constraint attributes.' },
      { name: 'error / errorMessages', type: 'string | Record<string, string>', defaultValue: '—', description: 'Manual error override or per-rule custom validation map.' },
    ],
    eventsApi: [
      { name: 'ui-input / input (onUiInput)', payload: '{ name, value, dialCode?, fullNumber? }', description: 'Fires immediately on user input or clear.' },
      { name: 'ui-input-change / change (onUiInputChange)', payload: '{ name, value, dialCode?, fullNumber? }', description: 'Fires on blur, clear, or popover selection.' },
    ],
    methodsApi: [
      { name: 'validate(opts?)', signature: 'validate({ silent?: boolean }): boolean', description: 'Runs constraint validation and updates state bar & error message.' },
      { name: 'setError(msg) / clearError()', signature: 'setError(message: string): void', description: 'Displays or clears a server/manual error.' },
      { name: 'setErrorMessages(map)', signature: 'setErrorMessages(map: Record<string, string>): void', description: 'Overrides default validation messages at runtime.' },
      { name: 'reset() / closePopover()', signature: 'reset(): void', description: 'Resets value to attribute default, clears touched state, and closes popovers.' },
    ],
    partsAndTokensApi: [
      { name: 'root / label / count / shell / popover / helper / error', kind: 'csspart', description: 'Shadow parts for styling field wrapper, input shell, and floating popovers.' },
      { name: '--ui-primary / --ui-danger / --ui-success', kind: 'cssprop', description: 'Drives focus outline, valid/error state bar, and popover highlights.' },
    ],
    a11yGuidelines: [
      'Links the visible <label for="control"> directly to the internal <input> or <textarea> and toggles aria-describedby between helper and error (role="alert").',
      'Sets aria-required and aria-invalid dynamically as validation changes.',
      'Dial-code, date, and time popovers close cleanly on Escape or outside pointerdown.',
    ],
    customizationDemo: {
      id: 'input-custom',
      title: 'Custom error messages & domain restriction',
      description: 'Restrict email domains declaratively using allowedDomains and error-domain.',
      caption: 'allowedDomains validation',
      stretch: true,
      snippets: {
        react: `<UiInput
  type="email"
  label="Corporate Email"
  placeholder="alex@silica.dev"
  allowedDomains="silica.dev,acme.io"
  required
  clearable
/>`,
        html: `<ui-input type="email" label="Corporate Email" allowed-domains="silica.dev,acme.io" error-domain="Use a @silica.dev or @acme.io address." required></ui-input>`,
      },
      render: () => (
        <div style={{ width: '100%', maxWidth: 420 }}>
          <UiInput
            type="email"
            label="Corporate Email"
            placeholder="alex@silica.dev"
            allowedDomains="silica.dev,acme.io"
            helper="Allowed domains: silica.dev, acme.io"
            required
            clearable
          />
        </div>
      ),
    },
    bestPractices: {
      dos: [
        'Always supply a concise, persistent label rather than relying solely on placeholder text.',
        'Use helper text to clarify constraints (slug rules, allowed domains) before errors occur.',
      ],
      donts: [
        'Do not hide error messages prematurely before the user edits or fixes the invalid field.',
      ],
    },
  },

  // =========================================================================
  // 3. CHECKBOX
  // =========================================================================
  {
    id: 'checkbox',
    name: 'Checkbox',
    tag: 'ui-checkbox',
    reactExports: ['UiCheckbox'],
    subpathImport: 'silica-ui/checkbox',
    category: 'Form Controls',
    badges: ['Form-Associated', 'Indeterminate', 'Card Variant'],
    summary:
      'Form-associated checkbox supporting checked and indeterminate states, optional badge and description copy, card layout variant, and native ElementInternals constraint validation.',
    usageNotes: [
      'Pass label text as children or via the label prop; add description and badge for richer preference rows.',
      'Use variant="card" for full-width selectable setting tiles with subtle accent border transitions.',
    ],
    basicDemo: {
      id: 'checkbox-basic',
      title: 'Basic checkbox',
      description: 'Standard checkbox with description text and reactive checked state.',
      caption: '<ui-checkbox> basic usage',
      snippets: {
        react: `<UiCheckbox
  checked={enabled}
  description="Receive release notes and security advisories."
  onUiCheckboxChange={(e) => setEnabled(e.detail.checked)}
>
  Product updates
</UiCheckbox>`,
        html: `<ui-checkbox checked description="Receive release notes.">Product updates</ui-checkbox>`,
      },
      render: () => (
        <UiCheckbox checked description="Receive release notes and security advisories.">
          Product updates
        </UiCheckbox>
      ),
    },
    variantsDemo: {
      id: 'checkbox-variants',
      title: 'Variants (default & card)',
      description: 'Default compact row or full-width card tile with trailing badge.',
      caption: 'variant="default | card"',
      stretch: true,
      snippets: {
        react: `<UiCheckbox variant="default" checked>Compact row checkbox</UiCheckbox>
<UiCheckbox variant="card" checked badge="Recommended" description="Capture WCAG & runtime telemetry.">
  Enable audit log
</UiCheckbox>`,
        html: `<ui-checkbox variant="card" checked badge="Recommended" description="Capture audit telemetry.">Enable audit log</ui-checkbox>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 440 }}>
          <UiCheckbox variant="default" checked>Compact row checkbox</UiCheckbox>
          <UiCheckbox variant="card" checked badge="Recommended" description="Capture WCAG & runtime telemetry.">
            Enable audit log
          </UiCheckbox>
        </div>
      ),
    },
    sizesDemo: {
      id: 'checkbox-sizes',
      title: 'Sizes',
      description: 'Checkbox indicator scales across 16px (sm), 20px (md), and 24px (lg).',
      caption: 'size="sm | md | lg"',
      snippets: {
        react: `<UiCheckbox size="sm" checked>Small (16px box)</UiCheckbox>
<UiCheckbox size="md" checked>Medium (20px box)</UiCheckbox>
<UiCheckbox size="lg" checked>Large (24px box)</UiCheckbox>`,
        html: `<ui-checkbox size="sm" checked>Small</ui-checkbox>
<ui-checkbox size="md" checked>Medium</ui-checkbox>
<ui-checkbox size="lg" checked>Large</ui-checkbox>`,
      },
      render: () => (
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <UiCheckbox size="sm" checked>Small</UiCheckbox>
          <UiCheckbox size="md" checked>Medium</UiCheckbox>
          <UiCheckbox size="lg" checked>Large</UiCheckbox>
        </div>
      ),
    },
    statesDemo: {
      id: 'checkbox-states',
      title: 'States (checked, indeterminate, disabled, error)',
      description: 'Interactive parent-child indeterminate control alongside disabled and error states.',
      caption: 'indeterminate, disabled, error',
      snippets: {
        react: `<UiCheckbox indeterminate>Partially selected</UiCheckbox>
<UiCheckbox disabled checked>Managed (locked)</UiCheckbox>
<UiCheckbox error="Required to proceed.">Accept terms</UiCheckbox>`,
        html: `<ui-checkbox indeterminate>Partially selected</ui-checkbox>
<ui-checkbox disabled checked>Managed</ui-checkbox>
<ui-checkbox error="Required to proceed.">Accept terms</ui-checkbox>`,
      },
      render: () => <CheckboxStatesDemo />,
    },
    playground: {
      defaults: {
        variant: 'card',
        size: 'md',
        label: 'Enable automated backups',
        badge: 'Daily',
        description: 'Snapshot workspace configuration at 02:00 UTC.',
        error: '',
        checked: true,
        indeterminate: false,
        disabled: false,
        required: false,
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
            { value: 'sm', label: 'sm' },
            { value: 'md', label: 'md' },
            { value: 'lg', label: 'lg' },
          ],
        },
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'badge', label: 'Badge', type: 'text' },
        { key: 'description', label: 'Description', type: 'text' },
        { key: 'error', label: 'Error message', type: 'text' },
        { key: 'checked', label: 'Checked', type: 'toggle' },
        { key: 'indeterminate', label: 'Indeterminate', type: 'toggle' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
        { key: 'required', label: 'Required', type: 'toggle' },
      ],
      render: (v, log) => (
        <div style={{ width: '100%', maxWidth: 420 }}>
          <UiCheckbox
            variant={v.variant as 'default' | 'card'}
            size={v.size as 'sm' | 'md' | 'lg'}
            label={String(v.label)}
            badge={String(v.badge)}
            description={String(v.description)}
            error={v.error ? String(v.error) : undefined}
            checked={Boolean(v.checked)}
            indeterminate={Boolean(v.indeterminate)}
            disabled={Boolean(v.disabled)}
            required={Boolean(v.required)}
            onUiCheckboxChange={(e) => log('ui-checkbox-change', e.detail)}
          />
        </div>
      ),
      snippets: {
        react: (v) =>
          `<UiCheckbox\n  variant="${v.variant}"\n  size="${v.size}"\n  label="${v.label}"${v.badge ? `\n  badge="${v.badge}"` : ''}${v.description ? `\n  description="${v.description}"` : ''}${v.error ? `\n  error="${v.error}"` : ''}${v.checked ? '\n  checked' : ''}${v.indeterminate ? '\n  indeterminate' : ''}${v.disabled ? '\n  disabled' : ''}${v.required ? '\n  required' : ''}\n  onUiCheckboxChange={(e) => console.log(e.detail.checked)}\n/>`,
        html: (v) =>
          `<ui-checkbox variant="${v.variant}" size="${v.size}"${v.badge ? ` badge="${v.badge}"` : ''}${v.description ? ` description="${v.description}"` : ''}${v.checked ? ' checked' : ''}${v.indeterminate ? ' indeterminate' : ''}${v.disabled ? ' disabled' : ''}>${v.label}</ui-checkbox>`,
        vue: (v) => `<UiCheckbox v-model="checked" variant="${v.variant}" size="${v.size}">${v.label}</UiCheckbox>`,
        angular: (v) => `<ui-checkbox formControlName="agreed" variant="${v.variant}" size="${v.size}">${v.label}</ui-checkbox>`,
      },
    },
    propsApi: [
      { name: 'checked / indeterminate', type: 'boolean', defaultValue: 'false', description: 'Checked state or mixed horizontal bar state.' },
      { name: 'variant', type: "'default' | 'card'", defaultValue: "'default'", description: 'Compact inline row or bordered card tile.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Checkbox box dimensions (16 / 20 / 24 px).' },
      { name: 'label / badge / description', type: 'string', defaultValue: "''", description: 'Text label fallback, pill badge, and secondary copy.' },
      { name: 'required / disabled / error / name / value', type: 'boolean | string', defaultValue: '—', description: 'Native ElementInternals form validation and submission props.' },
    ],
    eventsApi: [
      { name: 'ui-checkbox-change (onUiCheckboxChange)', payload: '{ checked, indeterminate, value, name }', description: 'Fired on user toggle.' },
      { name: 'change', payload: 'Event', description: 'Standard bubbling change event for form frameworks.' },
    ],
    partsAndTokensApi: [
      { name: 'base / box / glyph / label / badge / description / error', kind: 'csspart', description: 'Exposed Shadow DOM parts.' },
      { name: '--cb-primary / --cb-soft / --cb-ring / --cb-danger', kind: 'cssprop', description: 'Checkbox accent and danger token overrides.' },
    ],
    a11yGuidelines: [
      'Wraps a real native <input type="checkbox"> with aria-checked="mixed" when indeterminate.',
      'Row height respects --touch-target-min (44px) for easy pointer and touch targeting.',
      'Links validation errors via aria-describedby and role="alert".',
    ],
    customizationDemo: {
      id: 'checkbox-custom',
      title: 'Card checkbox with custom accent',
      description: 'Override --ui-primary to tint the checked indicator and card boundary.',
      caption: '--ui-primary override',
      stretch: true,
      snippets: {
        react: `<UiCheckbox variant="card" checked badge="Beta" style={{ '--ui-primary': 'var(--color-status-success)' } as React.CSSProperties}>
  Optical trace profiling
</UiCheckbox>`,
        html: `<ui-checkbox variant="card" checked badge="Beta" style="--ui-primary: var(--color-status-success);">Optical trace profiling</ui-checkbox>`,
      },
      render: () => (
        <div style={{ maxWidth: 420, '--ui-primary': 'var(--color-status-success)' } as React.CSSProperties}>
          <UiCheckbox variant="card" checked badge="Beta" description="Logs frame timings locally.">
            Optical trace profiling
          </UiCheckbox>
        </div>
      ),
    },
    bestPractices: {
      dos: [
        'Use indeterminate for parent checkboxes when only a subset of child items are checked.',
        'Use variant="card" for multi-select feature cards with descriptions and badges.',
      ],
      donts: [
        'Do not use checkboxes for mutually exclusive choices; use UiRadioGroup instead.',
      ],
    },
  },

  // =========================================================================
  // 4. RADIO & RADIO GROUP
  // =========================================================================
  {
    id: 'radio',
    name: 'Radio Group',
    tag: 'ui-radio-group',
    subElements: ['ui-radio'],
    reactExports: ['UiRadioGroup', 'UiRadio'],
    subpathImport: 'silica-ui/radio',
    category: 'Form Controls',
    badges: ['WAI-ARIA Radiogroup', 'Roving Tabindex', 'Nested Sub-options'],
    summary:
      'Form-associated radiogroup orchestrating mutually exclusive <ui-radio> choices with WAI-ARIA arrow-key wraparound, horizontal/vertical card layouts, and collapsible nested checkboxes.',
    usageNotes: [
      'Always wrap mutually exclusive <UiRadio> options inside <UiRadioGroup> to enable arrow-key navigation, roving tabindex, and FormData integration.',
      'Nest <UiCheckbox slot="children"> inside a <UiRadio collapsible> to reveal conditional sub-options only when that radio option is active.',
    ],
    basicDemo: {
      id: 'radio-basic',
      title: 'Basic radio group',
      description: 'Vertical list of mutually exclusive options with hint copy.',
      caption: '<ui-radio-group> basic selection',
      stretch: true,
      snippets: {
        react: `<UiRadioGroup
  name="visibility"
  label="Project visibility"
  hint="Controls who can inspect shared specimens."
  value="team"
  onUiRadioChange={(e) => console.log(e.detail.value)}
>
  <UiRadio value="private" label="Private to invited members" />
  <UiRadio value="team" label="Everyone in workspace" />
  <UiRadio value="public" label="Public link" disabled />
</UiRadioGroup>`,
        html: `<ui-radio-group name="visibility" label="Project visibility" value="team">
  <ui-radio value="private">Private to invited members</ui-radio>
  <ui-radio value="team">Everyone in workspace</ui-radio>
  <ui-radio value="public" disabled>Public link</ui-radio>
</ui-radio-group>`,
      },
      render: () => (
        <UiRadioGroup
          name="docs-visibility"
          label="Project visibility"
          hint="Use ArrowUp / ArrowDown to move between options."
          value="team"
        >
          <UiRadio value="private" label="Private to invited members" />
          <UiRadio value="team" label="Everyone in workspace" />
          <UiRadio value="public" label="Public link (unavailable)" disabled />
        </UiRadioGroup>
      ),
    },
    variantsDemo: {
      id: 'radio-variants',
      title: 'Card variant & horizontal layout',
      description: 'Set variant="cards" and orientation="horizontal" for structured tier cards.',
      caption: 'variant="cards" orientation="horizontal"',
      stretch: true,
      snippets: {
        react: `<UiRadioGroup label="Rollout Strategy" variant="cards" orientation="horizontal" value="canary">
  <UiRadio value="canary" label="Canary (10%)" badge="Safe" description="Gradual verification." />
  <UiRadio value="blue-green" label="Blue-Green" description="Instant zero-downtime cutover." />
</UiRadioGroup>`,
        html: `<ui-radio-group label="Rollout Strategy" variant="cards" orientation="horizontal" value="canary">
  <ui-radio value="canary" label="Canary (10%)" badge="Safe" description="Gradual verification."></ui-radio>
  <ui-radio value="blue-green" label="Blue-Green" description="Instant cutover."></ui-radio>
</ui-radio-group>`,
      },
      render: () => (
        <UiRadioGroup label="Rollout Strategy" variant="cards" orientation="horizontal" value="canary">
          <UiRadio value="canary" label="Canary (10%)" badge="Safe" description="Gradual verification." />
          <UiRadio value="blue-green" label="Blue-Green" description="Instant zero-downtime cutover." />
        </UiRadioGroup>
      ),
    },
    sizesDemo: {
      id: 'radio-sizes',
      title: 'Sizes',
      description: 'Orb sizes scale across 16px (sm), 20px (md), and 24px (lg).',
      caption: 'size="sm | md | lg"',
      stretch: true,
      snippets: {
        react: `<UiRadioGroup size="sm" orientation="horizontal" value="a">...</UiRadioGroup>`,
        html: `<ui-radio-group size="sm" orientation="horizontal" value="a">...</ui-radio-group>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {(['sm', 'md', 'lg'] as const).map((sz) => (
            <UiRadioGroup key={sz} size={sz} orientation="horizontal" value="one" label={`Size ${sz.toUpperCase()}`}>
              <UiRadio value="one" label="Option A" />
              <UiRadio value="two" label="Option B" />
            </UiRadioGroup>
          ))}
        </div>
      ),
    },
    statesDemo: {
      id: 'radio-states',
      title: 'Collapsible nested checkboxes & error state',
      description: 'Nest <UiCheckbox slot="children"> inside <UiRadio collapsible> to lock/hide sub-options automatically.',
      caption: 'collapsible sub-options & error',
      stretch: true,
      snippets: {
        react: `<UiRadioGroup label="Access Mode" value="custom" error="Select at least one check.">
  <UiRadio value="standard" label="Standard preset" />
  <UiRadio value="custom" label="Custom gates" collapsible>
    <UiCheckbox slot="children" checked>Require audit log</UiCheckbox>
    <UiCheckbox slot="children">Enforce SSO</UiCheckbox>
  </UiRadio>
</UiRadioGroup>`,
        html: `<ui-radio-group label="Access Mode" value="custom">
  <ui-radio value="standard" label="Standard preset"></ui-radio>
  <ui-radio value="custom" label="Custom gates" collapsible>
    <ui-checkbox slot="children" checked>Require audit log</ui-checkbox>
  </ui-radio>
</ui-radio-group>`,
      },
      render: () => (
        <UiRadioGroup label="Access Mode" value="custom">
          <UiRadio value="standard" label="Standard preset" />
          <UiRadio value="custom" label="Custom gates (click to compare)" collapsible>
            <UiCheckbox slot="children" checked>Require audit log</UiCheckbox>
            <UiCheckbox slot="children">Enforce SSO</UiCheckbox>
          </UiRadio>
        </UiRadioGroup>
      ),
    },
    playground: {
      stretch: true,
      defaults: {
        variant: 'cards',
        orientation: 'horizontal',
        size: 'md',
        label: 'Environment Tier',
        hint: 'Applies across all workspace regions.',
        error: '',
        required: true,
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
        { key: 'label', label: 'Group label', type: 'text' },
        { key: 'hint', label: 'Hint', type: 'text' },
        { key: 'error', label: 'Error message', type: 'text' },
        { key: 'required', label: 'Required', type: 'toggle' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
      ],
      render: (v, log) => (
        <UiRadioGroup
          name="pg-tier"
          variant={v.variant as 'default' | 'cards'}
          orientation={v.orientation as 'vertical' | 'horizontal'}
          size={v.size as 'sm' | 'md' | 'lg'}
          label={String(v.label)}
          hint={String(v.hint)}
          error={v.error ? String(v.error) : undefined}
          required={Boolean(v.required)}
          disabled={Boolean(v.disabled)}
          value="edge"
          onUiRadioChange={(e) => log('ui-radio-change', { value: e.detail.value, previousValue: e.detail.previousValue })}
        >
          <UiRadio value="edge" label="Edge Runtime" description="Sub-20ms cold starts." badge="Default" />
          <UiRadio value="dedicated" label="Dedicated Cluster" description="Isolated matte nodes." />
        </UiRadioGroup>
      ),
      snippets: {
        react: (v) =>
          `<UiRadioGroup\n  name="tier"\n  variant="${v.variant}"\n  orientation="${v.orientation}"\n  size="${v.size}"\n  label="${v.label}"${v.hint ? `\n  hint="${v.hint}"` : ''}${v.error ? `\n  error="${v.error}"` : ''}${v.required ? '\n  required' : ''}${v.disabled ? '\n  disabled' : ''}\n  value="edge"\n>\n  <UiRadio value="edge" label="Edge Runtime" description="Sub-20ms cold starts." />\n  <UiRadio value="dedicated" label="Dedicated Cluster" description="Isolated nodes." />\n</UiRadioGroup>`,
        html: (v) =>
          `<ui-radio-group name="tier" variant="${v.variant}" orientation="${v.orientation}" size="${v.size}" label="${v.label}" value="edge">\n  <ui-radio value="edge" label="Edge Runtime"></ui-radio>\n  <ui-radio value="dedicated" label="Dedicated Cluster"></ui-radio>\n</ui-radio-group>`,
        vue: (v) => `<UiRadioGroup v-model="tier" variant="${v.variant}" orientation="${v.orientation}">...</UiRadioGroup>`,
        angular: (v) => `<ui-radio-group formControlName="tier" variant="${v.variant}" orientation="${v.orientation}">...</ui-radio-group>`,
      },
    },
    propsApi: [
      { name: 'UiRadioGroup.value / name', type: 'string', defaultValue: "''", description: 'Currently selected option value and FormData field name.' },
      { name: 'UiRadioGroup.variant', type: "'default' | 'cards'", defaultValue: "'default'", description: 'Compact rows or card grid tiles.' },
      { name: 'UiRadioGroup.orientation', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'Stack direction and arrow-key axis.' },
      { name: 'UiRadioGroup.size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Propagated orb scale to child <ui-radio> options.' },
      { name: 'UiRadioGroup.label / hint / error / required / disabled', type: 'string | boolean', defaultValue: '—', description: 'Group heading, helper hint, validation error, and disabled state.' },
      { name: 'UiRadio.value / label / description / badge / collapsible', type: 'string | boolean', defaultValue: '—', description: 'Individual option identity, copy, badge, and nested checkbox toggle.' },
    ],
    eventsApi: [
      { name: 'ui-radio-change (onUiRadioChange)', payload: '{ value, previousValue?, selectedOption? }', description: 'Emitted when the selected option changes.' },
      { name: 'ui-radio-focus (onUiRadioFocus)', payload: '{ radio }', description: 'Emitted when a <ui-radio> receives focus.' },
    ],
    partsAndTokensApi: [
      { name: 'UiRadioGroup: label / options', kind: 'csspart', description: 'Group label and role="radiogroup" container.' },
      { name: 'UiRadio: shell / control / orb / dot / label / children', kind: 'csspart', description: 'Option card shell, orb, center dot, and nested children container.' },
    ],
    a11yGuidelines: [
      'Implements the WAI-ARIA Radiogroup pattern with roving tabindex (0 on active option, -1 on siblings).',
      'Supports ArrowUp/ArrowDown/ArrowLeft/ArrowRight (RTL-aware), Home, End, and Space selection.',
      'Links hint/error messages via aria-describedby and marks invalid groups with aria-invalid="true".',
    ],
    customizationDemo: {
      id: 'radio-custom',
      title: 'Card layout with custom accent',
      description: 'Apply --ui-primary on the group to customize selected borders and inner dots.',
      caption: 'Custom group accent',
      stretch: true,
      snippets: {
        react: `<UiRadioGroup style={{ '--ui-primary': 'var(--color-status-success)' } as React.CSSProperties} variant="cards" orientation="horizontal" value="a">
  <UiRadio value="a" label="Standard" />
  <UiRadio value="b" label="Strict" />
</UiRadioGroup>`,
        html: `<ui-radio-group style="--ui-primary: var(--color-status-success);" variant="cards" orientation="horizontal" value="a">...</ui-radio-group>`,
      },
      render: () => (
        <div style={{ '--ui-primary': 'var(--color-status-success)' } as React.CSSProperties}>
          <UiRadioGroup variant="cards" orientation="horizontal" value="a" label="Policy Mode">
            <UiRadio value="a" label="Standard" description="Balanced defaults." />
            <UiRadio value="b" label="Strict" description="Enforced compliance." />
          </UiRadioGroup>
        </div>
      ),
    },
    bestPractices: {
      dos: [
        'Use variant="cards" when options carry descriptions or badges.',
        'Always give the group an accessible label prop.',
      ],
      donts: [
        'Do not use radio buttons when multiple options can be active simultaneously.',
      ],
    },
  },

  // =========================================================================
  // 5. TOGGLE
  // =========================================================================
  {
    id: 'toggle',
    name: 'Toggle',
    tag: 'ui-toggle',
    reactExports: ['UiToggle'],
    subpathImport: 'silica-ui/toggle',
    category: 'Form Controls',
    badges: ['role="switch"', 'Drag-to-Toggle', 'Form-Associated'],
    summary:
      'Form-associated optical switch featuring capsule and slim rail silhouettes, direct pointer drag-to-toggle with GSAP droplet stretch, and 48px accessible row alignment.',
    usageNotes: [
      'Children provide the primary switch label; pass description for secondary helper copy underneath.',
      'Supports both click/keyboard toggle and direct horizontal pointer drag across the track.',
    ],
    basicDemo: {
      id: 'toggle-basic',
      title: 'Basic toggle switch',
      description: 'Interactive switch with description and live ui-toggle-change events.',
      caption: '<ui-toggle> basic switch',
      snippets: {
        react: `<UiToggle
  checked={alerts}
  description="Receive instant deployment notifications."
  onUiToggleChange={(e) => setAlerts(e.detail.checked)}
>
  Email notifications
</UiToggle>`,
        html: `<ui-toggle checked description="Receive instant alerts.">Email notifications</ui-toggle>`,
      },
      render: () => (
        <UiToggle checked description="Receive instant deployment notifications.">
          Email notifications
        </UiToggle>
      ),
    },
    variantsDemo: {
      id: 'toggle-shapes',
      title: 'Shapes & label placement',
      description: 'Compare capsule (default) vs slim rail silhouettes and left vs right label placement.',
      caption: 'shape="capsule | rail" · labelPosition',
      stretch: true,
      snippets: {
        react: `<UiToggle shape="capsule" checked>Capsule silhouette (default)</UiToggle>
<UiToggle shape="rail" checked>Slim floating rail silhouette</UiToggle>
<UiToggle labelPosition="right" checked>Label on right</UiToggle>`,
        html: `<ui-toggle shape="capsule" checked>Capsule silhouette</ui-toggle>
<ui-toggle shape="rail" checked>Slim rail silhouette</ui-toggle>
<ui-toggle label-position="right" checked>Label on right</ui-toggle>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360 }}>
          <UiToggle shape="capsule" checked>Capsule silhouette (default)</UiToggle>
          <UiToggle shape="rail" checked>Slim floating rail silhouette</UiToggle>
          <UiToggle labelPosition="right" checked>Label placed on right</UiToggle>
        </div>
      ),
    },
    sizesDemo: {
      id: 'toggle-sizes',
      title: 'Sizes',
      description: 'Track and thumb geometry scale cleanly across sm, md, and lg.',
      caption: 'size="sm | md | lg"',
      stretch: true,
      snippets: {
        react: `<UiToggle size="sm" checked>Small</UiToggle>
<UiToggle size="md" checked>Medium</UiToggle>
<UiToggle size="lg" checked>Large</UiToggle>`,
        html: `<ui-toggle size="sm" checked>Small</ui-toggle>
<ui-toggle size="md" checked>Medium</ui-toggle>
<ui-toggle size="lg" checked>Large</ui-toggle>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360 }}>
          <UiToggle size="sm" checked>Small track (34 × 20 px)</UiToggle>
          <UiToggle size="md" checked>Medium track (40 × 24 px)</UiToggle>
          <UiToggle size="lg" checked>Large track (48 × 28 px)</UiToggle>
        </div>
      ),
    },
    statesDemo: {
      id: 'toggle-states',
      title: 'States',
      description: 'Off, on, disabled, and error border feedback.',
      caption: 'checked, disabled, error',
      stretch: true,
      snippets: {
        react: `<UiToggle>Off state</UiToggle>
<UiToggle checked>On state</UiToggle>
<UiToggle checked disabled description="Managed by your organization.">Audit logging</UiToggle>
<UiToggle error>Requires acknowledgment</UiToggle>`,
        html: `<ui-toggle>Off state</ui-toggle>
<ui-toggle checked>On state</ui-toggle>
<ui-toggle checked disabled>Locked</ui-toggle>
<ui-toggle error>Error state</ui-toggle>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360 }}>
          <UiToggle>Off state</UiToggle>
          <UiToggle checked>On state</UiToggle>
          <UiToggle checked disabled description="Managed by your organization.">Audit logging</UiToggle>
          <UiToggle error>Validation error highlight</UiToggle>
        </div>
      ),
    },
    playground: {
      defaults: {
        shape: 'capsule',
        size: 'md',
        labelPosition: 'left',
        label: 'Human-in-the-loop gate',
        description: 'Require manual approval before release.',
        checked: true,
        disabled: false,
        error: false,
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
          label: 'Label position',
          type: 'select',
          options: [
            { value: 'left', label: 'left (default row)' },
            { value: 'right', label: 'right' },
          ],
        },
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'description', label: 'Description', type: 'text' },
        { key: 'checked', label: 'Checked', type: 'toggle' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
        { key: 'error', label: 'Error state', type: 'toggle' },
      ],
      render: (v, log) => (
        <UiToggle
          shape={v.shape as 'capsule' | 'rail'}
          size={v.size as 'sm' | 'md' | 'lg'}
          labelPosition={v.labelPosition as 'left' | 'right'}
          description={String(v.description)}
          checked={Boolean(v.checked)}
          disabled={Boolean(v.disabled)}
          error={Boolean(v.error)}
          onUiToggleChange={(e) => log('ui-toggle-change', e.detail)}
        >
          {String(v.label || 'Toggle')}
        </UiToggle>
      ),
      snippets: {
        react: (v) =>
          `<UiToggle\n  shape="${v.shape}"\n  size="${v.size}"\n  labelPosition="${v.labelPosition}"${v.description ? `\n  description="${v.description}"` : ''}${v.checked ? '\n  checked' : ''}${v.disabled ? '\n  disabled' : ''}${v.error ? '\n  error' : ''}\n  onUiToggleChange={(e) => console.log(e.detail.checked)}\n>\n  ${v.label}\n</UiToggle>`,
        html: (v) =>
          `<ui-toggle shape="${v.shape}" size="${v.size}" label-position="${v.labelPosition}"${v.description ? ` description="${v.description}"` : ''}${v.checked ? ' checked' : ''}${v.disabled ? ' disabled' : ''}>${v.label}</ui-toggle>`,
        vue: (v) => `<UiToggle v-model="enabled" shape="${v.shape}" size="${v.size}">${v.label}</UiToggle>`,
        angular: (v) => `<ui-toggle formControlName="enabled" shape="${v.shape}" size="${v.size}">${v.label}</ui-toggle>`,
      },
    },
    propsApi: [
      { name: 'checked', type: 'boolean', defaultValue: 'false', description: 'Switch ON/OFF state.' },
      { name: 'shape', type: "'capsule' | 'rail'", defaultValue: "'capsule'", description: 'Full capsule track or slim rail track.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Track and thumb scale.' },
      { name: 'labelPosition', type: "'left' | 'right'", defaultValue: "'left'", description: 'Note: CSS defaults row-reverse (label left); set "right" for label after switch.' },
      { name: 'description', type: 'string', defaultValue: "''", description: 'Secondary helper copy beneath the label.' },
      { name: 'disabled / required / error / name / value / ariaLabel', type: 'boolean | string', defaultValue: '—', description: 'Constraint validation, disabled state, and FormData metadata.' },
    ],
    eventsApi: [
      { name: 'ui-toggle-change (onUiToggleChange)', payload: '{ checked, name, value, trigger }', description: 'Fires with trigger="click" | "drag" | "programmatic".' },
      { name: 'change', payload: 'Event', description: 'Bubbling change event.' },
    ],
    methodsApi: [
      { name: 'toggle(trigger?)', signature: 'toggle(trigger?: string): void', description: 'Toggles checked state and emits change events.' },
    ],
    partsAndTokensApi: [
      { name: 'button / track / channel / thumb / label / description', kind: 'csspart', description: 'Shadow DOM parts for the switch button and track geometry.' },
      { name: '--t-primary / --t-primary-ring', kind: 'cssprop', description: 'Checked track fill and border tokens.' },
    ],
    a11yGuidelines: [
      'Uses <button role="switch" aria-checked="true|false"> inside Shadow DOM with delegatesFocus: true.',
      'Minimum 48px row height satisfies ergonomic touch-target requirements.',
      'All GSAP droplet stretch animations automatically skip when prefers-reduced-motion matches.',
    ],
    customizationDemo: {
      id: 'toggle-custom',
      title: 'Slim rail with custom accent',
      description: 'Apply --ui-primary to tint the active switch track.',
      caption: 'Custom switch color',
      snippets: {
        react: `<UiToggle shape="rail" checked style={{ '--ui-primary': 'var(--color-status-success)' } as React.CSSProperties}>
  Live telemetry sync
</UiToggle>`,
        html: `<ui-toggle shape="rail" checked style="--ui-primary: var(--color-status-success);">Live telemetry sync</ui-toggle>`,
      },
      render: () => (
        <div style={{ width: '100%', maxWidth: 340, '--ui-primary': 'var(--color-status-success)' } as React.CSSProperties}>
          <UiToggle shape="rail" checked description="Green semantic confirmation tint.">
            Live telemetry sync
          </UiToggle>
        </div>
      ),
    },
    bestPractices: {
      dos: [
        'Use toggles for settings that apply immediately without requiring a separate Save button.',
      ],
      donts: [
        'Do not rely on label-less toggles without providing an explicit ariaLabel prop.',
      ],
    },
  },

  // =========================================================================
  // 6. DROPDOWN
  // =========================================================================
  {
    id: 'dropdown',
    name: 'Dropdown',
    tag: 'ui-dropdown',
    reactExports: ['UiDropdown'],
    subpathImport: 'silica-ui/dropdown',
    category: 'Form Controls',
    badges: ['Raised Contour Layer', 'Liquid Fill', 'Keyboard Listbox'],
    summary:
      'Select dropdown whose temporary popover menu rises with Silica’s 1px dual-arc contour light and 3px blurred membrane, featuring sequential option reveal and liquid selection fill.',
    usageNotes: [
      'Provide standard HTML <option value="..." data-meta="...">Label</option> elements as children of <UiDropdown>.',
      'Unlike resting matte controls, the opened menu (.raised-layer) reveals subtle contour light at the perimeter to signify elevation.',
    ],
    basicDemo: {
      id: 'dropdown-basic',
      title: 'Basic dropdown',
      description: 'Interactive dropdown with data-meta annotations and disabled option handling.',
      caption: '<ui-dropdown> raised listbox',
      allowBackdropSwitch: true,
      snippets: {
        react: `<UiDropdown
  value={plan}
  placeholder="Select plan"
  onUiDropdownChange={(e) => setPlan(e.detail.value)}
>
  <option value="personal">Personal</option>
  <option value="team" data-meta="Active">Team</option>
  <option value="business">Business</option>
  <option value="enterprise" disabled>Enterprise</option>
</UiDropdown>`,
        html: `<ui-dropdown value="team" placeholder="Select plan">
  <option value="personal">Personal</option>
  <option value="team" data-meta="Active">Team</option>
  <option value="business">Business</option>
  <option value="enterprise" disabled>Enterprise</option>
</ui-dropdown>`,
      },
      render: () => (
        <UiDropdown value="team" placeholder="Select plan" aria-label="Workspace plan">
          <option value="personal">Personal</option>
          <option value="team" data-meta="Active">Team</option>
          <option value="business">Business</option>
          <option value="enterprise" disabled>Enterprise</option>
        </UiDropdown>
      ),
    },
    variantsDemo: {
      id: 'dropdown-variants',
      title: 'Variants & fill direction',
      description: 'Supports default matte trigger or accent trigger, plus vertical or horizontal liquid selection fill.',
      caption: 'variant="default | accent" · fillDirection',
      allowBackdropSwitch: true,
      snippets: {
        react: `<UiDropdown variant="default" value="eu-west">...</UiDropdown>
<UiDropdown variant="accent" fillDirection="horizontal" value="gemini">...</UiDropdown>`,
        html: `<ui-dropdown variant="default" value="eu-west">...</ui-dropdown>
<ui-dropdown variant="accent" fill-direction="horizontal" value="gemini">...</ui-dropdown>`,
      },
      render: () => (
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <UiDropdown variant="default" value="eu-west" aria-label="Region">
            <option value="us-east" data-meta="18 ms">US East</option>
            <option value="eu-west" data-meta="Default">EU West</option>
            <option value="ap-south" data-meta="26 ms">AP South</option>
          </UiDropdown>
          <UiDropdown variant="accent" fillDirection="horizontal" value="pro" aria-label="Model tier">
            <option value="flash" data-meta="Fast">Flash</option>
            <option value="pro" data-meta="Balanced">Pro</option>
            <option value="ultra" data-meta="Deep">Ultra</option>
          </UiDropdown>
        </div>
      ),
    },
    sizesDemo: {
      id: 'dropdown-sizes',
      title: 'Sizes (36 / 44 / 52 px)',
      description: 'Trigger heights and option row heights align cleanly with UiButton and UiInput.',
      caption: 'size="sm | md | lg"',
      snippets: {
        react: `<UiDropdown size="sm" value="sm">...</UiDropdown>
<UiDropdown size="md" value="md">...</UiDropdown>
<UiDropdown size="lg" value="lg">...</UiDropdown>`,
        html: `<ui-dropdown size="sm" value="sm">...</ui-dropdown>
<ui-dropdown size="md" value="md">...</ui-dropdown>
<ui-dropdown size="lg" value="lg">...</ui-dropdown>`,
      },
      render: () => (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <UiDropdown size="sm" value="sm" aria-label="Small dropdown">
            <option value="sm">Small · 36px</option>
            <option value="opt2">Option B</option>
          </UiDropdown>
          <UiDropdown size="md" value="md" aria-label="Medium dropdown">
            <option value="md">Medium · 44px</option>
            <option value="opt2">Option B</option>
          </UiDropdown>
          <UiDropdown size="lg" value="lg" aria-label="Large dropdown">
            <option value="lg">Large · 52px</option>
            <option value="opt2">Option B</option>
          </UiDropdown>
        </div>
      ),
    },
    statesDemo: {
      id: 'dropdown-states',
      title: 'States',
      description: 'Placeholder, error highlight, and disabled states.',
      caption: 'placeholder, error, disabled',
      snippets: {
        react: `<UiDropdown placeholder="Choose environment">...</UiDropdown>
<UiDropdown error placeholder="Required selection">...</UiDropdown>
<UiDropdown disabled value="locked">...</UiDropdown>`,
        html: `<ui-dropdown placeholder="Choose environment">...</ui-dropdown>
<ui-dropdown error placeholder="Required selection">...</ui-dropdown>
<ui-dropdown disabled value="locked">...</ui-dropdown>`,
      },
      render: () => (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <UiDropdown placeholder="Choose environment" aria-label="Environment">
            <option value="staging">Staging</option>
            <option value="prod">Production</option>
          </UiDropdown>
          <UiDropdown error placeholder="Required selection" aria-label="Error dropdown">
            <option value="a">Option A</option>
          </UiDropdown>
          <UiDropdown disabled value="locked" aria-label="Disabled dropdown">
            <option value="locked">Managed policy</option>
          </UiDropdown>
        </div>
      ),
    },
    playground: {
      defaults: {
        variant: 'accent',
        size: 'md',
        fillDirection: 'vertical',
        stamp: 'on',
        placeholder: 'Select runtime',
        disabled: false,
        error: false,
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
            { value: 'sm', label: 'sm' },
            { value: 'md', label: 'md' },
            { value: 'lg', label: 'lg' },
          ],
        },
        {
          key: 'fillDirection',
          label: 'Fill direction',
          type: 'select',
          options: [
            { value: 'vertical', label: 'vertical' },
            { value: 'horizontal', label: 'horizontal' },
          ],
        },
        {
          key: 'stamp',
          label: 'Stamp reticle',
          type: 'select',
          options: [
            { value: 'on', label: 'on' },
            { value: 'off', label: 'off' },
          ],
        },
        { key: 'placeholder', label: 'Placeholder', type: 'text' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
        { key: 'error', label: 'Error state', type: 'toggle' },
      ],
      render: (v, log) => (
        <UiDropdown
          variant={v.variant as 'default' | 'accent'}
          size={v.size as 'sm' | 'md' | 'lg'}
          fillDirection={v.fillDirection as 'vertical' | 'horizontal'}
          stamp={v.stamp as 'on' | 'off'}
          placeholder={String(v.placeholder)}
          disabled={Boolean(v.disabled)}
          error={Boolean(v.error)}
          value="node22"
          aria-label="Playground runtime selector"
          onUiDropdownChange={(e) => log('ui-dropdown-change', e.detail)}
        >
          <option value="node20" data-meta="LTS">Node 20</option>
          <option value="node22" data-meta="Active">Node 22</option>
          <option value="edge" data-meta="V8">Edge Worker</option>
          <option value="legacy" disabled>Legacy</option>
        </UiDropdown>
      ),
      snippets: {
        react: (v) =>
          `<UiDropdown\n  variant="${v.variant}"\n  size="${v.size}"\n  fillDirection="${v.fillDirection}"\n  stamp="${v.stamp}"\n  placeholder="${v.placeholder}"${v.disabled ? '\n  disabled' : ''}${v.error ? '\n  error' : ''}\n  value="node22"\n  onUiDropdownChange={(e) => console.log(e.detail)}\n>\n  <option value="node20" data-meta="LTS">Node 20</option>\n  <option value="node22" data-meta="Active">Node 22</option>\n</UiDropdown>`,
        html: (v) =>
          `<ui-dropdown variant="${v.variant}" size="${v.size}" fill-direction="${v.fillDirection}" stamp="${v.stamp}" value="node22"${v.disabled ? ' disabled' : ''}${v.error ? ' error' : ''}>\n  <option value="node20" data-meta="LTS">Node 20</option>\n  <option value="node22" data-meta="Active">Node 22</option>\n</ui-dropdown>`,
        vue: (v) => `<UiDropdown v-model="runtime" variant="${v.variant}" size="${v.size}">...</UiDropdown>`,
        angular: (v) => `<ui-dropdown formControlName="runtime" variant="${v.variant}" size="${v.size}">...</ui-dropdown>`,
      },
    },
    propsApi: [
      { name: 'value / placeholder', type: 'string', defaultValue: "''", description: 'Selected option value and unselected placeholder.' },
      { name: 'variant', type: "'default' | 'accent'", defaultValue: "'default'", description: 'Neutral border or accent border & indicator.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: '36 / 44 / 52 px trigger heights and proportional option rows.' },
      { name: 'fillDirection', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'Liquid water-fill entrance direction on option selection.' },
      { name: 'stamp', type: "'on' | 'off'", defaultValue: "'on'", description: 'Diamond indicator stamp animation on selection.' },
      { name: 'disabled / error / speed', type: 'boolean | string | number', defaultValue: '—', description: 'Disables trigger, marks invalid state, or overrides GSAP speed.' },
    ],
    eventsApi: [
      { name: 'ui-dropdown-change / change (onUiDropdownChange)', payload: '{ value: string, label: string }', description: 'Emitted when the user picks an enabled option.' },
    ],
    methodsApi: [
      { name: 'open() / close() / toggle()', signature: 'open(): void', description: 'Programmatically opens, closes, or toggles the raised listbox menu.' },
    ],
    partsAndTokensApi: [
      { name: 'default slot', kind: 'slot', description: 'Native <option> elements (supports disabled and data-meta).' },
      { name: 'trigger / menu', kind: 'csspart', description: 'Trigger button and raised-layer listbox container.' },
      { name: '--contour-a / --contour-b / --membrane', kind: 'cssprop', description: 'Controls perimeter contour light and blurred membrane on the menu.' },
    ],
    a11yGuidelines: [
      'Trigger implements aria-haspopup="listbox" and aria-expanded; menu exposes role="listbox" with role="option" buttons.',
      'Full keyboard support: ArrowUp, ArrowDown, Home, End (skipping disabled options), Enter/Space to select, Escape/Tab to close and return focus.',
      'Automatically closes sibling <ui-dropdown> instances when opened.',
    ],
    customizationDemo: {
      id: 'dropdown-custom',
      title: 'Menu test over tinted & split surfaces',
      description: 'Use the Bg button in the toolbar to inspect how the raised 1px contour edge separates over Chalk/Graphite surfaces.',
      caption: 'Raised contour over surfaces',
      allowBackdropSwitch: true,
      snippets: {
        react: `<UiDropdown variant="accent" value="contour">
  <option value="contour" data-meta="1px arc">Contour Active</option>
  <option value="solid" data-meta="Fallback">Solid Edge</option>
</UiDropdown>`,
        html: `<ui-dropdown variant="accent" value="contour">...</ui-dropdown>`,
      },
      render: () => (
        <UiDropdown variant="accent" value="contour" aria-label="Surface contour mode">
          <option value="contour" data-meta="1px arc">Contour Active</option>
          <option value="solid" data-meta="Fallback">Solid Edge</option>
        </UiDropdown>
      ),
    },
    bestPractices: {
      dos: [
        'Keep option labels concise (1-3 words) and move secondary specs into data-meta.',
        'Provide aria-label when the dropdown does not have an external visible label.',
      ],
      donts: [
        'Do not place interactive buttons inside <option> elements; keep children to standard <option> tags.',
      ],
    },
  },
];
