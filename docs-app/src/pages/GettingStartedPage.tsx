import 'silica-ui/register/button';
import { Link } from 'react-router-dom';
import { DocumentationPage } from '../components/DocumentationShell';
import { CatalogCode, ExampleCard, PackageInstall } from '../components/DocumentationPreview';
import { CssBundleImports, CssBundleLinks } from '../components/CssBundleReference';
import { START_SECTIONS } from '../data/documentation';

import { PACKAGE_INFO } from '../constants/packageInfo';
import { usePageMeta } from '../utils/seo';

const firstComponent = {
  title: 'Button example',
  markup: '<sil-button variant="accent">Continue</sil-button>',
};

export default function GettingStartedPage() {
  usePageMeta('Getting started', 'Install Silica UI ' + PACKAGE_INFO.version + ' and use web components in HTML, React, Vue or Angular.');

  return (
    <DocumentationPage
      area="getting-started"
      title="Getting started"
      description={`Install Silica UI ${PACKAGE_INFO.version} and add your first web component.`}
      sections={START_SECTIONS}
    >
      <section id="installation" className="catalog-detail-section">
        <h2>Installation</h2>
        <p>Use Node.js {PACKAGE_INFO.nodeEngines.replace('>=', '')} or later. Install the package with your preferred package manager.</p>
        <PackageInstall />
        <p>Silica UI {PACKAGE_INFO.version} includes 59 component families (72 custom elements), five CSS bundles and zero library runtime dependencies. React, Vue and Angular adapters are available as separate imports with optional framework peers.</p>
      </section>

      <section id="usage" className="catalog-detail-section">
        <h2>Usage</h2>
        <p>Choose your framework to copy a working button example. React and Vue wrappers register their own components; native HTML and Angular use the registration imports.</p>
        <ExampleCard example={firstComponent} initialTab="code" />
        <p>Use individual registration imports for the components you need, or import <code>silica-ui/register</code> to register the full library. The package reports {PACKAGE_INFO.registrationSize.minified} minified and {PACKAGE_INFO.registrationSize.gzip} gzipped for full registration in a production Vite build, excluding framework runtimes.</p>
        <h3>Start a new project</h3>
        <CatalogCode language="bash" filename="Terminal" code={`npm create vite@6 my-silica-app -- --template vanilla-ts\ncd my-silica-app\nnpm install\nnpm install silica-ui@${PACKAGE_INFO.version}\nnpm run dev`} />
        <p>Replace the starter markup in <code>index.html</code> with the example's HTML elements, keeping the Vite module script that loads <code>src/main.ts</code>. Replace the starter JavaScript in that file with the example's script contents. For an existing React or Vue project, paste the chosen component into a TSX file or Vue single-file component and render it in your application.</p>
        <h3>Developer guides</h3>
        <p>Start with <Link className="docs-inline-link" to="/guides/install-web-components">HTML and JavaScript</Link> or choose a framework guide for <Link className="docs-inline-link" to="/guides/custom-elements-in-react">React</Link>, <Link className="docs-inline-link" to="/guides/web-components-in-vue">Vue</Link> or <Link className="docs-inline-link" to="/guides/web-components-in-angular">Angular</Link>. Each guide shows where to put the imports and how to check your first interaction.</p>
        <p>Once your app is running, <Link className="docs-inline-link" to="/guides/css-themes">apply a theme</Link>, <Link className="docs-inline-link" to="/guides/custom-events">handle custom events</Link> or <Link className="docs-inline-link" to="/guides/form-validation">validate a form</Link>. <Link className="docs-inline-link" to="/guides">Browse all developer guides</Link>.</p>
        <h3>Framework integration</h3>
        <ul>
          <li>React 18 and 19 use <code>silica-ui/react</code>. Listen through wrapper event props such as <code>onSilClick</code>.</li>
          <li>Vue 3.3+ uses <code>silica-ui/vue</code>. For native <code>sil-*</code> tags instead, configure the Vue compiler's <code>isCustomElement</code> to recognize the prefix.</li>
          <li>Angular 17+ uses native elements with <code>CUSTOM_ELEMENTS_SCHEMA</code>. Add <code>@import 'silica-ui/all.css';</code> in the global stylesheet. For Angular Forms, import the corresponding value accessor from <code>silica-ui/angular</code>.</li>
          <li>For server-rendered applications, initialize registration and theme state in the browser entry point, then mount interactive components on the client.</li>
        </ul>
      </section>

      <section id="css-bundles" className="catalog-detail-section">
        <h2>CSS bundles</h2>
        <p>Import the full stylesheet once for ready-to-use layout and utility classes, or choose a smaller set. The component library also installs its shared theme tokens automatically.</p>
        <CssBundleImports />
        <CssBundleLinks />
        <p>For live specimens, individual imports and the CSS class reference, see the <Link className="docs-inline-link" to="/design-system#css-bundles">design system CSS guide</Link>.</p>
      </section>

      <section id="theming" className="catalog-detail-section">
        <h2>Theme &amp; styling</h2>
        <p>Initialize <code>setupTheme()</code> once before mounting your app. The controller applies the palette to <code>document.documentElement</code> for the entire app. With <code>system</code> as the default, it follows changes to the operating system appearance.</p>
        <CatalogCode language="ts" filename="theme.ts" code={`import 'silica-ui/all.css';
import { setupTheme } from 'silica-ui';

export const theme = setupTheme({
  default: 'system',
  storageKey: 'my-app:theme',
});`} />
        <p>With 1.3.0, use one controller at the document root. Remove per-component theme attributes and any target argument from earlier theme calls.</p>
        <p>Import this file from your browser entry point. The storage key restores the last choice on reload and synchronizes open tabs. Omit it for an in-memory preference.</p>
        <p>For HTML, import <code>silica-ui/register/theme-switch</code> in your entry point and place a <Link className="docs-inline-link" to="/components/theme-switch">Theme Switch</Link> on your settings page. It connects to the controller automatically.</p>
        <CatalogCode language="html" filename="index.html" code={`<sil-theme-switch mode="system" aria-label="Theme"></sil-theme-switch>`} />
        <p>Use the same options for the first paint and the runtime controller. Generate the script during your build and load it in the document head before the styles.</p>
        <CatalogCode language="ts" filename="theme-init.ts" code={`import { getThemeInitScript } from 'silica-ui';

export const initScript = getThemeInitScript({
  default: 'system',
  storageKey: 'my-app:theme',
});`} />
        <p>See the <Link className="docs-inline-link" to="/design-system#themes">framework examples</Link> and the <Link className="docs-inline-link" to="/guides/css-themes">CSS theme guide</Link>.</p>
      </section>

      <section id="events-and-helpers" className="catalog-detail-section">
        <h2>Events and JavaScript helpers</h2>
        <p>Native events expose typed <code>event.detail</code> payloads in TypeScript. Each component's API reference lists its supported events. For example, connect a prompt input to your application's request handler.</p>
        <CatalogCode language="ts" filename="main.ts" code={`import 'silica-ui/register/prompt-input';\nimport 'silica-ui/all.css';\n\nconst prompt = document.querySelector('sil-prompt-input');\nprompt?.addEventListener('sil-prompt-submit', event => {\n  const { value, model, attachments } = event.detail;\n  console.log(value, model, attachments);\n  // Call your application's AI service here.\n});`} />
        <p>Chat, file upload and AI components provide interaction and presentation. Connect their events and values to your own service for upload, persistence, authentication or AI responses.</p>
        <p>Use the notification helpers to show feedback after application actions.</p>
        <CatalogCode language="ts" filename="notifications.ts" code={`import { Toast, Snackbar } from 'silica-ui';\n\nToast.success('Project saved');\nSnackbar.show({ message: 'Invitation sent', variant: 'success' });`} />
        <p>For custom icons, use <code>registerIcons</code> with trusted SVG definitions and the <Link className="docs-inline-link" to="/components/icon">Icon component</Link>.</p>
      </section>
    </DocumentationPage>
  );
}
