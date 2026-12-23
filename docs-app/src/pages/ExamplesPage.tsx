import 'silica-ui/register';
import { Link } from 'react-router-dom';
import { DocumentationPage } from '../components/DocumentationShell';
import { ExampleCard } from '../components/DocumentationPreview';
import { ExampleCssClasses } from '../components/CssBundleReference';
import { EXAMPLE_SECTIONS } from '../data/documentation';
import { WORKFLOW_EXAMPLES } from '../data/workflowExamples';
import { CATALOG } from '../data/catalog';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { usePageMeta } from '../utils/seo';

export default function ExamplesPage() {
  usePageMeta('Examples', 'Compose Silica UI ' + PACKAGE_INFO.version + ' web components into interactive application workflows.');
  return (
    <DocumentationPage area="examples" title="Examples" description="Explore complete application screens, interact with live previews, and copy the implementation in HTML, React, Vue or Angular." sections={EXAMPLE_SECTIONS}>
      {WORKFLOW_EXAMPLES.map(example => (
        <section key={example.id} id={example.id} className="catalog-detail-section workflow-section">
          <h2>{example.title}</h2>
          <p>{example.description}</p>
          <ExampleCard example={example} wide themeable />
          <ExampleCssClasses markup={example.markup} />
          <div className="workflow-components" aria-label="Components used">
            <span>Components used</span>
            {example.components.map(id => <Link key={id} to={`/components/${id}`}>{CATALOG.find(item => item.id === id)?.name ?? id}</Link>)}
          </div>
        </section>
      ))}
    </DocumentationPage>
  );
}




