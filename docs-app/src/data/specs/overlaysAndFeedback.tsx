import { ModalExamples } from '../../components/ModalExamples';
import { useState } from 'react';
import {
  Snackbar,
  Toast,
  UiButton,
  UiInput,
  UiModal,
  UiModalView,
  UiSnackbar,
  UiToast,
} from 'silica-ui/react';
import type { ComponentDocSpec } from '../componentTypes';

function RenameDemo() {
  const [open, setOpen] = useState(false);
  return <>
    <UiButton onUiClick={() => setOpen(true)}>Try renaming a branch</UiButton>
    <UiModal open={open} placement="sheet" size="sm" onUiModalClose={() => setOpen(false)}>
      <h3>Quick rename</h3>
      <UiInput label="Branch" value="feature/docs" />
      <UiButton data-modal-close="save" variant="primary">Save</UiButton>
    </UiModal>
  </>;
}

function ModalBasicDemo() {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('details');
  const [lastClose, setLastClose] = useState('Not opened yet');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <UiButton
          variant="primary"
          onUiClick={() => {
            setView('details');
            setOpen(true);
          }}
        >
          Review release
        </UiButton>
        <UiButton
          variant="secondary"
          onUiClick={() => {
            setView('confirm');
            setOpen(true);
          }}
        >
          Skip to confirmation
        </UiButton>
      </div>
      <span className="demo-caption">Modal state: {lastClose}</span>

      <UiModal
        open={open}
        view={view}
        size="md"
        placement="center"
        onUiModalOpen={() => setLastClose('Open (focus trapped)')}
        onUiModalView={(e) => setView(e.detail.view)}
        onUiModalClose={(e) => {
          setOpen(false);
          setLastClose(`Closed via "${e.detail.reason}"`);
        }}
      >
        <UiModalView name="details">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 19 }}>Publish Silica Package</h3>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>
                Check the release tag before you continue. This is a practice run.
              </p>
            </div>
            <UiInput
              label="Release Tag"
              value="v0.1.2"
              readonly
              helper="Sourced directly from package.json"
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
              <UiButton size="sm" variant="ghost" data-modal-close="cancel">
                Cancel
              </UiButton>
              <UiButton size="sm" variant="primary" data-modal-view="confirm">
                Continue to confirm
              </UiButton>
            </div>
          </div>
        </UiModalView>

        <UiModalView name="confirm">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 19 }}>Confirm Release</h3>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>
                Ready to publish this version? Go back to check the tag or confirm to finish the demo.
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 4 }}>
              <UiButton size="sm" variant="ghost" data-modal-view="details">
                Back
              </UiButton>
              <div style={{ display: 'flex', gap: 10 }}>
                <UiButton size="sm" variant="secondary" data-modal-close="dismiss">
                  Dismiss
                </UiButton>
                <UiButton
                  size="sm"
                  variant="primary"
                  onUiClick={() => {
                    setOpen(false);
                    setLastClose('Confirmed release');
                    Toast.show({
                      title: 'Practice run complete',
                      description: 'No package was published.',
                      variant: 'success',
                    });
                  }}
                >
                  Confirm &amp; Publish
                </UiButton>
              </div>
            </div>
          </div>
        </UiModalView>
      </UiModal>
    </div>
  );
}

function ModalPlaygroundDemo({
  size,
  placement,
  tone,
  persistent,
  logEvent,
}: {
  size: 'sm' | 'md' | 'lg';
  placement: 'center' | 'sheet';
  tone: '' | 'success' | 'warning' | 'danger';
  persistent: boolean;
  logEvent: (eventName: string, detail: unknown) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <UiButton variant="primary" onUiClick={() => setOpen(true)}>
        Launch Configured Modal ({size}, {placement})
      </UiButton>

      <UiModal
        open={open}
        size={size}
        placement={placement}
        tone={tone}
        persistent={persistent}
        onUiModalOpen={(e) => logEvent('ui-modal-open', e.detail)}
        onUiModalBlocked={(e) => logEvent('ui-modal-blocked', e.detail)}
        onUiModalClose={(e) => {
          setOpen(false);
          logEvent('ui-modal-close', e.detail);
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 18 }}>
            Modal Configuration ({size} / {placement})
          </h3>
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            Tone: <code>{tone || 'default'}</code> · Persistent: <code>{String(persistent)}</code>
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <UiButton size="sm" variant="ghost" data-modal-close="cancel">Cancel</UiButton>
            <UiButton size="sm" variant="primary" data-modal-close="confirm">Confirm</UiButton>
          </div>
        </div>
      </UiModal>
    </div>
  );
}

function SnackbarLiveDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%', alignItems: 'center' }}>
      <UiSnackbar
        inline
        open
        variant="info"
        duration={0}
        message="Inline specimen: CSS variables synced with Chalk & Graphite."
      />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <UiButton
          size="sm"
          variant="primary"
          onUiClick={() =>
            Snackbar.show({
              message: 'Workspace build completed cleanly.',
              variant: 'success',
              duration: 4000,
            })
          }
        >
          Trigger Success
        </UiButton>
        <UiButton
          size="sm"
          variant="secondary"
          onUiClick={() =>
            Snackbar.show({
              message: 'Palette synced to Graphite tokens.',
              variant: 'info',
              duration: 4000,
            })
          }
        >
          Trigger Info
        </UiButton>
        <UiButton
          size="sm"
          variant="secondary"
          onUiClick={() =>
            Snackbar.show({
              message: 'Token deprecation detected in custom theme.',
              variant: 'warning',
              duration: 4500,
            })
          }
        >
          Trigger Warning
        </UiButton>
        <UiButton
          size="sm"
          variant="ghost"
          onUiClick={() => Snackbar.dismiss()}
        >
          Dismiss
        </UiButton>
      </div>
    </div>
  );
}

