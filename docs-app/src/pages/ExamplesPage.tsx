import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { UiStepper as UiStepperElement } from 'silica-ui';
import {
  Snackbar,
  Toast,
  UiButton,
  UiCard,
  UiCheckbox,
  UiDropdown,
  UiInput,
  UiModal,
  UiModalView,
  UiRadio,
  UiRadioGroup,
  UiStep,
  UiStepPanel,
  UiStepper,
  UiTabPanel,
  UiTabs,
  UiToggle,
} from 'silica-ui/react';
import { DocsLayout, type TocItem } from '../components/DocsLayout';
import { usePageMeta } from '../utils/seo';

interface ExamplesPageProps {
  onOpenSearch: () => void;
}

const TOC: TocItem[] = [
  { id: 'auth-flow', label: 'Login & Registration' },
  { id: 'settings-page', label: 'Settings & Preferences' },
  { id: 'profile-onboarding', label: 'Onboarding Stepper' },
  { id: 'dashboard-table', label: 'Dashboard & Data Table' },
  { id: 'modal-notifications', label: 'Dialogs & Notifications' },
  { id: 'form-validation', label: 'Native Form Validation' },
];

interface DeploymentRow {
  id: string;
  service: string;
  region: string;
  env: 'production' | 'staging' | 'preview';
  latencyMs: number;
  healthy: boolean;
}

const INITIAL_DEPLOYMENTS: DeploymentRow[] = [
  { id: 'dep-1', service: 'edge-router', region: 'eu-west-1', env: 'production', latencyMs: 14, healthy: true },
  { id: 'dep-2', service: 'token-cdn', region: 'us-east-1', env: 'production', latencyMs: 19, healthy: true },
  { id: 'dep-3', service: 'docs-preview', region: 'ap-south-1', env: 'preview', latencyMs: 31, healthy: true },
  { id: 'dep-4', service: 'schema-worker', region: 'eu-central-1', env: 'staging', latencyMs: 48, healthy: false },
];

