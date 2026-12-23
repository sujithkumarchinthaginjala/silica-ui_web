import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { GitHubStarTag } from './GitHubStarTag';
import { ExternalLinkIcon } from './Icons';
import { SilicaLogoMark } from './SilicaLogoMark';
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
    const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    footerRef.current.style.setProperty('--caustic-x', `${x}px`);
    footerRef.current.style.setProperty('--caustic-y', `${y}px`);
  };

  return (
    <footer ref={footerRef} onPointerMove={handlePointerMove} aria-label="Silica UI footer" className="site-footer caustic-footer">
      {/* Subtle submerged ghost wordmark */}
      <div aria-hidden="true" className="caustic-watermark">SILICA UI</div>

      <div aria-hidden="true" className="caustic-seam">
        <div className="caustic-seam-baseline" />
        {!reducedMotion && (
          <div className="caustic-pointer-glint">
            <div className="caustic-pointer-line" />
            <div className="caustic-pointer-aura" />
          </div>
        )}
      </div>

      <div className="caustic-footer-inner">
        <div className="caustic-footer-main">
          <div className="caustic-brand-block">
            <div className="caustic-brand-row">
              <SilicaLogoMark className="caustic-brand-mark" />
              <span className="caustic-footer-brand">silica ui</span>
            </div>
          </div>

          <div className="caustic-external-links">
            <GitHubStarTag />
            <a href={PACKAGE_INFO.repositoryUrl} target="_blank" rel="noopener noreferrer" className="caustic-pill-link">
              GitHub <ExternalLinkIcon />
            </a>
            <a href={PACKAGE_INFO.npmUrl} target="_blank" rel="noopener noreferrer" className="caustic-pill-link">
              npm <ExternalLinkIcon />
            </a>
          </div>
        </div>

        <div className="caustic-footer-bottom">
          <p className="caustic-meta">
            Silica UI v{PACKAGE_INFO.version}
            <span aria-hidden="true" className="caustic-dot">·</span>
            {PACKAGE_INFO.license} License
          </p>
          <p className="caustic-footer-credit">Crafted by Sujith kumar &amp; Sasi vardhan</p>
          <button
            type="button"
            className="caustic-back-to-top"
            onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
          >
            Back to top{' '}
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 13V3M4 7l4-4 4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
