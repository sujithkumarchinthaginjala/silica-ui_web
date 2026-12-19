import type { CatalogExample } from './catalog';
import { dialogStyles, dialogDetails } from './dialogExamples';

export interface WorkflowExample extends CatalogExample {
  id: string;
  components: string[];
}

const grid = 'display:grid;gap:12px;min-width:0';
const columns = (width: number) => `${grid};grid-template-columns:repeat(auto-fit,minmax(min(100%,${width}px),1fr))`;
const row = 'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap';
const surface = 'display:grid;gap:16px;padding:clamp(12px,2cqw,24px);border:1px solid var(--sil-line);border-radius:var(--sil-radius-card);background:var(--sil-canvas);color:var(--sil-text);min-width:0;font-family:var(--sil-font-family-sans)';
const panel = 'display:grid;gap:16px;min-width:0;padding:16px;border:1px solid var(--sil-line);border-radius:var(--sil-radius-card);background:var(--sil-surface)';
const muted = 'color:var(--sil-muted);font-size:12px;line-height:1.5';
const heading = 'font-size:clamp(20px,2.6vw,27px);font-weight:600;letter-spacing:-.035em;margin:0';
const divider = 'border-top:1px solid var(--sil-line);padding-top:16px';
const metric = (label: string, value: string, caption: string, badge: string) => `<sil-card size="sm">
  <div style="${row}"><span style="${muted}">${label}</span><sil-badge variant="success">${badge}</sil-badge></div>
  <div style="font-size:26px;font-weight:600;letter-spacing:-.04em;margin:10px 0 2px">${value}</div>
  <span style="${muted}">${caption}</span>
</sil-card>`;

