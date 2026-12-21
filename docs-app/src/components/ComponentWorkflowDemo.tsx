import { useEffect, useRef, useState } from 'react';
import {
  SilAlert, SilAvatar, SilBadge, SilButton, SilCarousel, SilCarouselSlide,
  SilInput, SilOtp, SilPopover, SilProgress, SilSelect, SilSwitch,
} from './silicaBindings';
import '../styles/component-workflow-demo.css';

const templates = [
  { id: 'orbit', name: 'Orbit', caption: 'Product announcement' },
  { id: 'relay', name: 'Relay', caption: 'Team update' },
  { id: 'afterglow', name: 'Afterglow', caption: 'Release spotlight' },
];

const workflowSteps = ['Sign in', 'Verify account', 'Compose release', 'Review', 'Published'];
const audiences = { team: 'Studio team', customers: 'All customers' };
const demoAccount = { email: 'maya@example.com', password: 'StudioDemo24', otp: '248613' };

type TypedField = 'email' | 'password' | 'otp' | 'title' | 'note';

interface Scene {
  screen: 'login' | 'otp' | 'verified' | 'dashboard';
  email: string;
  password: string;
  otp: string;
  authError: string;
  title: string;
  note: string;
  audience: keyof typeof audiences;
  notify: boolean;
  slide: number;
  review: boolean;
  published: boolean;
  pressed: 'login' | 'verify' | 'review' | 'publish' | null;
}

const initialScene: Scene = {
  screen: 'login', email: '', password: '', otp: '', authError: '',
  title: '', note: '', audience: 'team', notify: false, slide: 0,
  review: false, published: false, pressed: null,
};

function typeField(field: TypedField, value: string, reducedMotion: boolean) {
  if (reducedMotion) return [{ delay: 500, change: { [field]: value } }];
  return Array.from(value, (_, index) => ({
    delay: index === 0 ? 350 : field === 'otp' ? 155 : 46,
    change: { [field]: value.slice(0, index + 1) },
  }));
}

const createCues = (reducedMotion: boolean): { delay: number; change: Partial<Scene> }[] => [
  ...typeField('email', demoAccount.email, reducedMotion),
  ...typeField('password', demoAccount.password, reducedMotion),
  { delay: 450, change: { pressed: 'login' } },
  { delay: 190, change: { screen: 'otp', password: '', pressed: null } },
  ...typeField('otp', demoAccount.otp, reducedMotion),
  { delay: 450, change: { pressed: 'verify' } },
  { delay: 190, change: { screen: 'verified', otp: '', pressed: null } },
  { delay: 1450, change: { screen: 'dashboard' } },
  { delay: 1000, change: {} },
  ...typeField('title', 'Studio 2.0', reducedMotion),
  ...typeField('note', 'A better way to work together.', reducedMotion),
  { delay: 450, change: { audience: 'customers' } },
  { delay: 430, change: { notify: true } },
  { delay: 550, change: { slide: 1 } },
  { delay: 1100, change: { slide: 2 } },
  { delay: 850, change: { pressed: 'review' } },
  { delay: 220, change: { pressed: null, review: true } },
  { delay: 1850, change: { pressed: 'publish' } },
  { delay: 190, change: { pressed: null, review: false, published: true } },
  { delay: 3300, change: initialScene },
];

