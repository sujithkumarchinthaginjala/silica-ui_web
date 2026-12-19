import { Footer } from '../components/Footer';
import { Link } from 'react-router-dom';
import { InstallButton } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { ComponentsMasonryGallery } from '../components/ComponentsMasonryGallery';
import { usePageMeta } from '../utils/seo';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { SilicaLogoMark } from '../components/SilicaLogoMark';

export default function HomePage() {
  usePageMeta(
    PACKAGE_INFO.name,
    'Still, until lifted. Then a trace of light. Explore Silica UI Web Components, React wrappers, Chalk & Graphite design tokens, and interactive examples.'
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="home-header">
        <Link to="/" className="home-title" aria-label="Silica UI home"><SilicaLogoMark className="home-brand-mark" /><span>silica ui</span></Link>
        <nav className="water-hero-nav" aria-label="Primary destinations">
          <Link to="/getting-started">Docs</Link>
          <Link to="/components">Components</Link>
          <Link to="/design-system">Design System</Link>
          <Link to="/examples">Examples</Link>
        </nav>
        <div className="home-install"><InstallButton /></div>
      </header>

      <main className="home-drafting-shell">
        <HeroSection />
        <ComponentsMasonryGallery />
      </main>

      <Footer />
    </div>
  );
}