export const WORKFLOW_EXAMPLES: WorkflowExample[] = [
  {
    id: 'dashboard-table',
    title: 'Analytics dashboard',
    description: 'A SaaS analytics overview with revenue and customer metrics, interactive charts and a searchable customer table.',
    components: ['avatar', 'badge', 'breadcrumb', 'button', 'card', 'line-chart', 'ring-chart', 'progress', 'table', 'toast'],
    markup: `<div style="${surface}">
  <div style="${row};padding-bottom:14px;border-bottom:1px solid var(--sil-line)">
    <div style="display:flex;align-items:center;gap:10px">
      <sil-avatar name="Northstar" tone="accent"></sil-avatar>
      <div><strong>Northstar</strong><div style="${muted}">Analytics workspace</div></div>
    </div>
    <sil-avatar name="Olivia Chen" tone="muted"></sil-avatar>
  </div>
  <div style="${row}">
    <div>
      <sil-breadcrumb aria-label="Dashboard location">
        <sil-breadcrumb-item value="analytics">Analytics</sil-breadcrumb-item>
        <sil-breadcrumb-item current>Overview</sil-breadcrumb-item>
      </sil-breadcrumb>
      <h2 style="${heading};margin-top:8px">Business overview</h2>
      <p style="${muted}">Track growth across your subscription business.</p>
    </div>
    <sil-button size="sm" variant="secondary" data-preview-action="notify-async" data-preview-target="sil-toast-stack" data-preview-message="Preparing analytics report" data-preview-result="Analytics report ready" data-preview-description="Your sample report is ready.">Export report</sil-button>
  </div>
  <div style="${columns(178)}">
    ${metric('Monthly revenue', '$48,250', 'vs. previous month', '+12.4%')}
    ${metric('Active customers', '1,284', 'vs. previous month', '+8.2%')}
    ${metric('Net new subscriptions', '186', 'vs. previous month', '+18.6%')}
  </div>
  <div style="${columns(280)};align-items:start">
    <sil-line-chart title="Revenue trend" unit="USD thousands" series='{"month":{"label":"Month","caption":"Revenue this month","values":[8.25,11,13,16],"labels":["W1","W2","W3","W4"]},"quarter":{"label":"Quarter","caption":"Revenue this quarter","values":[38,43,48.25],"labels":["Feb","Mar","Apr"]}}'></sil-line-chart>
    <div style="${grid};align-content:stretch;grid-template-rows:auto 1fr">
      <sil-ring-chart title="Subscriptions by plan" total-label="Active subscriptions" center-value="1,284" center-caption="CUSTOMERS" segments='[{"label":"Team","valueText":"642","percent":50,"color":"var(--sil-chart-1)"},{"label":"Business","valueText":"385","percent":30,"color":"var(--sil-chart-2)"},{"label":"Starter","valueText":"257","percent":20,"color":"var(--sil-chart-3)"}]'></sil-ring-chart>
      <sil-card size="sm">
        <div style="${row}"><strong>Customer retention</strong><sil-badge variant="success">96.8%</sil-badge></div>
        <sil-progress value="96.8" label="Retention rate"></sil-progress>
      </sil-card>
    </div>
  </div>
  <section style="${panel}">
    <div style="${row}">
      <div><strong>Recent subscriptions</strong><p style="${muted}">Manage customer accounts and their plans.</p></div>
      <sil-badge variant="success">Live</sil-badge>
    </div>
    <sil-table style="width:100%" caption="Customer subscriptions" searchable sortable selectable paginated page-size="4" filter-column="plan"
      columns='[{"key":"customer","label":"Customer"},{"key":"plan","label":"Plan"},{"key":"status","label":"Status"},{"key":"mrr","label":"MRR ($)","numeric":true}]'
      rows='[{"id":1,"customer":"Orbit Studio","plan":"Team","status":"Active","mrr":99},{"id":2,"customer":"Linear Works","plan":"Business","status":"Active","mrr":249},{"id":3,"customer":"Field Notes","plan":"Starter","status":"Trial","mrr":29},{"id":4,"customer":"Goodform","plan":"Team","status":"Active","mrr":99},{"id":5,"customer":"Cedar Labs","plan":"Business","status":"Active","mrr":249},{"id":6,"customer":"Forma","plan":"Starter","status":"Trial","mrr":29}]'>
    </sil-table>
  </section>
  <sil-toast-stack position="bottom-right"></sil-toast-stack>
</div>`,
  },
  {
    id: 'settings-page',
    title: 'SaaS workspace settings',
    description: 'A complete workspace administration screen with editable preferences, subscription details and team management.',
    components: ['avatar', 'badge', 'card', 'input', 'select', 'radio', 'switch', 'button', 'tabs', 'table', 'snackbar'],
    markup: `<div style="${surface}">
  <div style="${row};padding-bottom:14px;border-bottom:1px solid var(--sil-line)">
    <div style="display:flex;gap:10px;align-items:center"><sil-avatar name="Studio North"></sil-avatar><div><strong>Studio North</strong><div style="${muted}">Workspace settings</div></div></div>
    <sil-badge variant="info">Team plan</sil-badge>
  </div>
  <div><h2 style="${heading}">Settings</h2><p style="${muted}">Manage your organization, members and preferences.</p></div>
  <sil-tabs value="general">
    <sil-tab-panel value="general" label="General">
      <div style="${grid};padding-top:8px">
        <section style="${panel}">
          <div><strong>Workspace profile</strong><p style="${muted}">Your workspace identity and default location.</p></div>
          <div style="${columns(350)}">
            <sil-input label="Workspace name" value="Studio North"></sil-input>
            <sil-input label="Workspace URL" value="studio-north"></sil-input>
            <sil-input label="Billing email" type="email" value="billing@studionorth.co"></sil-input>
            <div style="display:grid;gap:6px;align-content:start"><span style="${muted}">Primary region</span>
              <sil-select value="eu" aria-label="Primary region"><option value="eu">Europe — Frankfurt</option><option value="us">US East — Virginia</option><option value="ap">Asia Pacific — Mumbai</option></sil-select>
            </div>
          </div>
        </section>
        <section style="${panel}">
          <strong>Notifications &amp; privacy</strong>
          <div style="${grid}">
            <div style="${row}"><div><strong style="font-size:13px">Product updates</strong><p style="${muted}">Receive news about feature releases.</p></div><sil-switch style="width:auto" checked aria-label="Product updates"></sil-switch></div>
            <div style="${row};${divider}"><div><strong style="font-size:13px">Usage telemetry</strong><p style="${muted}">Share anonymous diagnostic data.</p></div><sil-switch style="width:auto" aria-label="Usage telemetry"></sil-switch></div>
          </div>
          <div style="display:flex;justify-content:flex-end;width:100%">
            <sil-button variant="accent" data-preview-action="notify" data-preview-target="sil-snackbar" data-preview-message="Workspace settings saved">Save changes</sil-button>
          </div>
        </section>
      </div>
    </sil-tab-panel>
    <sil-tab-panel value="members" label="Members">
      <div style="${grid};padding-top:8px">
        <section style="${panel}">
          <div style="${row}"><div><strong>Team members</strong><p style="${muted}">Manage workspace access.</p></div><sil-avatar-group><sil-avatar name="Olivia Chen"></sil-avatar><sil-avatar name="Alex Morgan"></sil-avatar><sil-avatar name="Maya Patel"></sil-avatar></sil-avatar-group></div>
          <sil-table style="width:100%" searchable sortable columns='[{"key":"name","label":"Name"},{"key":"email","label":"Email"},{"key":"role","label":"Role"}]' rows='[{"id":1,"name":"Olivia Chen","email":"olivia@studionorth.co","role":"Owner"},{"id":2,"name":"Alex Morgan","email":"alex@studionorth.co","role":"Admin"},{"id":3,"name":"Maya Patel","email":"maya@studionorth.co","role":"Member"}]'></sil-table>
        </section>
      </div>
    </sil-tab-panel>
    <sil-tab-panel value="billing" label="Billing">
      <div style="${grid};padding-top:8px">
        <sil-card size="sm">
          <div style="${row}"><div><strong>Current subscription</strong><div style="font-size:28px;font-weight:600;margin-top:10px">$99<span style="${muted}"> / month</span></div><p style="${muted}">Includes 10 seats and unlimited projects.</p></div><sil-badge variant="success">Active</sil-badge></div>
        </sil-card>
        <sil-card size="sm">
          <strong slot="header">Choose your plan</strong>
          <sil-radio-group name="plan" label="Subscription plan" value="team"><sil-radio value="starter">Starter — $29/mo</sil-radio><sil-radio value="team">Team — $99/mo</sil-radio><sil-radio value="business">Business — $249/mo</sil-radio></sil-radio-group>
          <div slot="footer"><sil-button variant="accent" data-preview-action="notify" data-preview-target="sil-snackbar" data-preview-message="Subscription preferences saved">Update plan</sil-button></div>
        </sil-card>
      </div>
    </sil-tab-panel>
  </sil-tabs>
  <sil-snackbar></sil-snackbar>
</div>`,
  },
  {
    id: 'profile-onboarding',
    title: 'Organization onboarding',
    description: 'A guided setup journey with organization details, security preferences and a final review.',
    components: ['avatar', 'badge', 'stepper', 'input', 'select', 'switch', 'button', 'toast'],
    markup: `<div style="${surface}">
  <div style="${row};padding-bottom:14px;border-bottom:1px solid var(--sil-line)"><div style="display:flex;gap:10px;align-items:center"><sil-avatar name="Northstar"></sil-avatar><strong>Northstar</strong></div><sil-badge variant="info">Workspace setup</sil-badge></div>
  <div><h2 style="${heading}">Create your organization</h2><p style="${muted}">Set up a shared space for your team in three steps.</p></div>
  <sil-stepper active="0" label="Organization setup">
    <sil-step step-id="org" label="Organization"></sil-step>
    <sil-step step-id="security" label="Security"></sil-step>
    <sil-step step-id="review" label="Review"></sil-step>
    <sil-step-panel step-id="org">
      <div style="${grid}">
        <div><strong>Tell us about your team</strong><p style="${muted}">Start with a name and an address for your workspace.</p></div>
        <div style="${columns(190)}">
          <sil-input label="Organization name" value="Studio North"></sil-input>
          <sil-input label="Organization slug" value="studio-north"></sil-input>
        </div>
        <sil-select value="11-50" aria-label="Team size"><option value="1-10">1–10 employees</option><option value="11-50">11–50 employees</option><option value="51+">51+ employees</option></sil-select>
      </div>
    </sil-step-panel>
    <sil-step-panel step-id="security">
      <div style="${grid}"><strong>Protect your workspace</strong><p style="${muted}">Choose security policies that apply to all members.</p><sil-switch checked>Require two-factor authentication</sil-switch><sil-switch checked>Notify admins of new sign-ins</sil-switch></div>
    </sil-step-panel>
    <sil-step-panel step-id="review">
      <div style="${grid}"><strong>You're ready to start</strong><p style="${muted}">Review your settings and create a workspace for your team.</p>
        <div style="${row}"><sil-badge variant="success">Setup ready</sil-badge><sil-button variant="accent" data-preview-action="notify" data-preview-target="sil-toast-stack" data-preview-message="Organization created">Complete setup</sil-button></div>
      </div>
    </sil-step-panel>
  </sil-stepper>
  <div style="${row}"><sil-button variant="default" data-preview-action="previous" data-preview-target="sil-stepper">Back</sil-button><sil-button variant="accent" data-preview-action="next" data-preview-target="sil-stepper">Continue</sil-button></div>
  <sil-toast-stack position="bottom-right"></sil-toast-stack>
</div>`,
  },
  {
    id: 'form-validation',
    title: 'Project intake form',
    description: 'A realistic package publishing form with required fields, project metadata, license selection and native validation.',
    components: ['badge', 'input', 'textarea', 'radio', 'checkbox', 'button'],
    markup: `<div style="${surface}">
  <div style="${row}"><div><h2 style="${heading}">Publish a package</h2><p style="${muted}">Add a package to your organization registry.</p></div><sil-badge variant="info">Draft</sil-badge></div>
  <form data-preview-form style="${grid};gap:16px">
    <section style="${panel}">
      <div><strong>Package information</strong><p style="${muted}">Identify your package and tell developers what it does.</p></div>
      <div style="${grid}">
        <div style="${columns(350)}">
          <sil-input name="packageScope" label="Package scope" required pattern="^@[a-z0-9-]+$" placeholder="@silica"></sil-input>
          <sil-input name="packageName" label="Package name" value="ui-utils" required></sil-input>
          <sil-input name="maintainerEmail" type="email" label="Maintainer email" required placeholder="owner@domain.com"></sil-input>
          <sil-input name="version" label="Version" value="1.0.0" required></sil-input>
        </div>
        <sil-textarea name="description" label="Description" maxlength="240" show-count value="Shared utilities for our design system." placeholder="Describe your package"></sil-textarea>
      </div>
    </section>
    <section style="${panel}">
      <div><strong>Distribution</strong><p style="${muted}">Choose access and the support license.</p></div>
      <div style="${grid}">
        <sil-radio-group name="plan" label="Support license" value="team"><sil-radio value="oss">MIT Open Source</sil-radio><sil-radio value="team">Team Support</sil-radio></sil-radio-group>
        <sil-checkbox name="terms" value="accepted" required>I confirm the package details</sil-checkbox>
      </div>
    </section>
    <div style="${row}"><span style="${muted}">Required fields must be completed before publishing.</span><div style="display:flex;gap:8px;flex-wrap:wrap">
      <sil-button type="reset" variant="default" data-preview-action="reset" data-preview-target="form[data-preview-form]">Reset form</sil-button>
      <sil-button type="submit" variant="accent" data-preview-action="submit" data-preview-target="form[data-preview-form]">Publish package</sil-button>
    </div></div>
    <pre data-preview-output hidden style="white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:12px;border:1px solid var(--sil-line);border-radius:var(--sil-radius-sm);font-size:12px"></pre>
  </form>
</div>`,
  },
  {
    id: 'auth-flow',
    title: 'Authentication',
    description: 'A desktop sign-in and registration experience with validation and password strength feedback. Scroll horizontally on smaller screens.',
    components: ['login', 'avatar', 'badge', 'input', 'button', 'checkbox'],
    markup: `<div style="${surface};gap:20px">
  <div style="${row};padding-bottom:14px;border-bottom:1px solid var(--sil-line)"><div style="display:flex;gap:10px;align-items:center"><sil-avatar name="Studio North"></sil-avatar><strong>Studio North</strong></div><sil-badge variant="success">Secure access</sil-badge></div>
  <div role="region" aria-label="Desktop authentication preview" style="width:100%;min-width:0;max-width:900px;margin:auto;overflow-x:auto;overscroll-behavior-inline:contain;direction:rtl;scrollbar-width:thin">
    <sil-login style="width:100%;min-width:600px;max-width:900px;direction:ltr" login-title="Welcome back" login-accent="to Studio North" login-intro="Sign in to access your projects and collaborate with your team." register-title="Create your account" register-accent="Get started" allow-register show-strength min-password-length="8" demo-preview></sil-login>
  </div>
  <div style="${muted};text-align:center">Studio North · Workspace access</div>
</div>`,
  },
  {
    id: 'modal-notifications',
    title: 'Infrastructure management',
    description: 'Manage an infrastructure resource with a multi-step archive confirmation, export progress and feedback.',
    components: ['avatar', 'badge', 'card', 'progress', 'button', 'dialog', 'alert', 'toast', 'snackbar'],
    markup: `<div style="${surface}">
  <div style="${row};padding-bottom:14px;border-bottom:1px solid var(--sil-line)"><div style="display:flex;gap:10px;align-items:center"><sil-avatar name="Northstar Cloud"></sil-avatar><strong>Northstar Cloud</strong></div><sil-badge variant="success">Operational</sil-badge></div>
  <div style="${row}"><div><h2 style="${heading}">Staging compute node</h2><p style="${muted}">node-stg-02 · eu-west-1 · Ubuntu 24.04</p></div><sil-button variant="default" data-preview-action="notify-async" data-preview-target="sil-toast-stack">Export tokens</sil-button></div>
  <div style="${columns(220)}">
    <sil-card size="sm"><strong slot="header">CPU utilization</strong><div style="font-size:27px;font-weight:600">32%</div><sil-progress value="32" label="CPU usage"></sil-progress><p style="${muted}">4 vCPU allocated</p></sil-card>
    <sil-card size="sm"><strong slot="header">Memory</strong><div style="font-size:27px;font-weight:600">6.4 GB</div><sil-progress value="40" label="Memory usage"></sil-progress><p style="${muted}">16 GB allocated</p></sil-card>
  </div>
  <section style="${panel}">
    <strong>Maintenance</strong>
    <div style="${row}"><div><strong style="font-size:13px">Verify snapshot</strong><p style="${muted}">Check your latest recovery point.</p></div><sil-button variant="default" data-preview-action="notify" data-preview-target="sil-snackbar" data-preview-message="Snapshot verified">Verify snapshot</sil-button></div>
    <div style="${row};${divider}"><div><strong style="font-size:13px">Archive node</strong><p style="${muted}">Drain traffic and remove this node from the active fleet.</p></div><sil-button variant="danger" data-preview-action="show" data-preview-target="sil-dialog">Review archive</sil-button></div>
  </section>
  <sil-dialog view="summary" size="md" title="Archive staging node?">
    <sil-dialog-view name="summary">
      <div style="${dialogStyles.layout}">
        <div style="${dialogStyles.header}">
          <h3 style="${dialogStyles.title}">Archive staging node?</h3>
          <p style="${dialogStyles.description}">Review the compute resource before draining traffic and moving it to the archive.</p>
        </div>
        <div style="${dialogStyles.panel}">
          <div style="${dialogStyles.row}"><strong>node-stg-02</strong><sil-badge variant="warning">Staging</sil-badge></div>
          ${dialogDetails([['Region', 'eu-west-1'], ['Compute', '4 vCPU · 16 GB'], ['Operating system', 'Ubuntu 24.04'], ['Latest snapshot', 'Verified']])}
        </div>
        <div style="${dialogStyles.actions}">
          <sil-button size="sm" data-modal-close="cancel" variant="secondary">Cancel</sil-button>
          <sil-button size="sm" data-modal-view="confirm" variant="accent">Review impact</sil-button>
        </div>
      </div>
    </sil-dialog-view>
    <sil-dialog-view name="confirm">
      <div style="${dialogStyles.layout}">
        <div style="${dialogStyles.header}">
          <h3 style="${dialogStyles.title}">Confirm archive</h3>
          <p style="${dialogStyles.description}">The staging node will be taken out of rotation after active requests finish.</p>
        </div>
        <div style="${dialogStyles.panel}">
          <strong>Archive plan</strong>
          ${dialogDetails([['Traffic', 'Drain active requests'], ['Data', 'Retain latest snapshot'], ['Node status', 'Archived']])}
        </div>
        <sil-alert variant="warning" title="Staging capacity will decrease" description="This node will stop accepting new connections."></sil-alert>
        <div style="${dialogStyles.actions}">
          <sil-button size="sm" data-modal-view="summary" variant="secondary">Back</sil-button>
          <sil-button size="sm" data-modal-close="confirm" data-preview-action="notify" data-preview-target="sil-toast-stack" data-preview-message="Node archived" variant="danger">Confirm archive</sil-button>
        </div>
      </div>
    </sil-dialog-view>
  </sil-dialog>
  <sil-toast-stack position="bottom-right"></sil-toast-stack>
  <sil-snackbar></sil-snackbar>
</div>`,
  },
];







