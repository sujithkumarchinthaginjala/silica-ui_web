import { PACKAGE_INFO } from '../constants/packageInfo';

// Composed dialog content shared by the component documentation and application examples.
// Uses Silica UI modular layout & utility bundle classes (silica-ui/all.css).
export const dialogClasses = {
  layout: 'sil-stack sil-gap-4 sil-text',
  header: 'sil-stack sil-gap-1',
  title: 'sil-heading',
  description: 'sil-subheading sil-text-sm sil-m-0',
  panel: 'sil-card-matte sil-stack sil-gap-3',
  row: 'sil-split sil-gap-3',
  identity: 'sil-row sil-gap-3 sil-nowrap',
  actions: 'sil-row sil-justify-end sil-gap-2 sil-border-t sil-pt-4',
};

export function dialogDetails(rows: [string, string][]) {
  return `<dl class="sil-stack sil-gap-2 sil-m-0">
    ${rows.map(([label, value]) => `<div class="sil-grid sil-cols-2 sil-gap-3 sil-items-baseline sil-text-sm">
      <dt class="sil-muted">${label}</dt>
      <dd class="sil-m-0 sil-text-right sil-break-words sil-font-medium sil-text">${value}</dd>
    </div>`).join('\n')}
  </dl>`;
}

export const dialogDefaultMarkup = `<sil-button data-preview-action="show" data-preview-target="sil-dialog">Open dialog</sil-button>
<sil-dialog size="md" placement="center" label="Save workspace changes?">
  <div class="${dialogClasses.layout}">
    <div class="${dialogClasses.header}">
      <h3 class="${dialogClasses.title}">Save workspace changes?</h3>
      <p class="${dialogClasses.description}">Review the updated preferences before applying them to your team's workspace.</p>
    </div>
    <div class="${dialogClasses.panel}">
      <div class="${dialogClasses.row}">
        <div class="${dialogClasses.identity}">
          <sil-avatar name="Studio North"></sil-avatar>
          <div><strong>Studio North</strong><p class="${dialogClasses.description}">Workspace settings</p></div>
        </div>
        <sil-badge variant="warning">Unsaved</sil-badge>
      </div>
      ${dialogDetails([['Workspace name', 'Studio North'], ['Primary region', 'Europe – Frankfurt'], ['Project visibility', 'Workspace members']])}
    </div>
    <p class="${dialogClasses.description}">These preferences apply to everyone with access to Studio North.</p>
    <div class="${dialogClasses.actions}">
      <sil-button size="sm" variant="secondary" data-modal-close="cancel">Cancel</sil-button>
      <sil-button size="sm" variant="accent" data-modal-close="save" data-preview-action="notify" data-preview-target="sil-toast-stack" data-preview-message="Workspace changes saved">Save changes</sil-button>
    </div>
  </div>
</sil-dialog>
<sil-toast-stack position="bottom-right"></sil-toast-stack>`;

