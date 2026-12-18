import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { ExternalLinkIcon } from './Icons';
import '../styles/footer.css';

interface CoCreatorProfile {
  id: string;
  name: string;
  githubUrl: string;
  xUrl: string;
}

const CO_CREATORS: [CoCreatorProfile, CoCreatorProfile] = [
  {
    id: 'creator-one',
    name: 'Aarav Kumar',
    githubUrl: 'https://github.com',
    xUrl: 'https://x.com',
  },
  {
    id: 'creator-two',
    name: 'Rohan Mehta',
    githubUrl: 'https://github.com',
    xUrl: 'https://x.com',
  },
];

function GitHubGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="caustic-social-glyph">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function XGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="caustic-social-glyph is-x">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const footerRef = useRef<HTMLElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }

    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reducedMotion || !footerRef.current) return;
    const rect = footerRef.current.getBoundingClientRect();
    const xPx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    footerRef.current.style.setProperty('--caustic-x', `${xPx}px`);
  };

  return (
    <footer
      ref={footerRef}
      onPointerMove={handlePointerMove}
      aria-label="SILICA UI Footer and Credits"
      className="site-footer caustic-footer"
    >
      {/* Top Optical Caustic Seam */}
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

      <div className={`caustic-footer-inner ${visible ? 'is-visible' : ''}`}>
        {/* Monumental Display Wordmark Back-to-Top */}
        <div className="caustic-wordmark-row">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            }}
            aria-label="Back to top of SILICA UI"
            className="caustic-wordmark-link"
          >
            <span className="caustic-wordmark">
              {'Silica UI'.split('').map((char, idx) =>
                char === ' ' ? (
                  <span key={`footer-space-${idx}`} className="caustic-letter-space">
                    &nbsp;
                  </span>
                ) : (
                  <span key={`footer-ch-${idx}`} className="caustic-letter-box">
                    <span aria-hidden="true" className="caustic-letter-halo" />
                    <span className="caustic-letter-glyph">{char}</span>
                  </span>
                )
              )}
            </span>
          </a>
        </div>

        {/* Navigation Strip */}
        <nav className="caustic-docs-nav" aria-label="Footer documentation links">
          <Link to="/getting-started">Getting Started</Link>
          <Link to="/components">Components</Link>
          <Link to="/design-system">Design System</Link>
          <Link to="/examples">Examples</Link>
          <a href={PACKAGE_INFO.repositoryUrl} target="_blank" rel="noopener noreferrer">
            GitHub <ExternalLinkIcon />
          </a>
          <a href={PACKAGE_INFO.npmUrl} target="_blank" rel="noopener noreferrer">
            npm <ExternalLinkIcon />
          </a>
        </nav>

        {/* Minimal 3-Part Post Credits */}
        <div className="caustic-credits-grid">
          <div aria-hidden="true" className="caustic-credits-rule" />
          <p className="caustic-credits-meta">
            Silica UI v{PACKAGE_INFO.version} · Crafted in collaboration · {PACKAGE_INFO.license}
          </p>

          {CO_CREATORS.map((creator, idx) => (
            <div
              key={creator.id}
              className={`caustic-creator-item ${idx === 0 ? 'is-center' : 'is-end'}`}
            >
              <span aria-hidden="true" className="caustic-creator-halo" />
              <span className="caustic-creator-name">{creator.name}</span>

              <div className="caustic-creator-links">
                <a
                  href={creator.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${creator.name} on GitHub`}
                  className="caustic-social-link"
                >
                  <GitHubGlyph />
                  <span>GitHub</span>
                  <ExternalLinkIcon />
                </a>

                <span className="caustic-social-sep" aria-hidden="true">
                  /
                </span>

                <a
                  href={creator.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${creator.name} on X`}
                  className="caustic-social-link"
                >
                  <XGlyph />
                  <span>X</span>
                  <ExternalLinkIcon />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