function ToastLiveDemo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <UiToast
          inline
          variant="success"
          title="Specimen Saved"
          description="Static inline toast rendered cleanly inside documentation surface."
          duration={0}
        />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <UiButton
          size="sm"
          variant="primary"
          onUiClick={() =>
            Toast.show({
              title: 'Tokens exported',
              description: 'Chalk & Graphite variables copied to dist/tokens.css.',
              variant: 'success',
              duration: 4200,
            })
          }
        >
          Show Toast
        </UiButton>
        <UiButton
          size="sm"
          variant="secondary"
          onUiClick={() =>
            Toast.promise(
              new Promise((resolve) => setTimeout(() => resolve({ count: 22 }), 1100)),
              {
                pending: {
                  title: 'Verifying elements',
                  description: 'Checking 22 custom element registrations...',
                },
                resolved: {
                  title: '22 elements registered',
                  description: 'All primitives and patterns passed verification.',
                },
                error: {
                  title: 'Registration failed',
                  description: 'Check browser console for details.',
                },
              }
            )
          }
        >
          Run Toast.promise()
        </UiButton>
        <UiButton size="sm" variant="ghost" onUiClick={() => Toast.dismissAll()}>
          Clear Deck
        </UiButton>
      </div>
    </div>
  );
}

export const OVERLAYS_AND_FEEDBACK_SPECS: ComponentDocSpec[] = [
  {
    id: 'modal',
    name: 'Modal',
    tag: 'ui-modal',
    subElements: ['ui-modal-view'],
    reactExports: ['UiModal', 'UiModalView'],
    subpathImport: 'silica-ui/modal',
    category: 'Overlays',
    badges: ['Top Layer', 'Multi-View', 'Focus Trap'],
    summary:
      'Use a centered dialog or a bottom sheet to ask for a decision. The dialog keeps keyboard focus inside until it closes.',
    usageNotes: [
      'Control visibility declaratively in React with open={boolean} and reset state inside onUiModalClose, or invoke show() / close() imperatively on a ref.',
      'Nest multiple <UiModalView name="..."> children to animate smoothly between steps (such as summary -> confirmation) inside one open frame.',
      'Attach data-modal-close="reason" or data-modal-view="target" attributes on action buttons to close or switch views without boilerplate event handlers.',
    ],
    basicDemo: {
      id: 'modal-basic',
      title: 'Interactive multi-view modal dialog',
      description: 'Open either view directly or transition smoothly between details and confirmation views.',
      caption: 'Multi-view transition via data-modal-view and data-modal-close',
      snippets: {
        react: `import { useState } from 'react';
import { UiModal, UiModalView, UiButton } from 'silica-ui/react';

export function PublishDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <UiButton variant="primary" onUiClick={() => setOpen(true)}>Open Modal</UiButton>
      <UiModal open={open} view="details" onUiModalClose={() => setOpen(false)}>
        <UiModalView name="details">
          <h3>Publish Silica Package</h3>
          <UiButton size="sm" variant="ghost" data-modal-close="cancel">Cancel</UiButton>
          <UiButton size="sm" variant="primary" data-modal-view="confirm">Continue</UiButton>
        </UiModalView>
        <UiModalView name="confirm">
          <h3>Confirm Release</h3>
          <UiButton size="sm" variant="ghost" data-modal-view="details">Back</UiButton>
          <UiButton size="sm" variant="primary" data-modal-close="done">Confirm</UiButton>
        </UiModalView>
      </UiModal>
    </>
  );
}`,
        html: `<ui-modal id="dlg" view="details">
  <ui-modal-view name="details">
    <button data-modal-view="confirm">Next</button>
  </ui-modal-view>
  <ui-modal-view name="confirm">
    <button data-modal-close="done">Done</button>
  </ui-modal-view>
</ui-modal>`,
      },
      render: () => <ModalBasicDemo />,
    },
    variantsDemo: {
      id: 'modal-variants',
      title: 'Where should it open?',
      description: 'Open the same sharing prompt in two places. Try dragging the bottom sheet down.',
      caption: 'Dialog placement',
      stretch: true,
      snippets: {
        react: `<UiModal placement="center">
  <button data-modal-close="done">Done</button>
</UiModal>
<UiModal placement="sheet">
  <button data-modal-close="done">Done</button>
</UiModal>`,
        html: `<ui-modal placement="center">
  <button data-modal-close="done">Done</button>
</ui-modal>
<ui-modal placement="sheet">
  <button data-modal-close="done">Done</button>
</ui-modal>`,
      },
      render: () => <ModalExamples mode="placement" />,
    },
    sizesDemo: {
      id: 'modal-sizes',
      title: 'How much room does it need?',
      description: 'Compare the same message at three widths. On a phone, each dialog fits the available space.',
      caption: 'Dialog widths',
      stretch: true,
      snippets: {
        react: `<UiModal size="sm">
  <button data-modal-close="done">Done</button>
</UiModal>
<UiModal size="md">
  <button data-modal-close="done">Done</button>
</UiModal>
<UiModal size="lg">
  <button data-modal-close="done">Done</button>
</UiModal>`,
        html: `<ui-modal size="sm">
  <button data-modal-close="done">Done</button>
</ui-modal>
<ui-modal size="md">
  <button data-modal-close="done">Done</button>
</ui-modal>
<ui-modal size="lg">
  <button data-modal-close="done">Done</button>
</ui-modal>`,
      },
      render: () => <ModalExamples mode="size" />,
    },
    statesDemo: {
      id: 'modal-states',
      title: 'What should the user know?',
      description: 'Pick a situation to open a dialog. Compare the message and the action it asks you to take.',
      caption: 'Tone and dismissal',
      stretch: true,
      snippets: {
        react: `<UiModal tone="success">
  <button data-modal-close="done">Done</button>
</UiModal>
<UiModal tone="warning">
  <button data-modal-close="done">Done</button>
</UiModal>
<UiModal tone="danger" persistent>
  <button data-modal-close="done">Done</button>
</UiModal>`,
        html: `<ui-modal tone="success">
  <button data-modal-close="done">Done</button>
</ui-modal>
<ui-modal tone="warning">
  <button data-modal-close="done">Done</button>
</ui-modal>
<ui-modal tone="danger" persistent>
  <button data-modal-close="done">Done</button>
</ui-modal>`,
      },
      render: () => <ModalExamples mode="tone" />,
    },
    playground: {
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
            { value: 'sm', label: 'sm (390px)' },
            { value: 'md', label: 'md (480px)' },
            { value: 'lg', label: 'lg (660px)' },
          ],
        },
        {
          key: 'placement',
          label: 'Placement',
          type: 'select',
          options: [
            { value: 'center', label: 'center' },
            { value: 'sheet', label: 'sheet' },
          ],
        },
        {
          key: 'tone',
          label: 'Tone',
          type: 'select',
          options: [
            { value: '', label: 'none' },
            { value: 'success', label: 'success' },
            { value: 'warning', label: 'warning' },
            { value: 'danger', label: 'danger' },
          ],
        },
        { key: 'persistent', label: 'Persistent', type: 'toggle' },
      ],
      render: (v, logEvent) => (
        <ModalPlaygroundDemo
          size={v.size as 'sm' | 'md' | 'lg'}
          placement={v.placement as 'center' | 'sheet'}
          tone={v.tone as '' | 'success' | 'warning' | 'danger'}
          persistent={Boolean(v.persistent)}
          logEvent={logEvent}
        />
      ),
      snippets: {
        react: (v) =>
          `<UiModal\n  open={open}\n  size="${v.size}"\n  placement="${v.placement}"${v.tone ? `\n  tone="${v.tone}"` : ''}${v.persistent ? '\n  persistent' : ''}\n  onUiModalClose={(e) => {\n    setOpen(false);\n    console.log(e.detail.reason);\n  }}\n>\n  <h3>Modal Content</h3>\n  <UiButton data-modal-close="confirm">Close</UiButton>\n</UiModal>`,
        html: (v) =>
          `<ui-modal size="${v.size}" placement="${v.placement}"${v.tone ? ` tone="${v.tone}"` : ''}${v.persistent ? ' persistent' : ''}>\n  <button data-modal-close="confirm">Close</button>\n</ui-modal>`,
        vue: (v) => `<UiModal :open="open" size="${v.size}" placement="${v.placement}">...</UiModal>`,
        angular: (v) => `<ui-modal [open]="open" size="${v.size}" placement="${v.placement}">...</ui-modal>`,
      },
    },
    propsApi: [
      { name: 'open', type: 'boolean', defaultValue: 'false', description: 'Shows or hides the native top-layer modal dialog.' },
      { name: 'view', type: 'string', defaultValue: "''", description: 'Active <UiModalView name="..."> panel inside a multi-view dialog.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Max surface widths of 390px, 480px, and 660px.' },
      { name: 'placement', type: "'center' | 'sheet'", defaultValue: "'center'", description: 'Centered dialog or bottom-docked responsive sheet.' },
      { name: 'tone', type: "'' | 'success' | 'warning' | 'danger'", defaultValue: "''", description: 'Semantic perimeter tint and alert emphasis.' },
      { name: 'persistent / speed', type: 'boolean / string | number', defaultValue: 'false', description: 'Prevents backdrop or Escape dismissal and overrides GSAP duration.' },
    ],
    eventsApi: [
      { name: 'ui-modal-open (onUiModalOpen)', payload: '{ id: string; placement: string }', description: 'Fired once entrance transition completes.' },
      { name: 'ui-modal-close (onUiModalClose)', payload: '{ id: string; reason: string }', description: 'Fired when dismissed via backdrop, Escape, close button, or data-modal-close.' },
      { name: 'ui-modal-view (onUiModalView)', payload: '{ id: string; view: string }', description: 'Fired when transitioning between named UiModalView children.' },
      { name: 'ui-modal-blocked (onUiModalBlocked)', payload: "{ id: string; trigger: 'backdrop' | 'escape' }", description: 'Fired when persistent blocks dismissal.' },
    ],
    methodsApi: [
      { name: 'show(sourceEl?) / close(reason?) / setView(name)', signature: 'show(sourceEl?: HTMLElement): void', description: 'Imperative modal control; records opener element for automatic focus restoration.' },
    ],
    partsAndTokensApi: [
      { name: 'default (<ui-modal-view> or custom markup)', kind: 'slot', description: 'Supports declarative [data-modal-view] and [data-modal-close] triggers.' },
      { name: 'dialog / backdrop / surface / content / handle / close / body', kind: 'csspart', description: 'Customize frosted backdrop, matte container, sheet handle, and close button.' },
    ],
    a11yGuidelines: [
      'Uses native HTMLDialogElement.showModal() for browser-guaranteed top-layer placement and inert background.',
      'Traps Tab / Shift+Tab inside focusable descendants and restores focus to the trigger control when closed.',
      'Always include an explicit close or cancel action button inside persistent dialogs so users never get stuck.',
    ],
    customizationDemo: {
      id: 'modal-custom',
      title: 'Edit a name without leaving the page',
      description: 'A small sheet gives you room for one field and a save button.',
      caption: 'Practice only. Changes are not saved.',
      snippets: {
        react: `<UiModal open={open} placement="sheet" size="sm" onUiModalClose={() => setOpen(false)}>
  <h3>Quick Rename</h3>
  <UiInput label="Branch" value="feature/docs" />
  <UiButton data-modal-close="save" variant="primary">Save</UiButton>
</UiModal>`,
        html: `<ui-modal placement="sheet" size="sm">...</ui-modal>`,
      },
      render: () => <RenameDemo />,
    },
    bestPractices: {
      dos: [
        'Use data-modal-close="confirm" on footer buttons for clean close reason tracking inside onUiModalClose.',
        'Prefer placement="sheet" for mobile-first pickers or secondary task drawers.',
      ],
      donts: [
        'Do not stack multiple open <UiModal> elements simultaneously; transition between <UiModalView> panes instead.',
      ],
    },
  },
  {
    id: 'snackbar',
    name: 'Snackbar',
    tag: 'ui-snackbar',
    reactExports: ['UiSnackbar', 'Snackbar'],
    subpathImport: 'silica-ui/snackbar',
    category: 'Feedback',
    badges: ['Singleton', 'Timer Filament', 'Imperative'],
    summary:
      'Compact status pill with a pulsing filament pin, countdown progress arc, semantic variants, bottom-center/bottom-left placement, and a singleton Snackbar facade.',
    usageNotes: [
      'Call Snackbar.show({ message, variant, duration, size }) from anywhere in your app to push a singleton status bar to the viewport.',
      'Pass inline on <UiSnackbar inline open /> when embedding a static status banner inside a card or playground.',
      'Set duration={0} to keep critical feedback visible until dismissed manually or via Snackbar.dismiss().',
    ],
    basicDemo: {
      id: 'snackbar-basic',
      title: 'Inline specimen + singleton Snackbar API triggers',
      description: 'Compare an inline static pill against live bottom-viewport notifications dispatched via Snackbar.show().',
      caption: 'Live Snackbar facade calls & inline <UiSnackbar>',
      stretch: true,
      snippets: {
        react: `import { Snackbar, UiButton } from 'silica-ui/react';

export function SaveAction() {
  return (
    <UiButton
      variant="primary"
      onUiClick={() =>
        Snackbar.show({
          message: 'Workspace build completed cleanly.',
          variant: 'success',
          duration: 4000,
        })
      }
    >
      Trigger Snackbar
    </UiButton>
  );
}`,
        html: `<ui-snackbar inline open variant="info" duration="0" message="Workspace ready."></ui-snackbar>`,
      },
      render: () => <SnackbarLiveDemo />,
    },
    variantsDemo: {
      id: 'snackbar-variants',
      title: 'Semantic variants (info, success, warning, error)',
      description: 'Each variant pairs its chromatic filament indicator and semantic surface contour.',
      caption: 'All four snackbar variants rendered inline',
      stretch: true,
      snippets: {
        react: `<UiSnackbar inline open duration={0} variant="info" message="Syncing metadata" />
<UiSnackbar inline open duration={0} variant="success" message="Tokens compiled" />
<UiSnackbar inline open duration={0} variant="warning" message="Check contrast ratio" />
<UiSnackbar inline open duration={0} variant="error" message="Build failed on line 42" />`,
        html: `<ui-snackbar inline open duration="0" variant="success" message="Tokens compiled"></ui-snackbar>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 460 }}>
          <UiSnackbar inline open duration={0} variant="info" message="Info: Syncing design tokens from root." />
          <UiSnackbar inline open duration={0} variant="success" message="Success: Production bundle compiled." />
          <UiSnackbar inline open duration={0} variant="warning" message="Warning: Custom --accent token deprecated." />
          <UiSnackbar inline open duration={0} variant="error" message="Error: Missing required aria-label." />
        </div>
      ),
    },
    sizesDemo: {
      id: 'snackbar-sizes',
      title: 'Size scales (sm, md, lg)',
      description: 'Scales compact single-line telemetry pills up to roomier confirmation banners.',
      caption: 'sm, md, and lg inline snackbars',
      stretch: true,
      snippets: {
        react: `<UiSnackbar inline open duration={0} size="sm" message="Small snackbar (sm)" />
<UiSnackbar inline open duration={0} size="md" message="Medium snackbar (md)" />
<UiSnackbar inline open duration={0} size="lg" message="Large snackbar (lg)" />`,
        html: `<ui-snackbar inline open size="sm" message="Small snackbar"></ui-snackbar>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 460 }}>
          <UiSnackbar inline open duration={0} size="sm" message="Small snackbar (sm)" />
          <UiSnackbar inline open duration={0} size="md" message="Medium snackbar (md)" />
          <UiSnackbar inline open duration={0} size="lg" message="Large snackbar (lg)" />
        </div>
      ),
    },
    statesDemo: {
      id: 'snackbar-states',
      title: 'Persistent (duration=0) vs timed auto-dismiss',
      description: 'Duration > 0 renders an animated countdown timer arc along the pill until expiry or hover pause.',
      caption: 'Timed snackbar countdown trigger',
      snippets: {
        react: `<UiButton onUiClick={() => Snackbar.show({ message: 'Closes in 3s', variant: 'info', duration: 3000 })}>
  3-Second Timed Snackbar
</UiButton>`,
        html: `<button onclick="Snackbar.show({ message: 'Closes in 3s', duration: 3000 })">Show</button>`,
      },
      render: () => (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <UiButton
            size="sm"
            variant="secondary"
            onUiClick={() =>
              Snackbar.show({
                message: 'Auto-dismissing in 3 seconds (hover to pause)...',
                variant: 'info',
                duration: 3000,
              })
            }
          >
            Dispatch 3s Timed Snackbar
          </UiButton>
          <UiButton
            size="sm"
            variant="danger"
            onUiClick={() =>
              Snackbar.show({
                message: 'Persistent alert: dismiss manually.',
                variant: 'error',
                duration: 0,
              })
            }
          >
            Dispatch Persistent Alert
          </UiButton>
        </div>
      ),
    },
    playground: {
      defaults: {
        variant: 'info',
        size: 'md',
        message: 'Silica UI components updated cleanly.',
        position: 'bottom-center',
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
            { value: 'sm', label: 'sm' },
            { value: 'md', label: 'md' },
            { value: 'lg', label: 'lg' },
          ],
        },
        {
          key: 'position',
          label: 'Position',
          type: 'select',
          options: [
            { value: 'bottom-center', label: 'bottom-center' },
            { value: 'bottom-left', label: 'bottom-left' },
          ],
        },
        { key: 'message', label: 'Message', type: 'text' },
      ],
      stretch: true,
      render: (v, logEvent) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', alignItems: 'center' }}>
          <UiSnackbar
            inline
            open
            duration={0}
            variant={v.variant as 'info' | 'success' | 'warning' | 'error'}
            size={v.size as 'sm' | 'md' | 'lg'}
            position={v.position as 'bottom-center' | 'bottom-left'}
            message={String(v.message)}
            onUiSnackbarDismiss={(e) => logEvent('ui-snackbar-dismiss', e.detail)}
          />
          <UiButton
            size="sm"
            variant="primary"
            onUiClick={() => {
              Snackbar.configure({ position: v.position as 'bottom-center' | 'bottom-left' });
              Snackbar.show({
                message: String(v.message),
                variant: v.variant as 'info' | 'success' | 'warning' | 'error',
                size: v.size as 'sm' | 'md' | 'lg',
                duration: 4200,
              });
              logEvent('Snackbar.show', { variant: v.variant, position: v.position });
            }}
          >
            Test Floating Snackbar ({String(v.position)})
          </UiButton>
        </div>
      ),
      snippets: {
        react: (v) =>
          `Snackbar.configure({ position: '${v.position}' });\nSnackbar.show({\n  message: '${v.message}',\n  variant: '${v.variant}',\n  size: '${v.size}',\n  duration: 4200,\n});`,
        html: (v) =>
          `<ui-snackbar inline open variant="${v.variant}" size="${v.size}" position="${v.position}" message="${v.message}"></ui-snackbar>`,
        vue: (v) =>
          `Snackbar.show({ message: '${v.message}', variant: '${v.variant}', size: '${v.size}' });`,
        angular: (v) =>
          `Snackbar.show({ message: '${v.message}', variant: '${v.variant}', size: '${v.size}' });`,
      },
    },
    propsApi: [
      { name: 'variant', type: "'info' | 'success' | 'warning' | 'error'", defaultValue: "'info'", description: 'Sets filament dot and perimeter status tint.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Controls pill padding and message scale.' },
      { name: 'position', type: "'bottom-center' | 'bottom-left'", defaultValue: "'bottom-center'", description: 'Viewport anchor when non-inline.' },
      { name: 'message / duration / open / inline', type: 'string / number / boolean', defaultValue: "'' / 5000 / false", description: 'Text payload, auto-hide ms (0 disables), open visibility, or static layout embedding.' },
    ],
    eventsApi: [
      { name: 'ui-snackbar-open (onUiSnackbarOpen)', payload: '{ variant, message, duration }', description: 'Emitted when snackbar mounts/opens.' },
      { name: 'ui-snackbar-replace (onUiSnackbarReplace)', payload: '{ variant, message, duration }', description: 'Emitted when singleton Snackbar replaces active text.' },
      { name: 'ui-snackbar-dismiss (onUiSnackbarDismiss)', payload: '{ variant, message, reason }', description: 'Emitted after timeout, close button, or Snackbar.dismiss().' },
    ],
    methodsApi: [
      { name: 'Snackbar.show(opts)', signature: 'Snackbar.show({ message, variant, duration, size }): UiSnackbar', description: 'Imperatively updates or creates the viewport singleton pill.' },
      { name: 'Snackbar.configure(opts) / Snackbar.dismiss()', signature: 'Snackbar.configure({ position, size }): void', description: 'Configures singleton placement defaults or dismisses active pill.' },
    ],
    partsAndTokensApi: [
      { name: 'chassis / left / filament / message / right / close / timer', kind: 'csspart', description: 'Customize floating frame, filament dot, countdown ring, and close control.' },
    ],
    a11yGuidelines: [
      'Error variants use role="alert" (assertive), while info/success/warning announce via polite status regions.',
      'Auto-dismiss countdown pauses cleanly on pointer hover and keyboard focus.',
    ],
    customizationDemo: {
      id: 'snackbar-custom',
      title: 'Left-anchored bottom-left placement',
      description: 'Configure Snackbar.configure({ position: "bottom-left" }) for side-rail apps.',
      caption: 'Inline specimen paired with bottom-left live trigger',
      snippets: {
        react: `Snackbar.configure({ position: 'bottom-left' });
Snackbar.show({ message: 'Saved draft locally', variant: 'info' });`,
        html: `<ui-snackbar position="bottom-left" variant="info" message="Saved draft"></ui-snackbar>`,
      },
      render: () => (
        <UiButton
          size="sm"
          variant="secondary"
          onUiClick={() => {
            Snackbar.configure({ position: 'bottom-left' });
            Snackbar.show({ message: 'Bottom-left placement active.', variant: 'info', duration: 3500 });
          }}
        >
          Preview bottom-left Snackbar
        </UiButton>
      ),
    },
    bestPractices: {
      dos: [
        'Use Snackbar for short, single-line confirmations like "Copied to clipboard" or "Settings saved".',
        'Use inline when embedding persistent status strips inside layouts.',
      ],
      donts: [
        'Do not stack multi-paragraph descriptions inside Snackbar; use Toast instead.',
      ],
    },
  },
  {
    id: 'toast',
    name: 'Toast',
    tag: 'ui-toast',
    subElements: ['ui-toast-stack'],
    reactExports: ['UiToast', 'UiToastStack', 'Toast'],
    subpathImport: 'silica-ui/toast',
    category: 'Feedback',
    badges: ['Deck Stack', 'Promise Morph', 'Contour Edge'],
    summary:
      'Stacked card notification blade with deck/expanded stack modes, action slot, countdown filament timer, semantic variants, and Promise lifecycle morphing via Toast.promise().',
    usageNotes: [
      'Use Toast.show({ title, description, variant, duration, size }) for immediate notifications, and Toast.dismissAll() to clear the deck.',
      'Call Toast.promise(promise, { pending, resolved, error }) to morph a single pending blade directly into success or error feedback.',
      'Call Toast.configure({ position, mode }) to anchor the shared deck at top-right, bottom-right, top-center, or bottom-left.',
    ],
    basicDemo: {
      id: 'toast-basic',
      title: 'Inline Toast specimen + Toast.show() & Toast.promise()',
      description: 'Trigger floating deck toasts or inspect an async lifecycle morph in real time.',
      caption: 'Live Toast facade actions with static inline preview',
      stretch: true,
      snippets: {
        react: `import { Toast, UiButton } from 'silica-ui/react';

export function SyncControls() {
  const runSync = () =>
    Toast.promise(new Promise((r) => setTimeout(r, 1100)), {
      pending: { title: 'Verifying elements', description: 'Checking registry...' },
      resolved: { title: '22 elements registered', description: 'Ready.' },
      error: { title: 'Verification failed', description: 'Check logs.' },
    });

  return <UiButton variant="primary" onUiClick={runSync}>Run Toast.promise()</UiButton>;
}`,
        html: `<ui-toast inline variant="success" duration="0" title="Saved" description="Ready."></ui-toast>`,
      },
      render: () => <ToastLiveDemo />,
    },
    variantsDemo: {
      id: 'toast-variants',
      title: 'All five Toast variants (info, success, warning, error, pending)',
      description: 'Includes a dedicated pending state with animated spin indicator for async operations.',
      caption: 'Inline Toast variant comparison',
      stretch: true,
      snippets: {
        react: `<UiToast inline duration={0} variant="info" title="Info" description="Registry loaded." />
<UiToast inline duration={0} variant="success" title="Success" description="All checks green." />
<UiToast inline duration={0} variant="warning" title="Warning" description="Rate limit near 85%." />
<UiToast inline duration={0} variant="error" title="Error" description="Connection refused." />
<UiToast inline duration={0} variant="pending" title="Deploying" description="Streaming assets..." />`,
        html: `<ui-toast inline variant="pending" title="Deploying" description="Streaming assets..."></ui-toast>`,
      },
      render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, width: '100%' }}>
          <UiToast inline duration={0} variant="info" title="Info" description="Registry indexed 22 elements." />
          <UiToast inline duration={0} variant="success" title="Success" description="Production Vite bundle emitted." />
          <UiToast inline duration={0} variant="warning" title="Warning" description="CSS fallback enabled for Safari." />
          <UiToast inline duration={0} variant="error" title="Error" description="Upstream schema mismatch." />
          <UiToast inline duration={0} variant="pending" title="Pending" description="Building type declarations..." />
        </div>
      ),
    },
    sizesDemo: {
      id: 'toast-sizes',
      title: 'Toast card sizes (sm, md, lg)',
      description: 'Scale typography and padding from compact corner notifications to rich actionable alerts.',
      caption: 'sm, md, and lg inline toast blades',
      stretch: true,
      snippets: {
        react: `<UiToast inline duration={0} size="sm" title="Small (sm)" description="Compact alert." />
<UiToast inline duration={0} size="md" title="Medium (md)" description="Default density." />
<UiToast inline duration={0} size="lg" title="Large (lg)" description="Spacious action blade." />`,
        html: `<ui-toast inline size="sm" title="Small" description="Compact alert."></ui-toast>`,
      },
      render: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 440 }}>
          <UiToast inline duration={0} size="sm" title="Small (sm)" description="Compact notification density." />
          <UiToast inline duration={0} size="md" title="Medium (md)" description="Balanced card notification layout." />
          <UiToast inline duration={0} size="lg" title="Large (lg)" description="Spacious blade for release summaries." />
        </div>
      ),
    },
    statesDemo: {
      id: 'toast-states',
      title: 'Action slot, non-dismissible & stack mode controls',
      description: 'Embed action buttons cleanly with slot="action" or toggle deck vs expanded stack modes.',
      caption: 'Toast with embedded Undo action button',
      stretch: true,
      snippets: {
        react: `<UiToast inline duration={0} variant="warning" title="Token Removed" description="--custom-glow was deleted." dismissible={false}>
  <UiButton slot="action" size="sm" variant="secondary">Undo</UiButton>
</UiToast>`,
        html: `<ui-toast inline variant="warning" title="Removed"><ui-button slot="action" size="sm">Undo</ui-button></ui-toast>`,
      },
      render: () => (
        <div style={{ width: '100%', maxWidth: 440 }}>
          <UiToast
            inline
            duration={0}
            variant="warning"
            title="Token Removed"
            description="Inline action slot sits cleanly inside the card."
            dismissible={false}
          >
            <UiButton
              slot="action"
              size="sm"
              variant="secondary"
              onUiClick={() => Toast.show({ title: 'Undo restored', variant: 'info' })}
            >
              Undo
            </UiButton>
          </UiToast>
        </div>
      ),
    },
    playground: {
      defaults: {
        variant: 'success',
        size: 'md',
        title: 'Deployment Live',
        description: 'silica-ui v0.1.2 edge preview updated cleanly.',
        position: 'top-right',
        mode: 'deck',
        dismissible: true,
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
          label: 'Stack Position',
          type: 'select',
          options: [
            { value: 'top-right', label: 'top-right' },
            { value: 'bottom-right', label: 'bottom-right' },
            { value: 'top-center', label: 'top-center' },
            { value: 'bottom-left', label: 'bottom-left' },
          ],
        },
        {
          key: 'mode',
          label: 'Stack Mode',
          type: 'select',
          options: [
            { value: 'deck', label: 'deck' },
            { value: 'expanded', label: 'expanded' },
          ],
        },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'description', label: 'Description', type: 'text' },
        { key: 'dismissible', label: 'Dismissible', type: 'toggle' },
      ],
      stretch: true,
      render: (v, logEvent) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', alignItems: 'center' }}>
          <div style={{ width: '100%', maxWidth: 420 }}>
            <UiToast
              inline
              duration={0}
              variant={v.variant as 'info' | 'success' | 'warning' | 'error' | 'pending'}
              size={v.size as 'sm' | 'md' | 'lg'}
              title={String(v.title)}
              description={String(v.description)}
              dismissible={Boolean(v.dismissible)}
              onUiToastDismiss={(e) => logEvent('ui-toast-dismiss', e.detail)}
            />
          </div>
          <UiButton
            size="sm"
            variant="primary"
            onUiClick={() => {
              Toast.configure({
                position: v.position as 'top-right' | 'bottom-right' | 'top-center' | 'bottom-left',
                mode: v.mode as 'deck' | 'expanded',
              });
              Toast.show({
                title: String(v.title),
                description: String(v.description),
                variant: v.variant as 'info' | 'success' | 'warning' | 'error' | 'pending',
                size: v.size as 'sm' | 'md' | 'lg',
                dismissible: Boolean(v.dismissible),
              });
              logEvent('Toast.show', { variant: v.variant, position: v.position, mode: v.mode });
            }}
          >
            Push to Live Stack ({String(v.position)}, {String(v.mode)})
          </UiButton>
        </div>
      ),
      snippets: {
        react: (v) =>
          `Toast.configure({ position: '${v.position}', mode: '${v.mode}' });\nToast.show({\n  title: '${v.title}',\n  description: '${v.description}',\n  variant: '${v.variant}',\n  size: '${v.size}',\n  dismissible: ${Boolean(v.dismissible)},\n});`,
        html: (v) =>
          `<ui-toast inline variant="${v.variant}" size="${v.size}" title="${v.title}" description="${v.description}"></ui-toast>`,
        vue: (v) =>
          `Toast.show({ title: '${v.title}', description: '${v.description}', variant: '${v.variant}' });`,
        angular: (v) =>
          `Toast.show({ title: '${v.title}', description: '${v.description}', variant: '${v.variant}' });`,
      },
    },
    propsApi: [
      { name: 'variant (UiToast)', type: "'info' | 'success' | 'warning' | 'error' | 'pending'", defaultValue: "'info'", description: 'Controls accent pin, status icon, and perimeter rim tint.' },
      { name: 'title / description', type: 'string', defaultValue: "''", description: 'Headline and optional supporting detail text.' },
      { name: 'size / duration / dismissible / inline', type: "'sm' | 'md' | 'lg' / number / boolean", defaultValue: "'md' / 5200 / true / false", description: 'Scale, auto-close timeout (0 disables), close button visibility, and static layout mode.' },
      { name: 'position / mode (UiToastStack)', type: "'top-right' | 'bottom-right' | 'top-center' | 'bottom-left' / 'deck' | 'expanded'", defaultValue: "'top-right' / 'deck'", description: 'Viewport stack anchor and stacked depth vs expanded list layout.' },
    ],
    eventsApi: [
      { name: 'ui-toast-open (onUiToastOpen)', payload: '{ variant, title, description }', description: 'Emitted when a toast enters the stack.' },
      { name: 'ui-toast-morph (onUiToastMorph)', payload: '{ variant, title, description }', description: 'Emitted when Toast.promise() or morph() transitions the toast state.' },
      { name: 'ui-toast-dismiss (onUiToastDismiss)', payload: '{ reason }', description: 'Emitted upon timeout, close button, or dismissAll().' },
    ],
    methodsApi: [
      { name: 'Toast.show(opts) / Toast.promise(asyncFn, states)', signature: 'Toast.promise(promiseOrFn, { pending, resolved, error }): UiToast', description: 'Creates notifications or binds an async promise to a single morphing toast blade.' },
      { name: 'Toast.configure(opts) / Toast.dismissAll()', signature: 'Toast.configure({ position, mode }): void', description: 'Updates shared stack position/mode or clears all visible blades.' },
    ],
    partsAndTokensApi: [
      { name: 'action / default (UiToast)', kind: 'slot', description: 'Inline action control slot alongside optional rich body content.' },
      { name: 'blade / timer / pin / body / title / description / close', kind: 'csspart', description: 'Shadow DOM targets for styling toast cards and countdown bars.' },
      { name: 'stage (UiToastStack)', kind: 'csspart', description: 'The viewport stack container.' },
    ],
    a11yGuidelines: [
      'Uses polite status announcements for info/success and assertive alerts for error states.',
      'Hovering over a stacked deck pauses countdown timers on every blade in the stack so users can inspect or click actions comfortably.',
    ],
    customizationDemo: {
      id: 'toast-custom',
      title: 'Expanded deck stack inspection',
      description: 'Configure Toast.configure({ mode: "expanded" }) to fan blades out with vertical gaps instead of overlapping deck cards.',
      caption: 'Switch between stacked deck and expanded mode',
      snippets: {
        react: `Toast.configure({ position: 'bottom-right', mode: 'expanded' });
Toast.show({ title: 'First job ready', variant: 'info' });
Toast.show({ title: 'Second job ready', variant: 'success' });`,
        html: `<ui-toast-stack position="bottom-right" mode="expanded"></ui-toast-stack>`,
      },
      render: () => (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <UiButton
            size="sm"
            variant="secondary"
            onUiClick={() => {
              Toast.configure({ position: 'bottom-right', mode: 'expanded' });
              Toast.show({ title: 'Expanded stack #1', description: 'Fanned out vertically.', variant: 'info' });
              Toast.show({ title: 'Expanded stack #2', description: 'Zero overlap between blades.', variant: 'success' });
            }}
          >
            Preview Expanded Stack
          </UiButton>
          <UiButton
            size="sm"
            variant="ghost"
            onUiClick={() => {
              Toast.configure({ position: 'top-right', mode: 'deck' });
              Toast.dismissAll();
            }}
          >
            Reset to Deck
          </UiButton>
        </div>
      ),
    },
    bestPractices: {
      dos: [
        'Use Toast.promise() for network mutations so the user watches one card smoothly morph from pending -> success/error.',
        'Always call Toast.show({ ... }) or Toast.promise(...) rather than inventing shorthand helpers.',
      ],
      donts: [
        'Do not block important interactive workflows behind auto-expiring toasts without setting duration={0} or an inline banner.',
      ],
    },
  },
];
