// Composed dialog content shared by the component documentation and application examples.
export const dialogStyles = {
  layout: 'display:grid;gap:18px;min-width:0;color:var(--sil-text)',
  header: 'display:grid;gap:6px',
  title: 'margin:0;font-size:20px;font-weight:600;letter-spacing:-.025em;line-height:1.3',
  description: 'margin:0;color:var(--sil-muted);font-size:13px;line-height:1.6',
  panel: 'display:grid;gap:12px;min-width:0;padding:14px;border:1px solid var(--sil-line);border-radius:var(--sil-radius-card);background:var(--sil-surface)',
  row: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap',
  identity: 'display:flex;align-items:center;gap:10px;min-width:0',
  actions: 'display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;border-top:1px solid var(--sil-line);padding-top:14px',
};

export function dialogDetails(rows: [string, string][]) {
  return `<dl style="display:grid;gap:10px;margin:0">
    ${rows.map(([label, value]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:baseline;font-size:13px">
      <dt style="color:var(--sil-muted)">${label}</dt>
      <dd style="margin:0;text-align:end;overflow-wrap:anywhere;font-weight:500;color:var(--sil-text)">${value}</dd>
    </div>`).join('\n')}
  </dl>`;
}

export const dialogDefaultMarkup = `<sil-button data-preview-action="show" data-preview-target="sil-dialog">Open dialog</sil-button>
<sil-dialog size="md" placement="center" label="Save workspace changes?">
  <div style="${dialogStyles.layout}">
    <div style="${dialogStyles.header}">
      <h3 style="${dialogStyles.title}">Save workspace changes?</h3>
      <p style="${dialogStyles.description}">Review the updated preferences before applying them to your team's workspace.</p>
    </div>
    <div style="${dialogStyles.panel}">
      <div style="${dialogStyles.row}">
        <div style="${dialogStyles.identity}">
          <sil-avatar size="sm" name="Studio North"></sil-avatar>
          <div><strong>Studio North</strong><p style="${dialogStyles.description}">Workspace settings</p></div>
        </div>
        <sil-badge variant="warning">Unsaved</sil-badge>
      </div>
      ${dialogDetails([['Workspace name','Studio North'], ['Primary region','Europe – Frankfurt'], ['Project visibility','Workspace members']])}
    </div>
    <p style="${dialogStyles.description}">These preferences apply to everyone with access to Studio North.</p>
    <div style="${dialogStyles.actions}">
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
  <div style="${dialogStyles.layout}">
    <div style="${dialogStyles.header}">
      <h3 style="${dialogStyles.title}">Confirm permission change</h3>
      <p style="${dialogStyles.description}">Review the new level of access for this workspace member.</p>
    </div>
    <div style="${dialogStyles.panel}">
      <div style="${dialogStyles.identity}">
        <sil-avatar size="sm" name="Maya Patel"></sil-avatar>
        <div><strong>Maya Patel</strong><p style="${dialogStyles.description}">maya@studionorth.co</p></div>
      </div>
      ${dialogDetails([['Current role','Member'], ['New role','Administrator'], ['Workspace','Studio North']])}
    </div>
    <sil-alert variant="warning" title="Administrator access" description="Maya will be able to manage members and update organization settings."></sil-alert>
    <div style="${dialogStyles.actions}">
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
  <div style="${dialogStyles.layout}">
    <div style="${dialogStyles.header}">
      <h3 style="${dialogStyles.title}">Project details</h3>
      <p style="${dialogStyles.description}">Review the current release and team assigned to the Design System project.</p>
    </div>
    <div style="${dialogStyles.panel}">
      <div style="${dialogStyles.row}">
        <div style="${dialogStyles.identity}"><sil-icon name="folder" tile></sil-icon><div><strong>Design System</strong><p style="${dialogStyles.description}">Studio North / Projects</p></div></div>
        <sil-badge variant="info">In progress</sil-badge>
      </div>
      ${dialogDetails([['Release','v1.1.1'], ['Owner','Olivia Chen'], ['Target date','24 December'], ['Environment','Staging']])}
      <sil-progress value="76" label="Release readiness" show-value></sil-progress>
    </div>
    <div style="${dialogStyles.row}">
      <div><strong>Assigned team</strong><p style="${dialogStyles.description}">Design and engineering</p></div>
      <sil-avatar-group><sil-avatar name="Olivia Chen"></sil-avatar><sil-avatar name="Alex Morgan"></sil-avatar><sil-avatar name="Maya Patel"></sil-avatar></sil-avatar-group>
    </div>
    <div style="${dialogStyles.actions}"><sil-button variant="accent" size="sm" data-modal-close="done">Done</sil-button></div>
  </div>
</sil-dialog>`,
  },
  {
    title: 'Multiple views',
    markup: `<sil-button data-preview-action="show" data-preview-target="sil-dialog">Open review</sil-button>
<sil-dialog size="md" view="summary" label="Review deployment">
  <sil-dialog-view name="summary">
    <div style="${dialogStyles.layout}">
      <div style="${dialogStyles.header}">
        <h3 style="${dialogStyles.title}">Review deployment</h3>
        <p style="${dialogStyles.description}">Check the release details and verification status before publishing.</p>
      </div>
      <div style="${dialogStyles.panel}">
        <div style="${dialogStyles.row}"><strong>Design System v1.1.1</strong><sil-badge variant="success">Checks passed</sil-badge></div>
        ${dialogDetails([['Environment','Production'], ['Region','Europe – Frankfurt'], ['Source','release/1.1.1']])}
        <sil-progress value="100" label="Verification complete" show-value></sil-progress>
      </div>
      <div style="${dialogStyles.actions}">
        <sil-button size="sm" variant="secondary" data-modal-close="cancel">Cancel</sil-button>
        <sil-button size="sm" variant="accent" data-modal-view="confirm">Continue</sil-button>
      </div>
    </div>
  </sil-dialog-view>
  <sil-dialog-view name="confirm">
    <div style="${dialogStyles.layout}">
      <div style="${dialogStyles.header}">
        <h3 style="${dialogStyles.title}">Confirm release</h3>
        <p style="${dialogStyles.description}">The new version will be available to all customers once deployment completes.</p>
      </div>
      <div style="${dialogStyles.panel}">
        ${dialogDetails([['Release','v1.1.1'], ['Destination','Production'], ['Rollback','Previous stable release']])}
      </div>
      <sil-alert variant="info" title="Ready to deploy" description="Build verification and health checks have completed successfully."></sil-alert>
      <div style="${dialogStyles.actions}">
        <sil-button size="sm" variant="secondary" data-modal-view="summary">Back</sil-button>
        <sil-button size="sm" variant="accent" data-modal-close="confirm" data-preview-action="notify" data-preview-target="sil-toast-stack" data-preview-message="Deployment queued">Confirm release</sil-button>
      </div>
    </div>
  </sil-dialog-view>
</sil-dialog>
<sil-toast-stack position="bottom-right"></sil-toast-stack>`,
  },
];