export const dialogAdditionalExamples = [
  {
    title: 'Persistent dialog',
    markup: `<sil-button data-preview-action="show" data-preview-target="sil-dialog">Open confirmation</sil-button>
<sil-dialog size="md" persistent tone="warning" label="Confirm permission change">
  <div class="${dialogClasses.layout}">
    <div class="${dialogClasses.header}">
      <h3 class="${dialogClasses.title}">Confirm permission change</h3>
      <p class="${dialogClasses.description}">Review the new level of access for this workspace member.</p>
    </div>
    <div class="${dialogClasses.panel}">
      <div class="${dialogClasses.identity}">
        <sil-avatar name="Maya Patel"></sil-avatar>
        <div><strong>Maya Patel</strong><p class="${dialogClasses.description}">maya&#64;studionorth.co</p></div>
      </div>
      ${dialogDetails([['Current role', 'Member'], ['New role', 'Administrator'], ['Workspace', 'Studio North']])}
    </div>
    <sil-alert variant="warning" title="Administrator access" description="Maya will be able to manage members and update organization settings."></sil-alert>
    <div class="${dialogClasses.actions}">
      <sil-button size="sm" variant="secondary" data-modal-close="cancel">Cancel</sil-button>
      <sil-button size="sm" variant="accent" data-modal-close="confirm" data-preview-action="notify" data-preview-target="sil-toast-stack" data-preview-message="Member role updated">Confirm change</sil-button>
    </div>
  </div>
</sil-dialog>
<sil-toast-stack position="bottom-right"></sil-toast-stack>`,
  },
  {
    title: 'Sheet placement',
    markup: `<sil-button data-preview-action="show" data-preview-target="sil-dialog">Open sheet</sil-button>
<sil-dialog placement="sheet" size="lg" label="Project details">
  <div class="${dialogClasses.layout}">
    <div class="${dialogClasses.header}">
      <h3 class="${dialogClasses.title}">Project details</h3>
      <p class="${dialogClasses.description}">Review the current release and team assigned to the Design System project.</p>
    </div>
    <div class="${dialogClasses.panel}">
      <div class="${dialogClasses.row}">
        <div class="${dialogClasses.identity}"><sil-icon name="folder" tile></sil-icon><div><strong>Design System</strong><p class="${dialogClasses.description}">Studio North / Projects</p></div></div>
        <sil-badge variant="info">In progress</sil-badge>
      </div>
      ${dialogDetails([['Release', 'v' + PACKAGE_INFO.version], ['Owner', 'Olivia Chen'], ['Target date', '24 December'], ['Environment', 'Staging']])}
      <sil-progress value="76" label="Release readiness" show-value></sil-progress>
    </div>
    <div class="${dialogClasses.row}">
      <div><strong>Assigned team</strong><p class="${dialogClasses.description}">Design and engineering</p></div>
      <sil-avatar-group><sil-avatar name="Olivia Chen"></sil-avatar><sil-avatar name="Alex Morgan"></sil-avatar><sil-avatar name="Maya Patel"></sil-avatar></sil-avatar-group>
    </div>
    <div class="${dialogClasses.actions}"><sil-button variant="accent" size="sm" data-modal-close="done">Done</sil-button></div>
  </div>
</sil-dialog>`,
  },
  {
    title: 'Multiple views',
    markup: `<sil-button data-preview-action="show" data-preview-target="sil-dialog">Open review</sil-button>
<sil-dialog size="md" view="summary" label="Review deployment">
  <sil-dialog-view name="summary">
    <div class="${dialogClasses.layout}">
      <div class="${dialogClasses.header}">
        <h3 class="${dialogClasses.title}">Review deployment</h3>
        <p class="${dialogClasses.description}">Check the release details and verification status before publishing.</p>
      </div>
      <div class="${dialogClasses.panel}">
        <div class="${dialogClasses.row}"><strong>Design System v${PACKAGE_INFO.version}</strong><sil-badge variant="success">Checks passed</sil-badge></div>
        ${dialogDetails([['Environment', 'Production'], ['Region', 'Europe – Frankfurt'], ['Source', 'release/' + PACKAGE_INFO.version]])}
        <sil-progress value="100" label="Verification complete" show-value></sil-progress>
      </div>
      <div class="${dialogClasses.actions}">
        <sil-button size="sm" variant="secondary" data-modal-close="cancel">Cancel</sil-button>
        <sil-button size="sm" variant="accent" data-modal-view="confirm">Continue</sil-button>
      </div>
    </div>
  </sil-dialog-view>
  <sil-dialog-view name="confirm">
    <div class="${dialogClasses.layout}">
      <div class="${dialogClasses.header}">
        <h3 class="${dialogClasses.title}">Confirm release</h3>
        <p class="${dialogClasses.description}">The new version will be available to all customers once deployment completes.</p>
      </div>
      <div class="${dialogClasses.panel}">
        ${dialogDetails([['Release', 'v' + PACKAGE_INFO.version], ['Destination', 'Production'], ['Rollback', 'Previous stable release']])}
      </div>
      <sil-alert variant="info" title="Ready to deploy" description="Build verification and health checks have completed successfully."></sil-alert>
      <div class="${dialogClasses.actions}">
        <sil-button size="sm" variant="secondary" data-modal-view="summary">Back</sil-button>
        <sil-button size="sm" variant="accent" data-modal-close="confirm" data-preview-action="notify" data-preview-target="sil-toast-stack" data-preview-message="Deployment queued">Confirm release</sil-button>
      </div>
    </div>
  </sil-dialog-view>
</sil-dialog>
<sil-toast-stack position="bottom-right"></sil-toast-stack>`,
  },
];
