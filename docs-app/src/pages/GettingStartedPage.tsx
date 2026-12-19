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
  usePageMeta('Getting started', 'Install Silica UI 1.1.0 and use web components in HTML, React, Vue or Angular.');

  return (
    <DocumentationPage
      area="getting-started"
      title="Getting started"
      description="Install Silica UI 1.1.0 and add your first web component."
      sections={START_SECTIONS}
    >
      <section id="installation" className="catalog-detail-section">
        <h2>Installation</h2>
        <p>Use Node.js {PACKAGE_INFO.nodeEngines.replace('>=', '')} or later. Install the package with your preferred package manager.</p>
        <PackageInstall />
      </section>

      <section id="usage" className="catalog-detail-section">
        <h2>Usage</h2>
        <p>Choose your framework to copy a working button example. React and Vue wrappers register their own components; native HTML and Angular use the registration imports.</p>
        <ExampleCard example={firstComponent} initialTab="code" />
      </section>

      <section id="theming" className="catalog-detail-section">
        <h2>Theme &amp; styling</h2>
        <p>Load the tokens once and set the theme on your application root. Choose Graphite, Chalk, Atelier, or Nocturne.</p>
        <CatalogCode language="ts" filename="main.js" code={`import 'silica-ui/tokens.css';\n\ndocument.documentElement.dataset.theme = 'dark';`} />
        <p>Customize components with CSS variables. See the <Link className="docs-inline-link" to="/design-system#themes">design system</Link> for theme setup in each framework and the complete token reference.</p>
      </section>
    </DocumentationPage>
  );
}
