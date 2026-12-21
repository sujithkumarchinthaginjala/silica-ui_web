import { PACKAGE_INFO } from '../constants/packageInfo';
import { GitHubStarTag } from './GitHubStarTag';
import { ExternalLinkIcon } from './Icons';
import { SilicaLogoMark } from './SilicaLogoMark';
import '../styles/footer.css';

export function Footer() {
  return (
    <footer aria-label="Silica UI footer" className="site-footer drawing-footer">
      <div className="drawing-footer-inner">
        <div className="drawing-footer-brand">
          <SilicaLogoMark className="drawing-footer-mark" />
          <div><strong>Silica UI</strong><p>v{PACKAGE_INFO.version} · {PACKAGE_INFO.license} License</p></div>
        </div>
        <div className="drawing-footer-links">
          <GitHubStarTag />
          <a href={PACKAGE_INFO.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub <ExternalLinkIcon /></a>
          <a href={PACKAGE_INFO.npmUrl} target="_blank" rel="noopener noreferrer">npm <ExternalLinkIcon /></a>
        </div>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })}>Back to top ↑</button>
        <p className="drawing-footer-credit">Crafted by Sujith kumar &amp; Sasi vardhan</p>
      </div>
    </footer>
  );
}
