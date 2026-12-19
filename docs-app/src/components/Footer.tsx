import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { ExternalLinkIcon } from './Icons';
import '../styles/footer.css';

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reducedMotion || !footerRef.current) return;
    const rect = footerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    footerRef.current.style.setProperty('--caustic-x', `${x}px`);
  };

  return (
    <footer ref={footerRef} onPointerMove={handlePointerMove} aria-label="Silica UI footer" className="site-footer caustic-footer">
      <div aria-hidden="true" className="caustic-seam">
        <div className="caustic-seam-baseline" />
        <div className="caustic-filament-a caustic-line-a" />
        <div className="caustic-filament-a caustic-glow-a" />
        <div className="caustic-filament-b caustic-line-b" />
        <div className="caustic-filament-b caustic-glow-b" />
        {!reducedMotion && (
          <div className="caustic-pointer-glint">
            <div className="caustic-pointer-line" />
            <div className="caustic-pointer-aura" />
          </div>
        )}
      </div>

      <div className="caustic-footer-inner">
        <div className="caustic-footer-main">
          <span className="caustic-footer-brand">silica ui</span>
          <div className="caustic-external-links">
            <a href={PACKAGE_INFO.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub <ExternalLinkIcon /></a>
            <a href={PACKAGE_INFO.npmUrl} target="_blank" rel="noopener noreferrer">npm <ExternalLinkIcon /></a>
          </div>
        </div>

        <div className="caustic-footer-bottom">
          <p>Silica UI v{PACKAGE_INFO.version} · {PACKAGE_INFO.license}</p>
          <p className="caustic-footer-credit">Crafted by Sujith kumar &amp; Sasi vardhan</p>
          <button type="button" className="caustic-back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}>
            Back to top <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
