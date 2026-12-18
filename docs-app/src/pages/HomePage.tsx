import { Footer } from '../components/Footer';
import { useEffect, useState } from 'react';
import { InstallButton } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { ComponentsMasonryGallery } from '../components/ComponentsMasonryGallery';
import { usePageMeta } from '../utils/seo';

// Keep the command dismissed across client-side navigation until a full reload.
let dismissed = false;

export default function HomePage() {
  const [showInstall, setShowInstall] = useState(!dismissed);
  useEffect(() => {
    if (!showInstall) return;
    const dismissOnScroll = () => {
      if (window.scrollY <= 0) return;
      dismissed = true;
      setShowInstall(false);
    };
    dismissOnScroll();
    window.addEventListener('scroll', dismissOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', dismissOnScroll);
  }, [showInstall]);

  usePageMeta(
    'Documentation & Showcase',
    'Still, until lifted. Then a trace of light. Explore Silica UI Web Components, React wrappers, Chalk & Graphite design tokens, and interactive examples.'
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <span className="home-title">silica ui</span>
      {showInstall && <div className="home-install"><InstallButton /></div>}

      <main className="home-drafting-shell">
        <HeroSection />
        <ComponentsMasonryGallery />
      </main>

      <Footer />
    </div>
  );
}
