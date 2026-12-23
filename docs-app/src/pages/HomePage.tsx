import 'silica-ui/register';
import { useEffect } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { Footer } from '../components/Footer';
import { Link } from 'react-router-dom';
import { InstallButton } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { ComponentsMasonryGallery } from '../components/ComponentsMasonryGallery';
import { usePageMeta } from '../utils/seo';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { SilicaLogoMark } from '../components/SilicaLogoMark';
import { SearchIcon } from '../components/Icons';

export default function HomePage({ onOpenSearch, searchOpen }: { onOpenSearch: () => void; searchOpen: boolean }) {
  usePageMeta(
    PACKAGE_INFO.name,
    'Still, until lifted. Then a trace of light. Explore Silica UI Web Components, React wrappers, Chalk & Graphite design tokens, and interactive examples.'
  );

  useEffect(() => {
    if (searchOpen) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);
    function sync() {
      if (media.matches) {
        gsap.ticker.remove(tick);
        lenis?.destroy();
        lenis = null;
      } else if (!lenis) {
        lenis = new Lenis({ duration: 1.35, smoothWheel: true, touchMultiplier: 1.1 });
        gsap.ticker.add(tick);
      }
    }
    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, [searchOpen]);

  return (
    <div className="sil-app-shell">
      <a className="catalog-skip" href="#home-main">Skip to content</a>
      <header className="home-header">
        <Link to="/" className="home-title" aria-label="Silica UI home"><SilicaLogoMark className="home-brand-mark" /><span>silica ui</span></Link>
        <nav className="water-hero-nav" aria-label="Primary destinations">
          <Link to="/getting-started">Docs</Link>
          <Link to="/components">Components</Link>
          <Link to="/design-system">Design System</Link>
          <Link to="/examples">Examples</Link>
        </nav>
        <div className="home-install"><button type="button" className="home-search" aria-label="Search documentation" title="Search documentation (Ctrl / Cmd + K)" onClick={onOpenSearch}><SearchIcon /></button><InstallButton /></div>
      </header>

      <main className="home-drafting-shell" id="home-main">
        <HeroSection />
        <ComponentsMasonryGallery />
      </main>

      <Footer />
    </div>
  );
}