export function ComponentWorkflowDemo() {
  const stage = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(initialScene);
  const previousScreen = useRef(initialScene.screen);
  const [cueIndex, setCueIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [cues] = useState(() => createCues(window.matchMedia('(prefers-reduced-motion: reduce)').matches));
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const currentStep = scene.screen === 'login' ? 0 : scene.screen !== 'dashboard' ? 1 : scene.published ? 4 : scene.review ? 3 : 2;
  const template = templates[scene.slide];
  const ready = Boolean(scene.title.trim() && scene.note.trim());

  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .3), { threshold: .3 });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const cue = cues[cueIndex];
    const timer = window.setTimeout(() => {
      setScene(current => ({ ...current, ...cue.change }));
      setCueIndex((cueIndex + 1) % cues.length);
    }, cue.delay);
    return () => window.clearTimeout(timer);
  }, [cueIndex, cues, playing, visible]);

  useEffect(() => {
    if (playing || scene.screen !== 'verified') return;
    const timer = window.setTimeout(() => {
      setScene(current => ({ ...current, screen: 'dashboard' }));
    }, 1450);
    return () => window.clearTimeout(timer);
  }, [playing, scene.screen]);

  useEffect(() => {
    if (previousScreen.current !== scene.screen && !playing && visible) {
      stage.current?.querySelector<HTMLElement>('[data-workflow-heading]')?.focus({ preventScroll: true });
    }
    previousScreen.current = scene.screen;
  }, [scene.screen, playing, visible]);

  function edit(change: Partial<Scene>) {
    setScene(current => ({ ...current, ...change }));
  }

  function pauseForInteraction() {
    if (!playing) return;
    setPlaying(false);
    edit({ pressed: null });
  }

  function togglePlayback() {
    if (playing) {
      pauseForInteraction();
      return;
    }
    stage.current?.scrollTo({ top: 0, behavior: 'instant' });
    setScene(initialScene);
    setCueIndex(0);
    setPlaying(true);
  }

  function signIn() {
    if (scene.email.trim().toLowerCase() !== demoAccount.email || scene.password !== demoAccount.password) {
      edit({ authError: 'Use the sample account to continue.' });
      return;
    }
    edit({ screen: 'otp', password: '', otp: '', authError: '' });
  }

  function verify() {
    if (scene.otp !== demoAccount.otp) {
      edit({ authError: 'That code does not match. Try the sample code shown below.' });
      return;
    }
    edit({ screen: 'verified', otp: '', authError: '' });
  }

  return (
    <section className="workflow-demo" aria-labelledby="workflow-title">
      <div className="workflow-demo-frame">
        <header className="workflow-demo-heading">
          <h2 id="workflow-title">From sign-in<br />to release.</h2>
          <SilButton size="sm" variant="secondary" onSilClick={togglePlayback}>{playing ? 'Pause playback' : 'Replay workflow'}</SilButton>
        </header>
        <div className="workflow-demo-layout">
          <ol className="workflow-demo-steps" aria-label="Release workflow stages">
            {workflowSteps.map((step, index) => <li key={step} aria-current={index === currentStep ? 'step' : undefined} data-complete={index < currentStep || undefined}>{step}</li>)}
          </ol>
          <article className="workflow-demo-stage" ref={stage} data-theme="dark" aria-label="Interactive release demo"
            onPointerDownCapture={pauseForInteraction} onKeyDownCapture={pauseForInteraction} onFocusCapture={pauseForInteraction}>
            {scene.screen !== 'dashboard' ? (
              <div className="workflow-demo-access">
                <div className="workflow-demo-access-panel">
                  {scene.screen === 'login' ? (
                    <form className="workflow-demo-auth-form" onSubmit={event => {
                      event.preventDefault();
                      signIn();
                    }}>
                      <h3 data-workflow-heading tabIndex={-1}>Sign in</h3>
                      <SilInput size="sm" type="email" label="Email" value={scene.email} required
                        onSilInput={event => edit({ email: event.detail.value, authError: '' })} />
                      <SilInput size="sm" type="password" label="Password" value={scene.password} required
                        onSilInput={event => edit({ password: event.detail.value, authError: '' })} />
                      <div className="workflow-demo-auth-actions">
                        <SilButton size="sm" type="submit" variant="primary" data-demo-pressed={scene.pressed === 'login' || undefined}>Sign in</SilButton>
                        <SilButton size="sm" type="button" variant="ghost"
                          onSilClick={() => edit({ email: demoAccount.email, password: demoAccount.password, authError: '' })}>
                          Use demo account
                        </SilButton>
                      </div>
                    </form>
                  ) : scene.screen === 'otp' ? (
                    <form className="workflow-demo-auth-form" onSubmit={event => {
                      event.preventDefault();
                      verify();
                    }}>
                      <h3 data-workflow-heading tabIndex={-1}>Verify your sign-in</h3>
                      <p>Enter the six-digit demo code for <strong>{scene.email}</strong>.</p>
                      <SilOtp length={6} label="Verification code" value={scene.otp}
                        onSilOtpInput={event => edit({ otp: event.detail.value, authError: '' })} />
                      <p>Demo code <code>{demoAccount.otp}</code></p>
                      <div className="workflow-demo-auth-actions">
                        <SilButton size="sm" type="submit" variant="primary" disabled={scene.otp.length !== 6}
                          data-demo-pressed={scene.pressed === 'verify' || undefined}>Verify code</SilButton>
                        <SilButton size="sm" type="button" variant="ghost"
                          onSilClick={() => edit({ screen: 'login', otp: '', authError: '' })}>Back</SilButton>
                      </div>
                    </form>
                  ) : (
                    <div className="workflow-demo-auth-form">
                      <h3 data-workflow-heading tabIndex={-1}>You're signed in</h3>
                      <SilAlert variant="success" title="Verification successful" description="Opening your dashboard." />
                    </div>
                  )}
                  {scene.authError && <SilAlert variant="danger" title={scene.authError} />}
                </div>
                <div className="workflow-demo-poster workflow-demo-access-poster" data-template="orbit">
                  <div className="workflow-demo-art" aria-hidden="true" />
                  <div className="workflow-demo-access-profile"><SilAvatar name="Maya Chen" tone="accent" /> Maya Chen</div>
                  <div className="workflow-demo-poster-caption">
                    <span>Northstar Studio</span>
                    <strong>Your release workspace</strong>
                    <p>Sample account. No email is sent.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="workflow-demo-body">
                <div className="workflow-demo-dashboard">
                  <div className="workflow-demo-heading">
                    <h3 data-workflow-heading tabIndex={-1}>Dashboard</h3>
                    <div className="workflow-demo-access-profile"><SilAvatar name="Maya Chen" tone="accent" /> Maya Chen</div>
                  </div>
                  <div className="workflow-demo-metrics">
                    <div className="workflow-demo-metric"><span>Published releases</span><strong>{scene.published ? 13 : 12}</strong></div>
                    <div className="workflow-demo-metric"><span>Audience</span><strong>2,840</strong></div>
                    <div className="workflow-demo-metric"><span>Release checklist</span><SilProgress size="sm" value={scene.published ? 100 : 75} label="Release checklist" /></div>
                  </div>
                </div>
                <div className="workflow-demo-form">
                  <div className="workflow-demo-heading">
                    <h3>New release</h3>
                    <SilBadge size="sm" variant={scene.published ? 'success' : 'neutral'} dot>
                      {scene.published ? 'Published' : 'Draft'}
                    </SilBadge>
                  </div>
                  <div className="workflow-demo-fields">
                    <SilInput size="sm" label="Release name" placeholder="Name your release" value={scene.title}
                      onSilInput={event => edit({ title: event.detail.value, published: false })} />
                    <SilInput size="sm" label="Announcement" placeholder="Write a short announcement" value={scene.note}
                      onSilInput={event => edit({ note: event.detail.value, published: false })} />
                  </div>
                  <div className="workflow-demo-options">
                    <SilSelect size="sm" aria-label="Audience" value={scene.audience}
                      onSilSelectChange={event => {
                        const value = event.detail.value;
                        if (value === 'team' || value === 'customers') edit({ audience: value, published: false });
                      }}>
                      <option value="team">{audiences.team}</option>
                      <option value="customers">{audiences.customers}</option>
                    </SilSelect>
                    <SilSwitch size="sm" checked={scene.notify} onSilSwitchChange={event => edit({ notify: event.detail.checked, published: false })}>
                      Notify audience
                    </SilSwitch>
                  </div>

                  <div className="workflow-demo-action">
                    <SilPopover label="Review release" align="start" open={scene.review}
                      data-demo-pressed={scene.pressed === 'review' || undefined}
                      onSilPopoverOpenChange={event => edit({ review: event.detail.open })}>
                      <div className="workflow-demo-review">
                        <strong>Ready to publish?</strong>
                        <p>{ready ? `${scene.title} · ${audiences[scene.audience]} · ${template.name}` : 'Add a release name and announcement to continue.'}</p>
                        <SilButton size="sm" variant="primary" disabled={!ready}
                          data-demo-pressed={scene.pressed === 'publish' || undefined}
                          onSilClick={() => edit({ review: false, published: true })}>
                          Publish release
                        </SilButton>
                      </div>
                    </SilPopover>
                  </div>
                </div>

                <div className="workflow-demo-preview">
                  <div className="workflow-demo-heading">
                    <h3>Release preview</h3>
                    <span>{template.name}</span>
                  </div>
                  <SilCarousel size="sm" label="Announcement templates" index={scene.slide} loop
                    onSilCarouselChange={event => {
                      if (event.detail.index !== scene.slide) edit({ slide: event.detail.index, published: false });
                    }}>
                    {templates.map(item => (
                      <SilCarouselSlide key={item.id}>
                        <div className="workflow-demo-poster" data-template={item.id}>
                          <div className="workflow-demo-art" aria-hidden="true" />
                          <div className="workflow-demo-poster-caption">
                            <span>{item.caption}</span>
                            <strong>{scene.title || 'Your next release'}</strong>
                            <p>{scene.note || 'Add an announcement to see it here.'}</p>
                          </div>
                        </div>
                      </SilCarouselSlide>
                    ))}
                  </SilCarousel>
                </div>

                {scene.published && (
                  <div className="workflow-demo-feedback">
                    <SilAlert variant="success" title="Release published"
                      description={scene.notify ? `${audiences[scene.audience]} notified in this demo.` : `${scene.title} is live in this demo.`}
                      dismissible onSilAlertDismiss={() => edit({ published: false })} />
                  </div>
                )}
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
