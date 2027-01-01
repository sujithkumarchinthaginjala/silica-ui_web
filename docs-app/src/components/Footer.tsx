import { Link } from 'react-router-dom';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { GitHubStarTag } from './GitHubStarTag';
import { ExternalLinkIcon, ArrowRightIcon } from './Icons';
import { SilicaLogoMark } from './SilicaLogoMark';
import { FooterReflection } from './FooterReflection';
import '../styles/footer.css';

function backToTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
  document.querySelector<HTMLElement>('.catalog-skip')?.focus({ preventScroll: true });
}

export function Footer() {
  return (
    <footer aria-label="Silica UI footer" className="site-footer">
      <div className="footer-links">
        <Link to="/getting-started#installation" className="footer-release">
          <SilicaLogoMark className="footer-mark" />
          v{PACKAGE_INFO.version}
        </Link>
        <div className="footer-external">
          <a href={PACKAGE_INFO.repositoryUrl} target="_blank" rel="noopener noreferrer">
            GitHub <ExternalLinkIcon />
          </a>
          <GitHubStarTag />
          <a href={PACKAGE_INFO.npmUrl} target="_blank" rel="noopener noreferrer">
            npm <ExternalLinkIcon />
          </a>
        </div>
      </div>
      <FooterReflection />
      <div className="footer-colophon">
        <p>Crafted by Sujith kumar &amp; Sasi vardhan</p>
        <p>{PACKAGE_INFO.license} License</p>
        <button className="footer-top" type="button" onClick={backToTop}>
          Back to top
          <ArrowRightIcon />
        </button>
      </div>
    </footer>
  );
}
