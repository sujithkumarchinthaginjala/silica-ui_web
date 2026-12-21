import { listRegisteredIcons } from 'silica-ui';
import { dialogDefaultMarkup, dialogAdditionalExamples } from './dialogExamples';
import { PACKAGE_INFO } from '../constants/packageInfo';

export const CATALOG_VERSION = PACKAGE_INFO.version;

export const CATALOG_CATEGORIES = [
  'Actions', 'Form controls', 'Layout', 'Navigation', 'Data display',
  'Feedback', 'Overlays', 'AI & chat',
] as const;

export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number];

export interface CatalogExample {
  title: string;
  markup: string;
  description?: string;
}

export interface CatalogComponent {
  id: string;
  name: string;
  tag: string;
  category: CatalogCategory;
  summary: string;
  examples: CatalogExample[];
  wide?: boolean;
  newInRelease?: boolean;
}

function component(
  id: string, name: string, category: CatalogCategory, summary: string,
  markup: string, options: { tag?: string; wide?: boolean; newInRelease?: boolean; examples?: CatalogExample[] } = {},
): CatalogComponent {
  return {
    id, name, category, summary, tag: options.tag ?? `sil-${id}`,
    wide: options.wide,
    newInRelease: options.newInRelease,
    examples: [{ title: 'Default', markup }, ...(options.examples ?? [])],
  };
}

const iconLibrary = `<div role="group" aria-label="Silica icon library" data-icon-library style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;justify-items:center;width:100%">
${listRegisteredIcons().map(name => `  <sil-icon name="${name}" size="md" tile label="${name}" title="${name}"></sil-icon>`).join('\n')}
</div>`;

