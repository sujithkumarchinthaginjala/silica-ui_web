import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { primaryDestinations } from '../data/destinations';
import { copyToClipboard } from '../utils/clipboard';
import { CheckIcon, CopyIcon, SearchIcon } from './Icons';
import { SilicaLogoMark, SilicaWordmark } from './SilicaLogoMark';
import { ThemeToggle } from './ThemeToggle';
import '../styles/header.css';

const command = 'npm i ' + PACKAGE_INFO.name;

function InstallButton({ disabled }: { disabled: boolean }) {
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
    <button type="button" disabled={disabled} className="install-command" aria-label={`Copy ${command}`}
      data-copied={copied} onClick={copy} title={`Copy ${command}`}>
      <code>{copied ? 'Copied!' : command}</code>
      <span className="install-symbol" aria-hidden="true">
        <CopyIcon />
        <CheckIcon />
      </span>
    </button>
  );
}

export function HomeHeader({ onOpenSearch, searchOpen }: { onOpenSearch: () => void; searchOpen: boolean }) {
  const [interactive, setInteractive] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const collapsed = scrolled && !open;

  useEffect(() => {
    setInteractive(true);
    let compact = false;
    const update = () => {
      const next = window.scrollY > 12;
      if (next === compact) return;
      compact = next;
      setScrolled(next);
      setOpen(next && !!header.current?.querySelector(':focus-visible'));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!open || searchOpen) return;
    function dismiss(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open, searchOpen]);

  function positionHighlight(event: SyntheticEvent<HTMLAnchorElement>) {
    const link = event.currentTarget;
    const strip = nav.current;
    if (!strip) return;
    strip.style.setProperty('--highlight-x', `${link.offsetLeft}px`);
    strip.style.setProperty('--highlight-width', `${link.offsetWidth}px`);
  }

  return (
    <header ref={header} className="home-header"
      data-scrolled={scrolled || undefined}
      data-collapsed={collapsed || undefined}
      onPointerEnter={event => {
        if (scrolled && event.pointerType === 'mouse') setOpen(true);
      }}
      onPointerMove={event => {
        if (collapsed && event.pointerType === 'mouse') setOpen(true);
      }}
      onPointerLeave={event => {
        if (!searchOpen && event.pointerType === 'mouse' && !event.currentTarget.querySelector(':focus-visible')) setOpen(false);
      }}
      onBlur={event => {
        if (!searchOpen && !event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.matches(':hover')) setOpen(false);
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
      {scrolled ? (
        <button ref={toggle} className="home-title home-menu-toggle" type="button" aria-controls="home-navigation"
          aria-expanded={open} aria-label="Silica UI navigation" onClick={() => setOpen(!open)}>
          <span className="home-mark"><SilicaLogoMark className="home-brand-mark" /></span>
          <SilicaWordmark />
        </button>
      ) : (
        <Link to="/" className="home-title" aria-label="Silica UI home">
          <span className="home-mark"><SilicaLogoMark className="home-brand-mark" /></span>
          <SilicaWordmark />
        </Link>
      )}
      <nav id="home-navigation" ref={nav} className="water-hero-nav" aria-label="Primary destinations" inert={collapsed}>
        {primaryDestinations.map(({ to, label }) => (
          <Link key={to} to={to} onMouseEnter={positionHighlight} onFocus={positionHighlight}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="home-install">
        <button type="button" className="home-search" disabled={!interactive}
          aria-label="Search documentation" title="Search documentation (Ctrl / Cmd + K)" onClick={onOpenSearch}>
          <SearchIcon />
        </button>
        <ThemeToggle />
        <InstallButton disabled={!interactive || collapsed} />
      </div>
    </header>
  );
}
