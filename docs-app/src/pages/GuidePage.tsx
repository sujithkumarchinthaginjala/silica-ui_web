import { useState, type ComponentProps } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SilButton, SilInput, SilOtp } from 'silica-ui/react';
import { DocumentationShell, OnThisPage } from '../components/DocumentationShell';
import { CatalogCode, PackageInstall, useClientReady } from '../components/DocumentationPreview';
import { ArrowRightIcon } from '../components/Icons';
import guides from '../data/guides.json';
import { usePageMeta } from '../utils/seo';

const groups = [
  { id: 'setup', label: 'Getting started' },
  { id: 'frameworks', label: 'Framework integration' },
  { id: 'styling', label: 'Styling' },
  { id: 'interaction', label: 'Events and forms' },
  { id: 'examples', label: 'Worked examples' },
];

function GuideIndex() {
  return (
    <DocumentationShell area="guides" sections={groups}>
      <main className="catalog-overview guide-index" id="catalog-main">
        <div className="catalog-page-intro">
          <h1>Developer guides</h1>
          <p>Build your first page with Silica UI in HTML, React, Vue or Angular. Then learn how to style it, respond to user input and validate a form. Each guide includes working code and a check you can run in your browser.</p>
        </div>
        {groups.map(group => (
          <section key={group.id} id={group.id} className="catalog-group">
            <h2>{group.label}</h2>
            <ul className="catalog-index-list">
              {guides.filter(guide => guide.group === group.id).map(guide => (
                <li key={guide.slug}>
                  <Link to={'/guides/' + guide.slug} className="catalog-index-link">
                    <span className="catalog-index-name">{guide.title}</span>
                    <span className="catalog-index-description">{guide.description}</span>
                    <ArrowRightIcon />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </DocumentationShell>
  );
}

function Counter() {
  const [count, setCount] = useState(0);
  return <div className="sil-stack sil-gap-3">
    <SilButton className="sil-self-start" onSilClick={() => setCount(value => value + 1)}>Add one</SilButton>
    <p aria-live="polite">Count: {count}</p>
  </div>;
}

function ThemeExample() {
  const [dark, setDark] = useState(false);
  return <div data-theme={dark ? 'dark' : 'light'} className="sil-stack sil-gap-3 sil-p-4 sil-radius-lg"
    style={{ background: 'var(--sil-surface)', color: 'var(--sil-text)' }}>
    <strong>Workspace settings</strong>
    <SilButton className="sil-self-start" onSilClick={() => setDark(value => !value)}>Switch theme</SilButton>
  </div>;
}

function EventExample() {
  const [name, setName] = useState('');
  return <div className="sil-stack sil-gap-3">
    <SilInput name="project" label="Project name" onSilInput={event => setName(event.detail.value)} />
    <p>Preview: {name || 'Untitled'}</p>
  </div>;
}

function FormExample() {
  const [name, setName] = useState('');
  return <form className="sil-stack sil-gap-3" onSubmit={event => {
    event.preventDefault();
    setName(String(new FormData(event.currentTarget).get('project')));
  }}>
    <SilInput name="project" label="Project name" required />
    <button className="guide-submit" type="submit">Submit project</button>
    <p role="status">{name && 'Submitted: ' + name}</p>
  </form>;
}

function OtpExample() {
  const [complete, setComplete] = useState(false);
  return <div className="sil-stack sil-gap-3">
    <SilOtp name="code" label="Verification code" length={6} required
      onSilOtpInput={event => setComplete(event.detail.complete)} />
    <p aria-live="polite">{complete ? 'Code complete.' : 'Enter six digits.'}</p>
  </div>;
}

type GuideContent = {
  setup: string;
  explanation: string;
  files: ComponentProps<typeof CatalogCode>[];
  Demo: () => React.ReactNode;
  check: string;
  next: { to: string; label: string };
};

const htmlProject = 'In a vanilla Vite project, replace index.html with the example below and run npm run dev. Vite resolves the package imports in the module script.';
const examples: Record<string, GuideContent> = {
  'install-web-components': {
    setup: 'For a new project, run the commands below first, then install Silica UI in the project directory. If you already have a Vite app, start with the installation command.',
    explanation: 'Keep the module script in index.html. Import the stylesheet once in the entry file. Each registration import defines a family of custom elements in the browser. To register every family at once, import silica-ui/register.',
    files: [
      { filename: 'index.html', language: 'html', code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>My first Silica UI page</title>
  </head>
  <body>
    <sil-button>Add one</sil-button>
    <p aria-live="polite">Count: 0</p>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>` },
      { filename: 'src/main.js', language: 'ts', code: `import 'silica-ui/all.css';
import 'silica-ui/register/button';

const button = document.querySelector('sil-button');
const output = document.querySelector('p');
let count = 0;
button.addEventListener('sil-click', () => {
  count += 1;
  output.textContent = 'Count: ' + count;
});` },
    ],
    Demo: Counter,
    check: 'Run npm run dev and open the URL printed by Vite. Activate Add one twice. The count should reach 2. If the button looks like plain text, check that the script path matches your file and the registration import runs in the browser.',
    next: { to: '/guides/css-themes', label: 'Style the page with CSS tokens and themes' },
  },
  'custom-elements-in-react': {
    setup: 'In a Vite TypeScript project with React 18 or 19, keep the root element in index.html and replace src/main.tsx with the code below.',
    explanation: 'Import the wrappers you use from silica-ui/react. Each wrapper registers its custom element and connects the native event to a React prop. Here, onSilClick handles sil-click, and the functional state update uses the latest count.',
    files: [{ filename: 'src/main.tsx', language: 'tsx', code: `import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SilButton } from 'silica-ui/react';
import 'silica-ui/all.css';

function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <SilButton onSilClick={() => setCount(n => n + 1)}>Add one</SilButton>
      <p aria-live="polite">Count: {count}</p>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);` }],
    Demo: Counter,
    check: 'Run npm run dev. Click Add one, then focus it with Tab and press Enter. Each activation should add exactly one. For a text field, use onSilInput and read event.detail.value to update your state.',
    next: { to: '/guides/custom-events', label: 'Read custom event data' },
  },
  'web-components-in-vue': {
    setup: 'Use Vue 3.3 or later. In a Vite Vue project, keep the existing main.js that mounts App.vue and replace the contents of App.vue.',
    explanation: 'Import the Vue wrapper in script setup. It registers the custom element and forwards template listeners to it. The ref holds the count. Vue unwraps it in the template and updates the displayed value when sil-click fires.',
    files: [{ filename: 'src/App.vue', language: 'vue', code: `<script setup>
import { ref } from 'vue';
import { SilButton } from 'silica-ui/vue';
import 'silica-ui/all.css';

const count = ref(0);
</script>

<template>
  <SilButton @sil-click="count++">Add one</SilButton>
  <p aria-live="polite">Count: {{ count }}</p>
</template>` }],
    Demo: Counter,
    check: 'Run npm run dev and click Add one twice. The counter should show 2. For a field with two-way binding, import SilInput from the same package and bind v-model to a string ref.',
    next: { to: '/guides/form-validation', label: 'Build a form with native validation' },
  },
  'web-components-in-angular': {
    setup: 'Use a standalone project with Angular 17 or later. Keep the app-root element in src/index.html. Add the CSS import to the global stylesheet and use the following entry file.',
    explanation: 'Register the custom element once before bootstrapping the app. CUSTOM_ELEMENTS_SCHEMA lets the standalone component use hyphenated HTML tags. Put the event name in parentheses to bind it to a template expression.',
    files: [
      { filename: 'src/styles.css', language: 'css', code: "@import 'silica-ui/all.css';" },
      { filename: 'src/main.ts', language: 'angular', code: `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import 'silica-ui/register/button';

@Component({
  selector: 'app-root',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <sil-button (sil-click)="count = count + 1">Add one</sil-button>
    <p aria-live="polite">Count: {{ count }}</p>
  \`
})
class App {
  count = 0;
}

bootstrapApplication(App);` },
    ],
    Demo: Counter,
    check: 'Run ng serve and activate Add one. The count should increase. If Angular reports an unknown element, check the schema on the component that owns the template. If the tag appears as plain text, check the registration import.',
    next: { to: '/guides/form-validation', label: 'Learn how custom elements participate in forms' },
  },
  'css-themes': {
    setup: htmlProject,
    explanation: 'Use all.css for the complete set of tokens, base styles, layout classes and utilities. Put data-theme on the document root for an app-wide theme or on a container to limit its scope. Use variables such as --sil-text for your own markup so it follows the same palette.',
    files: [{ filename: 'index.html', language: 'html', code: `<style>
  .panel {
    background: var(--sil-surface);
    color: var(--sil-text);
  }
</style>
<section class="panel sil-stack sil-gap-3 sil-p-4 sil-radius-lg" data-theme="light">
  <strong>Workspace settings</strong>
  <sil-button class="sil-self-start">Switch theme</sil-button>
</section>
<script type="module">
  import 'silica-ui/all.css';
  import 'silica-ui/register/button';

  const panel = document.querySelector('.panel');
  panel.querySelector('sil-button').addEventListener('sil-click', () => {
    panel.dataset.theme = panel.dataset.theme === 'light' ? 'dark' : 'light';
  });
</script>` }],
    Demo: ThemeExample,
    check: 'Switch themes twice. The panel and its contents should change colors together, while the surrounding page keeps its theme. Inspect the panel in your browser to see how sil-gap-3 sets the space between rows and sil-p-4 adds padding.',
    next: { to: '/design-system#css-bundles', label: 'Compare CSS bundles and explore the class reference' },
  },
  'custom-events': {
    setup: htmlProject,
    explanation: 'Custom elements send data through CustomEvent.detail. Choose the event that matches the interaction. For live updates, listen to sil-input on the field. For a committed change, use sil-input-change. Use textContent to display user-entered text safely.',
    files: [{ filename: 'index.html', language: 'html', code: `<sil-input name="project" label="Project name"></sil-input>
<p>Preview: <span id="preview">Untitled</span></p>
<script type="module">
  import 'silica-ui/all.css';
  import 'silica-ui/register/input';

  const field = document.querySelector('sil-input');
  const preview = document.getElementById('preview');
  field.addEventListener('sil-input', event => {
    preview.textContent = event.detail.value || 'Untitled';
  });
</script>` }],
    Demo: EventExample,
    check: 'Type a project name. The preview should change on every keystroke. Clear the field to restore Untitled. To adapt the pattern to another element, find its event name and detail fields under API reference in the component catalog.',
    next: { to: '/guides/form-validation', label: 'Collect and validate submitted form values' },
  },
  'form-validation': {
    setup: htmlProject,
    explanation: 'A form-associated custom element can participate in browser validation and form submission. Give each field a label for users and a name for FormData. The browser checks required fields before firing submit. In this example the handler prevents navigation and displays the submitted name.',
    files: [{ filename: 'index.html', language: 'html', code: `<form class="sil-stack sil-gap-3">
  <sil-input name="project" label="Project name" required></sil-input>
  <button type="submit">Submit project</button>
  <p role="status"></p>
</form>
<script type="module">
  import 'silica-ui/all.css';
  import 'silica-ui/register/input';

  const form = document.querySelector('form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    form.querySelector('[role="status"]').textContent =
      'Submitted: ' + data.get('project');
  });
</script>` }],
    Demo: FormExample,
    check: 'Submit the empty form. The browser should block submission and flag the required field. Enter a project name and submit again. Check that the displayed name matches your entry. In production, validate the submitted values on your server too.',
    next: { to: '/guides/otp-input-html', label: 'Try a verification code field' },
  },
  'otp-input-html': {
    setup: htmlProject,
    explanation: 'Choose a length that matches the code issued by your server. The sil-otp-input event reports whether every position has a digit. Keep the code out of status messages and send it to your server for verification when the user submits the form.',
    files: [{ filename: 'index.html', language: 'html', code: `<sil-otp name="code" label="Verification code" length="6" required></sil-otp>
<p id="status" aria-live="polite">Enter six digits.</p>
<script type="module">
  import 'silica-ui/register/otp';
  import 'silica-ui/all.css';

  const field = document.querySelector('sil-otp');
  const status = document.getElementById('status');
  field.addEventListener('sil-otp-input', event => {
    status.textContent = event.detail.complete ? 'Code complete.' : 'Enter six digits.';
  });
</script>` }],
    Demo: OtpExample,
    check: 'Type or paste six digits. The status should change to Code complete. Delete one digit and the prompt should return. The status confirms the field length. Your server must check the code and its expiration time.',
    next: { to: '/components/otp#api', label: 'Review OTP attributes, methods and events' },
  },
};

const sections = [
  { id: 'installation', label: 'Installation' },
  { id: 'usage', label: 'Source code' },
  { id: 'example', label: 'Live example' },
  { id: 'verification', label: 'Check your work' },
];

export default function GuidePage() {
  const { slug } = useParams();
  const interactive = useClientReady();
  usePageMeta();
  const guide = guides.find(item => item.slug === slug);
  if (!guide) return <GuideIndex />;

  const { setup, explanation, files, Demo, check, next } = examples[guide.slug];
  return (
    <DocumentationShell area="guides" sections={sections}>
      <div className="catalog-detail-shell">
        <main className="catalog-detail guide-article" id="catalog-main">
          <div className="catalog-breadcrumb">
            <Link to="/getting-started">Getting started</Link><span>/</span>
            <Link to="/guides">Developer guides</Link>
          </div>
          <div className="catalog-page-intro"><h1>{guide.title}</h1><p>{guide.description}</p></div>
          <section id="installation" className="catalog-detail-section">
            <h2>Installation</h2>
            <p>{setup}</p>
            {guide.slug === 'install-web-components' && (
              <CatalogCode filename="Terminal" language="bash" code={`npm create vite@latest my-app -- --template vanilla
cd my-app
npm install`} />
            )}
            <PackageInstall />
          </section>
          <section id="usage" className="catalog-detail-section">
            <h2>Source code</h2>
            <p>{explanation}</p>
            {files.map(file => <CatalogCode key={file.filename} {...file} />)}
          </section>
          <section id="example" className="catalog-detail-section">
            <h2>Live example</h2>
            <div className="catalog-preview" inert={!interactive}><div className="catalog-preview-body"><Demo /></div></div>
          </section>
          <section id="verification" className="catalog-detail-section">
            <h2>Check your work</h2>
            <p>{check}</p>
          </section>
          <div className="catalog-pagination">
            <Link to="/guides"><span>All guides</span><strong>Developer guides</strong></Link>
            <Link to={next.to}><span>Next</span><strong>{next.label}</strong></Link>
          </div>
        </main>
        <OnThisPage />
      </div>
    </DocumentationShell>
  );
}