export const CATALOG: CatalogComponent[] = [
  component('button', 'Button', 'Actions', 'Trigger actions and submit or reset forms with native form association.', `<sil-button variant="primary"><sil-icon slot="icon" name="plus"></sil-icon>Create project</sil-button>`, {
    examples: [
      { title: 'Variants', markup: `<sil-button variant="primary">Primary</sil-button>
<sil-button variant="secondary">Secondary</sil-button>
<sil-button variant="ghost">Ghost</sil-button>
<sil-button variant="danger">Delete</sil-button>` },
      { title: 'Sizes and states', markup: `<sil-button size="sm">Small</sil-button>
<sil-button size="md">Medium</sil-button>
<sil-button size="lg">Large</sil-button>
<sil-button loading>Saving</sil-button>
<sil-button disabled>Disabled</sil-button>` },
      { title: 'Form submission', description: 'Form-associated buttons support native submit and reset behavior.', markup: `<form data-preview-form style="display:grid;gap:12px">
  <sil-input name="project" label="Project name" required></sil-input>
  <div style="display:flex;gap:8px"><sil-button type="submit">Create</sil-button><sil-button type="reset" variant="secondary">Reset</sil-button></div>
  <pre data-preview-output hidden></pre>
</form>` },
    ],
  }),
  component('command', 'Command', 'Actions', 'Search and select actions from a keyboard-friendly command list.', `<sil-command label="Find an action" placeholder="Search actions…">
  <sil-command-item value="create" shortcut="New">Create project</sil-command-item>
  <sil-command-item value="invite" shortcut="Team">Invite member</sil-command-item>
  <sil-command-item value="settings" shortcut="Settings">Open settings</sil-command-item>
</sil-command>`),
  component('copy-button', 'Copy button', 'Actions', 'Copy content to the clipboard with confirmation feedback.', `<sil-copy-button value="npm install silica-ui" label="Copy install command" copied-label="Copied!"></sil-copy-button>`, {
    newInRelease: true,
    examples: [{ title: 'Icon only', markup: `<sil-copy-button value="silica-ui" icon-only label="Copy package name"></sil-copy-button>` }],
  }),
  component('checkbox', 'Checkbox', 'Form controls', 'Select one or more independent options.', `<sil-checkbox name="terms" value="accepted" checked>Accept workspace terms</sil-checkbox>`, {
    examples: [{ title: 'Selection states', markup: `<sil-checkbox checked>Product updates</sil-checkbox>
<sil-checkbox indeterminate>Some projects selected</sil-checkbox>
<sil-checkbox disabled>Managed by your organization</sil-checkbox>` }],
  }),
  component('combobox', 'Combobox', 'Form controls', 'Filter a list of options as you type.', `<sil-combobox
  label="Project owner"
  placeholder="Search teammates"
  options='[{"value":"alex","label":"Alex Morgan"},{"value":"casey","label":"Casey Chen"},{"value":"sam","label":"Sam Patel"}]'>
</sil-combobox>`),
  component('file-picker', 'File picker', 'Form controls', 'Choose or drop files with size and count limits.', `<sil-file-picker multiple max-files="5" max-size="10485760"></sil-file-picker>`),
  component('input', 'Input', 'Form controls', 'A labelled field with validation, helper text and specialized input types.', `<sil-input label="Workspace name" placeholder="Enter a name" value="Silica Studio" clearable></sil-input>`, {
    examples: [
      { title: 'Email and password', markup: `<sil-input type="email" label="Email address" placeholder="you@example.com" required></sil-input>
<sil-input type="password" label="Password" placeholder="Enter password" show-strength></sil-input>` },
      { title: 'Date, time and telephone', markup: `<sil-input type="date" label="Date"></sil-input>
<sil-input type="time" label="Time"></sil-input>
<sil-input type="tel" label="Telephone" dial-code="+1" placeholder="Phone number"></sil-input>` },
    ],
  }),
  component('input-group', 'Input group', 'Form controls', 'Combine a field, prefix and contextual action.', `<sil-input-group label="Workspace address" prefix="silica.space/" value="design-studio" action-label="Check" helper="Lowercase letters, numbers and hyphens."></sil-input-group>`),
  component('number-field', 'Number field', 'Form controls', 'Enter and increment a numeric value.', `<sil-number-field label="Team seats" min="1" max="50" step="1" value="8" helper="1 to 50 seats."></sil-number-field>`),
  component('otp', 'OTP input', 'Form controls', 'Enter or paste a one-time verification code.', `<sil-otp name="code" length="6" label="Verification code" helper="Enter the six-digit code." required></sil-otp>`),
  component('radio', 'Radio group', 'Form controls', 'Choose exactly one option from a group.', `<sil-radio-group name="visibility" value="private" label="Project visibility">
  <sil-radio value="private">Private</sil-radio>
  <sil-radio value="workspace">Workspace</sil-radio>
  <sil-radio value="public">Public</sil-radio>
</sil-radio-group>`, { tag: 'sil-radio-group' }),
  component('select', 'Select', 'Form controls', 'Select an option from a compact, form-associated menu.', `<sil-select value="team" aria-label="Workspace plan">
  <option value="personal">Personal</option>
  <option value="team">Team</option>
  <option value="business">Business</option>
  <option value="enterprise" disabled>Enterprise</option>
</sil-select>`, {
    examples: [{ title: 'Required form selection', markup: `<form data-preview-form style="display:grid;gap:12px">
  <sil-select name="plan" placeholder="Choose a plan" required aria-label="Plan"><option value="personal">Personal</option><option value="team">Team</option></sil-select>
  <sil-button type="submit">Continue</sil-button>
  <pre data-preview-output hidden></pre>
</form>` }],
  }),
  component('slider', 'Slider', 'Form controls', 'Adjust a value along a range using touch, pointer or keyboard.', `<sil-slider label="Preview scale" min="0" max="100" step="5" value="60" unit="%"></sil-slider>`),
  component('switch', 'Switch', 'Form controls', 'Enable or disable a setting.', `<sil-switch name="notifications" checked>Email notifications</sil-switch>`, {
    examples: [{ title: 'States', markup: `<sil-switch checked>Automatic backups</sil-switch>
<sil-switch>Activity alerts</sil-switch>
<sil-switch checked disabled>Audit logging</sil-switch>` }],
  }),
  component('tag-input', 'Tag input', 'Form controls', 'Enter multiple labels as removable tags.', `<sil-tag-input label="Project labels" value="Design,Frontend" max="6" helper="Press Enter to add a label."></sil-tag-input>`),
  component('textarea', 'Textarea', 'Form controls', 'Enter multiline text with a character count.', `<sil-textarea label="Project description" maxlength="240" show-count placeholder="Tell us about your project"></sil-textarea>`),
  component('accordion', 'Accordion', 'Layout', 'Expand or collapse related sections of content.', `<sil-accordion variant="separated" size="md">
  <sil-accordion-item value="access" heading="Who can access this workspace?" open>
    Invited members can access shared projects.
  </sil-accordion-item>
  <sil-accordion-item value="plan" heading="Can I change my plan?">
    Change your plan in workspace settings.
  </sil-accordion-item>
</sil-accordion>`),
  component('card', 'Card', 'Layout', 'Group related information and actions in a surface.', `<sil-card size="md">
  <h3>Studio workspace</h3>
  <p>Manage projects, members and permissions.</p>
  <div slot="footer"><sil-button size="sm" variant="secondary">View workspace</sil-button></div>
</sil-card>`),
  component('carousel', 'Carousel', 'Layout', 'Browse a collection of panels with swipe and navigation controls.', `<sil-carousel loop label="Workspace highlights">
  <sil-carousel-slide><h3>Design together</h3><p>Share ideas with your team.</p></sil-carousel-slide>
  <sil-carousel-slide><h3>Stay organized</h3><p>Keep every project in one place.</p></sil-carousel-slide>
  <sil-carousel-slide><h3>Ship confidently</h3><p>Review changes before release.</p></sil-carousel-slide>
</sil-carousel>`),
  component('resizable', 'Resizable', 'Layout', 'Divide two panels with a draggable, keyboard-accessible handle.', `<sil-resizable value="40" min="25" max="65" label="Workspace panes">
  <div slot="start"><strong>Project notes</strong><p>Overview and checklist</p></div>
  <div slot="end"><strong>Workspace</strong><p>Drag the divider to resize.</p></div>
</sil-resizable>`, { wide: true }),
  component('collapsible', 'Collapsible', 'Layout', 'Reveal or hide a single region of supplemental content.', `<sil-collapsible heading="Deployment details" open><p>Production · Frankfurt region</p></sil-collapsible>`, {
    newInRelease: true,
    examples: [{ title: 'Initially closed', markup: `<sil-collapsible heading="Advanced settings"><p>Additional configuration options.</p></sil-collapsible>` }],
  }),
  component('divider', 'Divider', 'Layout', 'Separate content with horizontal or vertical rules and optional labels.', `<div style="display:grid;gap:12px;width:100%"><strong>Workspace details</strong><sil-divider label="Preferences"></sil-divider><span>Notifications and permissions</span></div>`, {
    newInRelease: true,
    examples: [{ title: 'Vertical and dashed', markup: `<div style="display:flex;align-items:center;gap:12px;height:40px"><span>Overview</span><sil-divider orientation="vertical" dashed></sil-divider><span>Settings</span></div>` }],
  }),
  component('breadcrumb', 'Breadcrumb', 'Navigation', 'Show the current position in a hierarchy with optional item icons.', `<sil-breadcrumb aria-label="Workspace path">
  <sil-breadcrumb-item value="workspace">Workspace</sil-breadcrumb-item>
  <sil-breadcrumb-item value="projects">Projects</sil-breadcrumb-item>
  <sil-breadcrumb-item current>Silica Studio</sil-breadcrumb-item>
</sil-breadcrumb>`, {
    examples: [{ title: 'Icon links', markup: `<sil-breadcrumb aria-label="Workspace path"><sil-breadcrumb-item href="/" icon="grid">Home</sil-breadcrumb-item><sil-breadcrumb-item value="projects" icon="folder">Projects</sil-breadcrumb-item><sil-breadcrumb-item current>Overview</sil-breadcrumb-item></sil-breadcrumb>` }],
  }),
  component('header', 'Header', 'Navigation', 'A responsive site or application navigation header.', `<sil-header items='["Overview","Projects","Settings"]' brand="silica" active="Overview" context="Studio workspace" meta="Personal plan">
  <strong>Good work starts here.</strong>
  <p>Manage projects and settings.</p>
</sil-header>`, { wide: true }),
  component('footer', 'Footer', 'Navigation', 'A branded site footer with links and return-to-top affordance.', `<sil-footer headline="Room for your next good idea." wordmark="silica" tagline="SHAPED FOR EVERYDAY WORK" copyright="© 2026 Silica UI" note="Component study">
  <a href="/components">Components</a>
  <a href="/design-system">Theme tokens</a>
</sil-footer>`, { wide: true }),
  component('navigation-menu', 'Navigation menu', 'Navigation', 'Organize site links into responsive navigation and dropdowns.', `<sil-navigation-menu brand="Silica" label="Main navigation" active="overview">
  <sil-navigation-item label="Overview" value="overview"></sil-navigation-item>
  <sil-navigation-item label="Resources" value="resources">
    <sil-navigation-link title="Documentation" description="Learn the components" value="docs"></sil-navigation-link>
    <sil-navigation-link title="Examples" description="Explore patterns" value="examples"></sil-navigation-link>
  </sil-navigation-item>
</sil-navigation-menu>`, { wide: true }),
  component('menu', 'Menu', 'Navigation', 'Display action menus with nested options or an expandable tree.', `<sil-menu label="Project options" items='[{"value":"edit","label":"Edit project","icon":"edit"},{"value":"duplicate","label":"Duplicate","icon":"copy"},{"type":"separator"},{"value":"pin","label":"Pin project","type":"checkbox","checked":true}]'></sil-menu>`, {
    newInRelease: true,
    examples: [{ title: 'Tree menu', markup: `<sil-menu mode="tree" heading="Explorer" value="button" items='[{"value":"src","label":"src","expanded":true,"children":[{"value":"button","label":"button.js","icon":"file-text"},{"value":"input","label":"input.js","icon":"file-text"}]},{"value":"package","label":"package.json","icon":"settings"}]'></sil-menu>` },
      { title: 'Nested action menu', markup: `<sil-menu label="Export" items='[{"value":"format","label":"Format","children":[{"value":"pdf","label":"PDF"},{"value":"json","label":"JSON"}]},{"value":"archive","label":"Archive","danger":true}]'></sil-menu>` }],
  }),
  component('pagination', 'Pagination', 'Navigation', 'Navigate between numbered pages with previous and next controls.', `<sil-pagination page="3" total-pages="12" aria-label="Project pages"></sil-pagination>`, {
    newInRelease: true,
    examples: [{ title: 'Compact pagination', markup: `<sil-pagination size="sm" page="1" total-pages="8" hide-labels aria-label="Results pages"></sil-pagination>` }],
  }),
  component('stepper', 'Stepper', 'Navigation', 'Guide users through a multi-step workflow.', `<sil-stepper active="1" size="sm" label="Release progress">
  <sil-step step-id="scope" label="Scope" completed></sil-step>
  <sil-step step-id="review" label="Review"></sil-step>
  <sil-step step-id="deploy" label="Deploy"></sil-step>
  <sil-step-panel step-id="scope">Choose the release environment.</sil-step-panel>
  <sil-step-panel step-id="review">Review changes before deployment.</sil-step-panel>
  <sil-step-panel step-id="deploy">Ready to deploy.</sil-step-panel>
</sil-stepper>`, { wide: true }),
  component('tabs', 'Tabs', 'Navigation', 'Switch between related content panels.', `<sil-tabs value="overview">
  <sil-tab-panel value="overview" label="Overview">Workspace overview</sil-tab-panel>
  <sil-tab-panel value="members" label="Members">Manage team members</sil-tab-panel>
  <sil-tab-panel value="activity" label="Activity">Recent workspace activity</sil-tab-panel>
</sil-tabs>`, {
    examples: [{ title: 'Disabled tabs', markup: `<sil-tabs value="overview" label="Workspace sections"><sil-tab-panel value="overview" label="Overview">Workspace overview</sil-tab-panel><sil-tab-panel value="billing" label="Billing" disabled>Billing details</sil-tab-panel><sil-tab-panel value="activity" label="Activity">Recent activity</sil-tab-panel></sil-tabs>` }],
  }),
  component('theme-switch', 'Theme switch', 'Navigation', 'Switch between light and dark palettes, warm themes, or all four themes.', `<sil-theme-switch mode="all" value="dark" no-apply no-sync aria-label="Choose preview theme"></sil-theme-switch>`, {
    newInRelease: true,
    examples: [{ title: 'Polarity and warm pair', description: 'These specimens are isolated. Omit no-apply and no-sync in an application to apply and synchronize the global theme.', markup: `<sil-theme-switch value="dark" no-apply no-sync aria-label="Light or dark"></sil-theme-switch><sil-theme-switch mode="pair" pair="warm" value="atelier" no-apply no-sync aria-label="Warm light or dark"></sil-theme-switch>` }],
  }),
  component('activity-grid', 'Activity grid', 'Data display', 'Visualize daily activity in a calendar heatmap.', `<sil-activity-grid title="Project activity" month="November" values='[1,3,0,2,5,1,0,2,3,4,0,1,2,4,3,1,0,5,4,2,1,3,0,2,1,4,2,0]'></sil-activity-grid>`),
  component('avatar', 'Avatar', 'Data display', 'Represent people with initials, images and grouped avatars.', `<sil-avatar-group heading="Project team" caption="4 members" overflow="1">
  <sil-avatar name="Alex Morgan"></sil-avatar>
  <sil-avatar name="Casey Chen" tone="accent"></sil-avatar>
  <sil-avatar name="Drew Patel" tone="muted"></sil-avatar>
</sil-avatar-group>`, { tag: 'sil-avatar-group' }),
  component('badge', 'Badge', 'Data display', 'Display compact labels and status indicators.', `<sil-badge variant="success">Active</sil-badge>
<sil-badge variant="warning">Pending</sil-badge>
<sil-badge variant="info">In progress</sil-badge>`),
  component('bar-chart', 'Bar chart', 'Data display', 'Compare values and targets across categories.', `<sil-bar-chart title="Team utilization" items='[{"label":"Design","value":72},{"label":"Engineering","value":88},{"label":"Operations","value":54}]' target="75"></sil-bar-chart>`),
  component('code-block', 'Code block', 'Data display', 'Display source code with a filename, language, line numbers and copying.', `<sil-code-block filename="main.js" language="javascript" line-numbers code="import { setTheme } from &apos;silica-ui&apos;;&#10;setTheme(&apos;dark&apos;);"></sil-code-block>`, {
    newInRelease: true,
    examples: [{ title: 'Wrapped code', markup: `<sil-code-block language="html" wrap code="&lt;sil-button variant=&quot;primary&quot;&gt;Create project&lt;/sil-button&gt;"></sil-code-block>` }],
  }),
  component('icon', 'Icon', 'Data display', 'Explore the Silica glyph library and render consistent icons at different sizes.', iconLibrary, {
    examples: [{ title: 'Sizes and tile', markup: `<sil-icon name="spark" size="sm" label="Small spark"></sil-icon>
<sil-icon name="spark" size="md" label="Medium spark"></sil-icon>
<sil-icon name="spark" size="lg" label="Large spark"></sil-icon>
<sil-icon name="folder" tile label="Folder"></sil-icon>` }],
  }),
  component('kbd', 'Keyboard shortcut', 'Data display', 'Display keyboard keys and shortcuts.', `<sil-kbd keys="Ctrl+K"></sil-kbd>`, { newInRelease: true,
    examples: [{ title: 'Single keys and combinations', markup: `<sil-kbd keys="Esc"></sil-kbd><sil-kbd keys="Ctrl+Shift+P" size="sm"></sil-kbd>` }],
  }),
  component('line-chart', 'Line chart', 'Data display', 'Visualize a time series with responsive rendering, accessible data points, tooltips and period selection.', `<sil-line-chart title="Project activity" series='{"week":{"label":"Week","caption":"Example week","values":[12,18,14,23,28,24,31],"labels":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]},"month":{"label":"Month","caption":"Example month","values":[45,62,78,95],"labels":["W1","W2","W3","W4"]}}'></sil-line-chart>`),
  component('ring-chart', 'Ring chart', 'Data display', 'Show proportions and totals in a compact ring visualization.', `<sil-ring-chart title="Storage allocation" total-label="100 GB total" center-value="82" center-unit=" GB" center-caption="USED" segments='[{"label":"Projects","valueText":"54 GB","percent":54,"color":"var(--sil-chart-1)"},{"label":"Assets","valueText":"28 GB","percent":28,"color":"var(--sil-chart-2)"},{"label":"Available","valueText":"18 GB","percent":0,"isRemainder":true,"color":"var(--sil-line)"}]'></sil-ring-chart>`),
  component('table', 'Table', 'Data display', 'Display structured data with searching, sorting, selection and integrated pagination.', `<sil-table caption="Workspace members" searchable sortable selectable paginated page-size="2"
  columns='[{"key":"name","label":"Name"},{"key":"role","label":"Role"},{"key":"projects","label":"Projects","numeric":true}]'
  rows='[{"id":1,"name":"Alex Morgan","role":"Owner","projects":12},{"id":2,"name":"Casey Chen","role":"Editor","projects":8},{"id":3,"name":"Drew Patel","role":"Viewer","projects":4}]'>
</sil-table>`, { wide: true }),
  component('timeline', 'Timeline', 'Data display', 'Present chronological activity with status markers, timestamps and descriptions.', `<sil-timeline items='[{"title":"Release published","time":"10:30","status":"success","description":"Version 1.1.1 is available."},{"title":"Checks passed","time":"10:15","status":"accent"},{"title":"Review completed","time":"09:45"}]'></sil-timeline>`, {
    newInRelease: true,
    examples: [{ title: 'Compact timeline', markup: `<sil-timeline compact items='[{"title":"Build queued","status":"warning"},{"title":"Build completed","status":"success"}]'></sil-timeline>` }],
  }),
  component('alert', 'Alert', 'Feedback', 'Communicate important information or a status change.', `<sil-alert variant="info" title="Workspace updated" description="Your changes have been saved." dismissible></sil-alert>`, {
    examples: [{ title: 'Status variants', markup: `<sil-alert variant="success" title="Backup verified" description="Your latest snapshot passed verification."></sil-alert>
<sil-alert variant="warning" title="Storage nearly full" description="Review your storage allocation."></sil-alert>
<sil-alert variant="danger" title="Deployment blocked" description="Check environment settings."></sil-alert>` }],
  }),
  component('empty', 'Empty state', 'Feedback', 'Represent a collection with no content yet.', `<sil-empty heading="No projects yet" description="Create a project to get started."></sil-empty>`),
  component('loader', 'Loader', 'Feedback', 'Indicate an operation is in progress.', `<sil-loader size="lg" variant="card" label="Opening workspace" description="Preparing your projects…"></sil-loader>`),
  component('progress', 'Progress', 'Feedback', 'Show the completion of a task or an ongoing operation.', `<sil-progress label="Uploading files" value="65" show-value></sil-progress>`, {
    examples: [{ title: 'Indeterminate', markup: `<sil-progress label="Syncing repository" indeterminate></sil-progress>` }],
  }),
  component('skeleton', 'Skeleton', 'Feedback', 'Reserve space for content while data loads.', `<sil-skeleton variant="profile"></sil-skeleton>`, {
    examples: [{ title: 'Table placeholder', markup: `<sil-skeleton variant="table" rows="3"></sil-skeleton>` }],
  }),
  component('snackbar', 'Snackbar', 'Feedback', 'Present a brief status message or confirmation.', `<sil-snackbar inline open duration="0" variant="success" message="Changes saved"></sil-snackbar>`, {
    examples: [{ title: 'Notification', markup: `<sil-button data-preview-action="notify" data-preview-target="sil-snackbar">Show snackbar</sil-button>
<sil-snackbar position="bottom-center"></sil-snackbar>` }],
  }),
  component('toast', 'Toast', 'Feedback', 'Show a dismissible notification or a stack of messages.', `<sil-toast inline variant="success" duration="0" title="Invitation sent" description="Alex can now join your workspace."></sil-toast>`, {
    examples: [{ title: 'Toast stack', markup: `<sil-button data-preview-action="notify" data-preview-target="sil-toast-stack">Show toast</sil-button>
<sil-toast-stack position="top-right"></sil-toast-stack>` }],
  }),
  component('dialog', 'Dialog', 'Overlays', 'Present a focused interaction in a native modal dialog with accessible naming and multi-view transitions.', dialogDefaultMarkup, {
    examples: dialogAdditionalExamples,
  }),
  component('drawer', 'Drawer', 'Overlays', 'Open a contextual panel from the edge of the viewport.', `<sil-button data-preview-action="show" data-preview-target="sil-drawer">Open settings</sil-button>
<sil-drawer heading="Project preferences" description="Manage the details and access settings for this project.">
  <div style="display:grid;gap:18px">
    <div style="display:grid;gap:12px">
      <strong>General</strong>
      <sil-input label="Project name" value="Silica Studio"></sil-input>
      <sil-textarea label="Description" value="Shared design system and frontend resources." maxlength="160" show-count></sil-textarea>
    </div>
    <div style="display:grid;gap:12px;border-top:1px solid var(--sil-line);padding-top:16px">
      <strong>Access &amp; notifications</strong>
      <sil-radio-group name="visibility" label="Project visibility" value="team">
        <sil-radio value="team">Workspace members</sil-radio>
        <sil-radio value="private">Invited members only</sil-radio>
      </sil-radio-group>
      <sil-switch checked>Notify me about project updates</sil-switch>
    </div>
  </div>
  <div slot="footer" style="display:flex;justify-content:flex-end;gap:8px;width:100%">
    <sil-button size="sm" variant="secondary" data-preview-action="close" data-preview-target="sil-drawer">Cancel</sil-button>
    <sil-button size="sm" variant="accent" data-preview-action="close" data-preview-target="sil-drawer">Done</sil-button>
  </div>
</sil-drawer>`),
  component('popover', 'Popover', 'Overlays', 'Show contextual content in an anchored, dismissible panel.', `<sil-popover label="Project details" align="center"><strong>Silica Studio</strong><p>Shared workspace for design and frontend development.</p></sil-popover>`, {
    newInRelease: true,
    examples: [{ title: 'Top alignment', markup: `<sil-popover label="More information" placement="top" align="start"><p>Changes are saved automatically.</p></sil-popover>` }],
  }),
  component('tooltip', 'Tooltip', 'Overlays', 'Reveal a short contextual description on hover or focus.', `<sil-tooltip text="Only invited members can view this project.">
  <sil-button variant="secondary">Hover or focus me</sil-button>
</sil-tooltip>`),
  component('chat', 'Chat', 'AI & chat', 'Embed a support chat panel with messages, quick replies, attachments and ratings.', `<sil-chat mode="inline" title="Support" agent-name="Silica support" presence="online" style="--sil-chat-height:340px" messages='[{"sender":"agent","text":"Hi! How can we help you today?","timestamp":"10:30"}]' quick-replies='["Project setup","Billing help"]' allow-attachments></sil-chat>`, {
    newInRelease: true, wide: true,
    examples: [{ title: 'Typing and ratings', markup: `<sil-chat mode="inline" title="Support" agent-name="Silica support" typing show-rating messages='[{"sender":"agent","text":"I can help with your workspace."},{"sender":"user","text":"Thanks! How do I invite teammates?"}]'></sil-chat>` }],
  }),
  component('conversation', 'Conversation', 'AI & chat', 'Host a conversation with messages, suggestions and a composer.', `<sil-conversation session-title="Workspace assistant" session-subtitle="Project updates">
  <sil-message from="user" content="What's next for our release?"></sil-message>
  <sil-message from="assistant" author="Silica" content="Review the latest designs and prepare your release notes."></sil-message>
  <sil-prompt-input slot="composer" placeholder="Ask a follow-up?" model="silica" models='[{"value":"silica","label":"Silica"}]'></sil-prompt-input>
</sil-conversation>`, { wide: true }),
  component('message', 'Message', 'AI & chat', 'Render assistant and user messages with optional actions.', `<sil-message from="assistant" author="Silica" content="Your workspace is ready. What would you like to build today?" show-actions></sil-message>`),
  component('prompt-input', 'Prompt input', 'AI & chat', 'Compose prompts with model selection, attachments, reasoning, search and configurable tools.', `<sil-prompt-input placeholder="Ask anything about your project…" model="silica" models='[{"value":"silica","label":"Silica"},{"value":"fast","label":"Fast"}]' allow-attachments show-reasoning show-web-search show-deep-research></sil-prompt-input>`, { wide: true,
    examples: [{ title: 'Composer tools', markup: `<sil-prompt-input placeholder="Compose a prompt…" show-reasoning reasoning-effort="medium" show-web-search show-deep-research show-voice show-enhance show-settings show-tokens context-limit="8192" commands='[{"name":"summarize","label":"Summarize","template":"Summarize the following:"}]'></sil-prompt-input>` }],
  }),
  component('reasoning', 'Reasoning', 'AI & chat', 'Display an expandable reasoning summary.', `<sil-reasoning label="Reasoning" duration="4s" text="Reviewed the workspace context and compared available options." open></sil-reasoning>`),
  component('tool-call', 'Tool call', 'AI & chat', 'Show tool execution, status and expandable results.', `<sil-tool-call name="searchProjects" title="Search projects" status="success" duration="0.4s" input='{"query":"Silica"}' output='{"matches":3}'></sil-tool-call>`),
];

export const CATALOG_ALIASES: Record<string, string> = {
  dropdown: 'select', toggle: 'switch', modal: 'dialog',
};

const catalogTags = new Set(CATALOG.map(entry => entry.tag));

export function catalogMatches(entry: CatalogComponent, query: string) {
  const term = query.toLowerCase().trim();
  const tag = term.slice(1, -1);
  if (term.startsWith('<') && term.endsWith('>') && catalogTags.has(tag)) return entry.tag === tag;
  const aliases = Object.entries(CATALOG_ALIASES).filter(([, id]) => id === entry.id).map(([alias]) => alias).join(' ');
  return `${entry.name} ${entry.tag} ${entry.category} ${entry.summary} ${aliases}`.toLowerCase().includes(term.replace(/[<>]/g, ''));
}
