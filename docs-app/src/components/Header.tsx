import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { useTheme } from '../context/ThemeContext';
import { copyToClipboard } from '../utils/clipboard';
import { CheckIcon, GitHubIcon, MenuIcon, MoonIcon, PlusIcon, SearchIcon, SunIcon } from './Icons';
import { SilicaLogoMark } from './SilicaLogoMark';
import '../styles/header.css';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenMobileMenu?: () => void;
}

const links = [
  { label: 'Docs', to: '/getting-started' },
  { label: 'Components', to: '/components' },
  { label: 'Design System', to: '/design-system' },
  { label: 'Examples', to: '/examples' },
];
const command = `npm i ${PACKAGE_INFO.name}`;

// Interpolate the same set of strands between four navigation prints.
function Ribbon({ scene }: { scene: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const current = useRef(0);
  useEffect(() => {
    const paths = Array.from(svg.current!.querySelectorAll('path'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = current.current;
    const start = performance.now();
    let frame = 0;
    function draw(now: number) {
      const t = reduced ? 1 : Math.min(1, (now - start) / 520);
      const phase = from + (scene - from) * (1 - (1 - t) ** 4);
      current.current = phase;
      paths.forEach((path, i) => {
        const strand = (i - 6) / 6;
        const points = Array.from({length: 57}, (_, j) => {
          const u = j / 56;
          const angle = u * Math.PI;
          const twist = Math.cos(angle * (2 + phase * .55) + phase);
          const wave = Math.sin(angle * 2 + phase * 1.7) * 7;
          const y = 19 + wave + strand * (9.5 * twist + 1.4);
          return (j ? 'L' : 'M') + (2 + u * 88).toFixed(1) + ' ' + y.toFixed(2);
        });
        path.setAttribute('d', points.join(' '));
      });
      if (t < 1 && from !== scene) frame = requestAnimationFrame(draw);
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [scene]);
  return (
    <svg ref={svg} className="mast-ribbon" viewBox="0 0 92 38" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth=".85" strokeLinecap="round">
      {Array.from({length:13}, (_, i) => <path key={i} />)}
    </svg>
  );
}

export function InstallButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    if (!await copyToClipboard(command, 'Install command copied')) return;
    window.clearTimeout(timer.current);
    setCopied(true);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button type="button" className="install-command" aria-label={`Copy ${command}`}
      data-copied={copied} onClick={copy} title={`Copy ${command}`}>
      {copied ? <CheckIcon /> : (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="m3 4.5 4 4.5-4 4.5M9 13.5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <code>{copied ? 'Copied!' : command}</code>
    </button>
  );
}

export function Header({ onOpenSearch, onOpenMobileMenu }: HeaderProps) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const active = links.findIndex(link => pathname === link.to || pathname.startsWith(link.to + '/'));
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const themeLabel = `Switch to ${theme === 'dark' ? 'Chalk Light' : 'Fire Opal'} theme`;

  useEffect(() => {
    if (!open) return;
    const dismiss = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <header className="site-header" ref={header} data-open={open}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
      <div className="site-header-inner">
        <Link to="/" className="brand-link" aria-label="Silica UI home" onClick={() => setOpen(false)}>
          <span className="brand-mark" data-navbar-emblem="true" aria-hidden="true">
            <SilicaLogoMark />
          </span>
          <span className="brand-wordmark">silica ui</span>
          <span className="release-number">v{PACKAGE_INFO.version}</span>
        </Link>
        <button type="button" className="mast-icon mast-menu" ref={trigger}
          aria-expanded={open} aria-controls="site-links" aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}>
          {open ? <PlusIcon style={{ transform: 'rotate(45deg)' }} /> : <MenuIcon />}
        </button>
        <div className="mast-links" id="site-links">
          <nav aria-label="Primary navigation" onPointerLeave={() => setPreview(null)}>
            <Ribbon scene={preview ?? active + 1} />
            {links.map(({ label, to }, i) => (
              <Link key={to} to={to} onClick={() => setOpen(false)}
                onPointerEnter={() => setPreview(i + 1)}
                onFocus={() => setPreview(i + 1)}
                onBlur={() => setPreview(null)}
                aria-current={active === i ? 'page' : undefined}>
                <sup aria-hidden="true">0{i + 1}</sup>
                {label}
              </Link>
            ))}
            {onOpenMobileMenu && <button className="mast-docs" type="button" onClick={() => {
              setOpen(false);
              onOpenMobileMenu();
            }}><MenuIcon />Documentation index</button>}
          </nav>
          <div className="mast-tools">
            <button type="button" className="mast-icon" onClick={toggleTheme} title={themeLabel}
              aria-label={themeLabel} data-testid="theme-switcher">
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              <span>{theme === 'dark' ? 'Chalk Light' : 'Fire Opal'}</span>
            </button>
            <a className="mast-icon" href={PACKAGE_INFO.repositoryUrl} target="_blank" rel="noopener noreferrer"
              aria-label="Silica UI on GitHub" title="GitHub repository">
              <GitHubIcon /><span>GitHub</span>
            </a>
          </div>
        </div>
        <button type="button" className="mast-icon mast-search" title="Search documentation (Ctrl / Cmd + K)"
          onClick={() => { setOpen(false); onOpenSearch(); }} aria-label="Search documentation">
          <SearchIcon /><kbd aria-hidden="true">{/Mac|iPhone|iPad/.test(navigator.platform) ? '? K' : 'Ctrl K'}</kbd>
        </button>
        <InstallButton />
      </div>
      <div className="mast-progress" aria-hidden="true" />
    </header>
  );
}


