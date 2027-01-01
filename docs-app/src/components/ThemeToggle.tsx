import type { MouseEvent } from 'react';
import { setSiteTheme, useSiteTheme } from '../theme';
import '../styles/theme-toggle.css';

let reveal: ViewTransition | undefined;

function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
  const next = document.documentElement.style.colorScheme === 'light' ? 'dark' : 'light';
  reveal?.skipTransition();

  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setSiteTheme(next);
    return;
  }

  const root = document.documentElement;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = bounds.left + bounds.width / 2;
  const y = bounds.top + bounds.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.style.setProperty('--reveal-center', `${x}px ${y}px`);
  root.style.setProperty('--reveal-radius', `${radius}px`);
  root.setAttribute('data-theme-reveal', '');

  const transition = document.startViewTransition(() => { setSiteTheme(next); });
  reveal = transition;
  const clear = () => {
    if (reveal !== transition) return;
    reveal = undefined;
    root.removeAttribute('data-theme-reveal');
    root.style.removeProperty('--reveal-center');
    root.style.removeProperty('--reveal-radius');
  };
  transition.finished.then(clear, clear);
}

export function ThemeToggle() {
  const palette = useSiteTheme();
  const light = palette === 'light' || palette === 'atelier';
  return (
    <button type="button" className="theme-toggle" aria-label="Light theme" aria-pressed={light}
      title={light ? 'Switch to dark theme' : 'Switch to light theme'}
      disabled={palette === null} onClick={toggleTheme}>
      <span className="theme-orbit" aria-hidden="true">
        <span className="theme-disc" />
      </span>
    </button>
  );
}
