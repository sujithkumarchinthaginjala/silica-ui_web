import 'silica-ui/register';
import { useEffect } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { Footer } from '../components/Footer';
import { HomeHeader } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { ComponentsMasonryGallery } from '../components/ComponentsMasonryGallery';
import { usePageMeta } from '../utils/seo';

export default function HomePage({ onOpenSearch, searchOpen }: { onOpenSearch: () => void; searchOpen: boolean }) {
  usePageMeta();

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
      <HomeHeader onOpenSearch={onOpenSearch} searchOpen={searchOpen} />

      <main className="home-drafting-shell" id="home-main">
        <HeroSection />
        <ComponentsMasonryGallery />
      </main>

      <Footer />
    </div>
  );
}

