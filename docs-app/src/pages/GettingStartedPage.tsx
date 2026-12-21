import { Link } from 'react-router-dom';
import { DocumentationPage } from '../components/DocumentationShell';
import { CatalogCode, ExampleCard, PackageInstall } from '../components/DocumentationPreview';
import { START_SECTIONS } from '../data/documentation';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { usePageMeta } from '../utils/seo';

const firstComponent = {
  title: 'Button example',
  markup: '<sil-button variant="accent">Continue</sil-button>',
};

export default function GettingStartedPage() {
  usePageMeta('Getting started', 'Install Silica UI 1.1.1 and use web components in HTML, React, Vue or Angular.');

  return (
    <DocumentationPage
      area="getting-started"
      title="Getting started"
      description="Install Silica UI 1.1.1 and add your first web component."
      sections={START_SECTIONS}
    >
      <section id="installation" className="catalog-detail-section">
        <h2>Installation</h2>
        <p>Use Node.js {PACKAGE_INFO.nodeEngines.replace('>=', '')} or later. Install the package with your preferred package manager.</p>
        <PackageInstall />
        <p>Silica UI 1.1.1 includes 59 component families and zero library runtime dependencies. React, Vue and Angular adapters are available as separate imports with optional framework peers.</p>
      </section>

      <section id="usage" className="catalog-detail-section">
        <h2>Usage</h2>
        <p>Choose your framework to copy a working button example. React and Vue wrappers register their own components; native HTML and Angular use the registration imports.</p>
        <ExampleCard example={firstComponent} initialTab="code" />
        <p>Use individual registration imports for the components you need, or import <code>silica-ui/register</code> to register the full library.</p>
      </section>

      <section id="theming" className="catalog-detail-section">
        <h2>Theme &amp; styling</h2>
        <p>Load the tokens once and use the public theme helpers to select Graphite, Chalk, Atelier or Nocturne. The system option follows the current light or dark preference.</p>
        <CatalogCode language="ts" filename="main.js" code={`import 'silica-ui/tokens.css';\nimport { setTheme, getTheme, toggleTheme } from 'silica-ui';\n\nsetTheme('dark'); // light | dark | atelier | nocturne | system\nconsole.log(getTheme());\n// toggleTheme() switches the current light/dark polarity.`} />
        <p>Add a <Link className="docs-inline-link" to="/components/theme-switch">Theme Switch</Link> for a built-in palette selector. See the <Link className="docs-inline-link" to="/design-system#themes">design system</Link> for framework setup and semantic CSS tokens.</p>
      </section>
    </DocumentationPage>
  );
}