export default function ExamplesPage({ onOpenSearch }: ExamplesPageProps) {
  // 1. Auth workflow state
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('dev@silica.design');
  const [authRemember, setAuthRemember] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // 2. Settings workflow state
  const [workspaceName, setWorkspaceName] = useState('Silica Core Docs');
  const [workspaceRegion, setWorkspaceRegion] = useState('eu');
  const [deployPlan, setDeployPlan] = useState('scale');
  const [telemetryEnabled, setTelemetryEnabled] = useState(true);
  const [reducedGlow, setReducedGlow] = useState(false);

  // 3. Stepper onboarding
  const wizardRef = useRef<UiStepperElement | null>(null);
  const [wizardStep, setWizardStep] = useState(0);
  const [orgSlug, setOrgSlug] = useState('studio-silica');
  const [enable2fa, setEnable2fa] = useState(true);

  // 4. Dashboard & filterable table
  const [tableQuery, setTableQuery] = useState('');
  const [envFilter, setEnvFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<string[]>(['dep-1']);

  // 5. Modal & notification example
  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState('summary');

  // 6. Native FormData validation
  const [formOutput, setFormOutput] = useState<string>('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [billingTier, setBillingTier] = useState('team');

  usePageMeta(
    'Application Examples',
    'Explore realistic multi-component Silica UI workflows: login/registration, workspace settings, stepper onboarding, filterable tables, modals, toasts, and FormData validation.'
  );

  const filteredRows = INITIAL_DEPLOYMENTS.filter((row) => {
    if (envFilter !== 'all' && row.env !== envFilter) return false;
    if (!tableQuery.trim()) return true;
    const q = tableQuery.toLowerCase();
    return row.service.toLowerCase().includes(q) || row.region.toLowerCase().includes(q);
  });

  const allVisibleSelected =
    filteredRows.length > 0 && filteredRows.every((r) => selectedIds.includes(r.id));
  const someVisibleSelected =
    filteredRows.some((r) => selectedIds.includes(r.id)) && !allVisibleSelected;

  const toggleAllVisible = (checked: boolean) => {
    if (checked) {
      setSelectedIds(Array.from(new Set([...selectedIds, ...filteredRows.map((r) => r.id)])));
    } else {
      const visibleSet = new Set(filteredRows.map((r) => r.id));
      setSelectedIds(selectedIds.filter((id) => !visibleSet.has(id)));
    }
  };

  const toggleRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
  };

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    Toast.promise(
      new Promise<void>((resolve) => {
        setTimeout(() => {
          setAuthSubmitting(false);
          resolve();
        }, 900);
      }),
      {
        pending: { title: 'Authenticating', description: `Verifying session for ${authEmail}...` },
        resolved: {
          title: authTab === 'login' ? 'Signed in' : 'Workspace created',
          description: `Authenticated as ${authEmail}.`,
        },
        error: { title: 'Authentication failed', description: 'Check credentials and try again.' },
      }
    );
  };

  const handleNativeFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) {
      Snackbar.show({ message: 'Fix highlighted form validation errors.', variant: 'warning' });
      return;
    }
    const entries = Object.fromEntries(new FormData(form).entries());
    setFormOutput(JSON.stringify(entries, null, 2));
    Snackbar.show({ message: 'Native FormData payload captured!', variant: 'success' });
  };

  return (
    <DocsLayout onOpenSearch={onOpenSearch} toc={TOC}>
      <header className="doc-header">
        <div className="doc-kicker">Integration Patterns</div>
        <h1 className="doc-title">Real-World Silica UI Examples</h1>
        <p className="doc-lead">
          Composed interactive flows built exclusively with Silica UI Web Component React wrappers — testing theme synchronization, ElementInternals validation, selection state, and live notifications together.
        </p>
      </header>

      {/* 1. Login & Registration */}
      <section id="auth-flow" className="doc-section">
        <h2 className="doc-h2">
          <span>Login &amp; Registration Card</span>
          <span className="doc-h2-anchor">#auth-flow</span>
        </h2>

        <UiCard variant="glass" style={{ maxWidth: 460 }}>
          <div slot="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 12, flexWrap: 'wrap' }}>
            <strong style={{ whiteSpace: 'nowrap' }}>Silica Cloud Access</strong>
            <UiTabs
              size="sm"
              value={authTab}
              style={{ width: 'auto' }}
              onUiTabsChange={(e) => setAuthTab(e.detail.value as 'login' | 'register')}
            >
              <UiTabPanel value="login" label="Sign In" />
              <UiTabPanel value="register" label="Create Account" />
            </UiTabs>
          </div>

          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <UiInput
              type="email"
              label="Email Address"
              required
              value={authEmail}
              clearable
              onUiInput={(e) => setAuthEmail(e.detail.value)}
            />
            {authTab === 'register' ? (
              <UiInput
                type="password"
                label="Password"
                required
                minlength={8}
                requireUpper
                requireNumber
                requireSymbol
                showStrength
                placeholder="At least 8 characters"
              />
            ) : (
              <UiInput
                type="password"
                label="Password"
                required
                placeholder="Enter your password"
              />
            )}

            <UiCheckbox
              checked={authRemember}
              onUiCheckboxChange={(e) => setAuthRemember(e.detail.checked)}
            >
              {authTab === 'login' ? 'Keep this session signed in for 14 days' : 'Send weekly release changelog notes'}
            </UiCheckbox>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <UiButton type="submit" variant="primary" loading={authSubmitting}>
                {authTab === 'login' ? 'Sign In' : 'Create Account'}
              </UiButton>
            </div>
          </form>
        </UiCard>
      </section>

      {/* 2. Workspace Settings Page */}
      <section id="settings-page" className="doc-section">
        <h2 className="doc-h2">
          <span>Workspace Settings &amp; Preferences</span>
          <span className="doc-h2-anchor">#settings-page</span>
        </h2>

        <UiCard variant="glass">
          <div slot="header"><strong>General &amp; Region Configuration</strong></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <UiInput
                label="Workspace Display Name"
                value={workspaceName}
                onUiInput={(e) => setWorkspaceName(e.detail.value)}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="control-caption">Primary Cluster</span>
                <UiDropdown
                  value={workspaceRegion}
                  aria-label="Primary Cluster"
                  onUiDropdownChange={(e) => setWorkspaceRegion(e.detail.value)}
                >
                  <option value="eu" data-meta="Frankfurt">eu-central-1</option>
                  <option value="us" data-meta="Virginia">us-east-1</option>
                  <option value="ap" data-meta="Mumbai">ap-south-1</option>
                </UiDropdown>
              </div>
            </div>

            <UiRadioGroup
              label="Compute Allocation Tier"
              orientation="horizontal"
              variant="cards"
              value={deployPlan}
              onUiRadioChange={(e) => setDeployPlan(e.detail.value)}
            >
              <UiRadio value="starter" label="Starter" description="Shared edges" />
              <UiRadio value="scale" label="Scale" description="Dedicated nodes" badge="Recommended" />
              <UiRadio value="enterprise" label="Enterprise" description="Multi-region" />
            </UiRadioGroup>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <UiToggle checked={telemetryEnabled} onUiToggleChange={(e) => setTelemetryEnabled(e.detail.checked)}>
                Emit anonymized token usage telemetry
              </UiToggle>
              <UiToggle checked={reducedGlow} onUiToggleChange={(e) => setReducedGlow(e.detail.checked)}>
                Prefer matte contours without blurred backdrop rims
              </UiToggle>
            </div>
          </div>
          <div slot="footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <span className="demo-caption">
              Cluster: {workspaceRegion} · Tier: {deployPlan}
            </span>
            <UiButton
              variant="primary"
              size="sm"
              onUiClick={() =>
                Snackbar.show({
                  message: `Saved settings for "${workspaceName}" (${deployPlan}).`,
                  variant: 'success',
                })
              }
            >
              Save Changes
            </UiButton>
          </div>
        </UiCard>
      </section>

      {/* 3. Profile Onboarding Stepper */}
      <section id="profile-onboarding" className="doc-section">
        <h2 className="doc-h2">
          <span>Profile Onboarding Stepper</span>
          <span className="doc-h2-anchor">#profile-onboarding</span>
        </h2>

        <UiCard variant="glass">
          <UiStepper
            ref={wizardRef}
            active={wizardStep}
            linear
            label="Profile setup wizard"
            onUiStepChange={(e) => setWizardStep(e.detail.index)}
            onUiComplete={() =>
              Toast.show({
                title: 'Onboarding complete',
                description: `Organization @${orgSlug} provisioned cleanly.`,
                variant: 'success',
              })
            }
          >
            <UiStep stepId="org" label="Organization" description="Namespace slug" />
            <UiStep stepId="sec" label="Security" description="2FA preferences" />
            <UiStep stepId="done" label="Review" description="Ready to launch" />

            <UiStepPanel stepId="org">
              <div style={{ maxWidth: 380 }}>
                <UiInput
                  label="Organization Slug"
                  value={orgSlug}
                  pattern="^[a-z0-9-]+$"
                  helper="Lowercase URL handle for your package scope."
                  onUiInput={(e) => setOrgSlug(e.detail.value)}
                />
              </div>
            </UiStepPanel>
            <UiStepPanel stepId="sec">
              <UiToggle checked={enable2fa} onUiToggleChange={(e) => setEnable2fa(e.detail.checked)}>
                Require hardware security key or TOTP for publish actions
              </UiToggle>
            </UiStepPanel>
            <UiStepPanel stepId="done">
              <p className="doc-p">
                Review configuration: <strong>@{orgSlug}</strong> · 2FA enforcement <strong>{enable2fa ? 'enabled' : 'optional'}</strong>.
              </p>
            </UiStepPanel>
          </UiStepper>

          <div slot="footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <UiButton size="sm" variant="ghost" disabled={wizardStep === 0} onUiClick={() => wizardRef.current?.prev()}>
              Previous
            </UiButton>
            <UiButton size="sm" variant="primary" onUiClick={() => wizardRef.current?.next()}>
              {wizardStep === 2 ? 'Finish Setup' : 'Continue'}
            </UiButton>
          </div>
        </UiCard>
      </section>

      {/* 4. Dashboard KPI Cards & Filterable Table */}
      <section id="dashboard-table" className="doc-section">
        <h2 className="doc-h2">
          <span>Dashboard Layout &amp; Filterable Table</span>
          <span className="doc-h2-anchor">#dashboard-table</span>
        </h2>

        <div className="feature-grid">
          <UiCard variant="glass" size="sm" padding="sm">
            <div slot="header"><span className="doc-kicker">Active Nodes</span></div>
            <strong style={{ fontSize: 24 }}>{INITIAL_DEPLOYMENTS.length}</strong>
          </UiCard>
          <UiCard variant="glass" size="sm" padding="sm" tone="success">
            <div slot="header"><span className="doc-kicker">Healthy</span></div>
            <strong style={{ fontSize: 24 }}>{INITIAL_DEPLOYMENTS.filter((d) => d.healthy).length} / {INITIAL_DEPLOYMENTS.length}</strong>
          </UiCard>
          <UiCard variant="glass" size="sm" padding="sm">
            <div slot="header"><span className="doc-kicker">Selected Rows</span></div>
            <strong style={{ fontSize: 24 }}>{selectedIds.length}</strong>
          </UiCard>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', flex: 1 }}>
            <div style={{ minWidth: 220, flex: 1 }}>
              <UiInput
                size="sm"
                type="search"
                label="Filter services"
                placeholder="Search service or region..."
                value={tableQuery}
                clearable
                onUiInput={(e) => setTableQuery(e.detail.value)}
              />
            </div>
            <div style={{ width: 170 }}>
              <span className="control-caption" style={{ display: 'block', marginBottom: 4 }}>Environment</span>
              <UiDropdown
                size="sm"
                value={envFilter}
                aria-label="Filter environment"
                onUiDropdownChange={(e) => setEnvFilter(e.detail.value)}
              >
                <option value="all">All envs</option>
                <option value="production">production</option>
                <option value="staging">staging</option>
                <option value="preview">preview</option>
              </UiDropdown>
            </div>
          </div>

          <UiButton
            size="sm"
            variant="secondary"
            disabled={selectedIds.length === 0}
            onUiClick={() =>
              Toast.show({
                title: 'Redeploy triggered',
                description: `Queued health verification for ${selectedIds.length} selected service(s).`,
                variant: 'info',
              })
            }
          >
            Redeploy Selected ({selectedIds.length})
          </UiButton>
        </div>

        <div className="silica-table-wrap">
          <table className="silica-table">
            <thead>
              <tr>
                <th style={{ width: 42 }}>
                  <UiCheckbox
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected}
                    onUiCheckboxChange={(e) => toggleAllVisible(e.detail.checked)}
                  >
                    <span className="sr-only">Select all filtered rows</span>
                  </UiCheckbox>
                </th>
                <th>Service</th>
                <th>Region</th>
                <th>Environment</th>
                <th>Latency</th>
                <th>Health</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: 20 }}>
                    No deployment nodes match your filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <UiCheckbox
                        checked={selectedIds.includes(row.id)}
                        onUiCheckboxChange={(e) => toggleRow(row.id, e.detail.checked)}
                      >
                        <span className="sr-only">Select {row.service}</span>
                      </UiCheckbox>
                    </td>
                    <td><strong>{row.service}</strong></td>
                    <td><code>{row.region}</code></td>
                    <td><span className="meta-chip">{row.env}</span></td>
                    <td><code>{row.latencyMs}ms</code></td>
                    <td>
                      <span
                        className="meta-chip"
                        style={{
                          color: row.healthy ? 'var(--color-status-success)' : 'var(--color-status-warning)',
                        }}
                      >
                        {row.healthy ? 'Healthy' : 'Degraded'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Dialog & Notifications */}
      <section id="modal-notifications" className="doc-section">
        <h2 className="doc-h2">
          <span>Dialogs &amp; Asynchronous Notifications</span>
          <span className="doc-h2-anchor">#modal-notifications</span>
        </h2>

        <div className="silica-panel" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <UiButton
            variant="primary"
            onUiClick={() => {
              setModalView('summary');
              setModalOpen(true);
            }}
          >
            Open Archive Review Dialog
          </UiButton>
          <UiButton
            variant="secondary"
            onUiClick={() =>
              Toast.promise(
                new Promise((resolve) => setTimeout(resolve, 1000)),
                {
                  pending: { title: 'Exporting tokens', description: 'Compiling Chalk & Graphite sheets...' },
                  resolved: { title: 'Export ready', description: 'dist/tokens.css synced cleanly.' },
                  error: { title: 'Export failed', description: 'Check logs.' },
                }
              )
            }
          >
            Simulate Async Toast.promise()
          </UiButton>
          <UiButton
            variant="ghost"
            onUiClick={() => Snackbar.show({ message: 'Snapshot checksum verified.', variant: 'success' })}
          >
            Show Snackbar
          </UiButton>
        </div>

        <UiModal
          open={modalOpen}
          view={modalView}
          size="md"
          onUiModalView={(e) => setModalView(e.detail.view)}
          onUiModalClose={() => setModalOpen(false)}
        >
          <UiModalView name="summary">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ margin: 0, fontSize: 19 }}>Archive Staging Node?</h3>
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                Staging traffic for <code>schema-worker</code> will drain cleanly before teardown.
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <UiButton size="sm" variant="ghost" data-modal-close="cancel">Cancel</UiButton>
                <UiButton size="sm" variant="primary" data-modal-view="confirm">Review Impact</UiButton>
              </div>
            </div>
          </UiModalView>
          <UiModalView name="confirm">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ margin: 0, fontSize: 19 }}>Confirm Action</h3>
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                Confirming triggers a live Toast notification without interrupting keyboard focus restoration.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <UiButton size="sm" variant="ghost" data-modal-view="summary">Back</UiButton>
                <UiButton
                  size="sm"
                  variant="danger"
                  onUiClick={() => {
                    setModalOpen(false);
                    Toast.show({ title: 'Node archived', description: 'schema-worker moved to cold storage.', variant: 'warning' });
                  }}
                >
                  Confirm Archive
                </UiButton>
              </div>
            </div>
          </UiModalView>
        </UiModal>
      </section>

      {/* 6. Native ElementInternals Form Validation */}
      <section id="form-validation" className="doc-section">
        <h2 className="doc-h2">
          <span>Native FormData &amp; ElementInternals Validation</span>
          <span className="doc-h2-anchor">#form-validation</span>
        </h2>

        <UiCard variant="glass">
          <div slot="header"><strong>Native &lt;form&gt; Submission Specimen</strong></div>
          <form onSubmit={handleNativeFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <UiInput
                name="packageScope"
                label="Package Scope"
                required
                minlength={3}
                pattern="^@[a-z0-9-]+$"
                placeholder="@silica"
                helper="Must begin with @ followed by lowercase letters."
              />
              <UiInput
                name="maintainerEmail"
                type="email"
                label="Maintainer Email"
                required
                placeholder="owner@domain.com"
              />
            </div>

            <UiRadioGroup
              name="plan"
              label="Support License"
              orientation="horizontal"
              value={billingTier}
              onUiRadioChange={(e) => setBillingTier(e.detail.value)}
            >
              <UiRadio value="oss" label="MIT Open Source" />
              <UiRadio value="team" label="Team Support" />
            </UiRadioGroup>

            <UiCheckbox
              name="terms"
              value="accepted"
              required
              checked={agreeTerms}
              onUiCheckboxChange={(e) => setAgreeTerms(e.detail.checked)}
            >
              Confirm package metadata accuracy before serialization
            </UiCheckbox>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <UiButton type="reset" size="sm" variant="ghost" onUiClick={() => setFormOutput('')}>
                Reset Form
              </UiButton>
              <UiButton type="submit" size="sm" variant="primary">
                Validate &amp; Serialize FormData
              </UiButton>
            </div>
          </form>

          {formOutput && (
            <div slot="footer" style={{ width: '100%' }}>
              <pre className="code-pre" style={{ border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', background: 'var(--canvas)' }}>
                <code>{formOutput}</code>
              </pre>
            </div>
          )}
        </UiCard>
      </section>
    </DocsLayout>
  );
}
