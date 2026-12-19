import tokenStyles from 'silica-ui/tokens.css?raw';
import { SILICA_THEMES, type SilicaTheme } from '../data/themes';

// Randomize the choices while keeping the four palettes spread across the gallery.
export function randomExhibitionThemes(previous: Array<SilicaTheme | undefined>) {
  const usage = new Map(SILICA_THEMES.map(theme => [theme.id, 0]));
  return previous.map(current => {
    const available = SILICA_THEMES.filter(theme => theme.id !== current?.id);
    const leastUsed = Math.min(...available.map(theme => usage.get(theme.id) ?? 0));
    const choices = available.filter(theme => usage.get(theme.id) === leastUsed);
    const theme = choices[Math.floor(Math.random() * choices.length)];
    usage.set(theme.id, leastUsed + 1);
    return theme;
  });
}

// Use the actual packaged scope declarations for elements inside shadow roots.
// The root document theme can otherwise win over an individual light specimen.
const themeTokens = new Map(SILICA_THEMES.map(theme => {
  const rule = tokenStyles.match(new RegExp(`html\\[data-theme="${theme.id}"\\], \\[data-theme="${theme.id}"\\] \\{([^}]+)\\}`));
  const declarations = Array.from((rule?.[1] ?? '').matchAll(/(--sil-_sc-[\w-]+):\s*([^;]+);/g), match => [match[1], match[2].trim()] as const);
  return [theme.id, declarations] as const;
}));

function currentTheme(stage: HTMLElement) {
  return SILICA_THEMES.find(theme => theme.id === stage.dataset.theme) ?? SILICA_THEMES[0];
}

export function watchThemeSpecimen(stage: HTMLElement) {
  const observedRoots = new WeakSet<ShadowRoot>();
  const themedHosts = new WeakMap<HTMLElement, string>();
  const observer = new MutationObserver(sync);

  function sync() {
    const theme = currentTheme(stage);

    function visit(root: HTMLElement | ShadowRoot) {
      root.querySelectorAll<HTMLElement>('*').forEach(host => {
        if (host.localName.startsWith('sil-') && themedHosts.get(host) !== theme.id) {
          host.dataset.theme = theme.id;
          if (root instanceof ShadowRoot) {
            for (const [name, value] of themeTokens.get(theme.id) ?? []) {
              host.style.setProperty(name, value);
            }
            host.style.colorScheme = theme.id === 'dark' || theme.id === 'nocturne' ? 'dark' : 'light';
          }
          themedHosts.set(host, theme.id);
        }
        const shadow = host.shadowRoot;
        if (shadow) {
          if (!observedRoots.has(shadow)) {
            observedRoots.add(shadow);
            observer.observe(shadow, { childList: true, subtree: true });
          }
          visit(shadow);
        }
      });
    }

    visit(stage);
  }

  observer.observe(stage, { childList: true, subtree: true });
  sync();
  return { sync, disconnect: () => observer.disconnect() };
}

export function observeExhibitionThemes(gallery: HTMLElement) {
  const stages = Array.from(gallery.querySelectorAll<HTMLElement>('.bia-stage-content'));
  const visible = new Set<HTMLElement>();
  const specimens = new Map(stages.map(stage => [stage, watchThemeSpecimen(stage)]));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeAnimations: Animation[] = [];
  let changing = false;
  let stopped = false;

  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const stage = entry.target as HTMLElement;
      if (entry.isIntersecting && entry.intersectionRatio >= .15) visible.add(stage);
      else visible.delete(stage);
    }
  }, { threshold: .15 });
  stages.forEach(stage => visibility.observe(stage));

  function isFilterOrOverlayOpen() {
    return gallery.classList.contains('is-split') || Boolean(gallery.querySelector('[data-site-overlay-open], sil-dialog[open], sil-drawer[open]'));
  }

  function applyTheme(stage: HTMLElement, theme: SilicaTheme) {
    stage.dataset.theme = theme.id;
    specimens.get(stage)?.sync();
  }

  function cancelAnimations() {
    activeAnimations.forEach(animation => animation.cancel());
    activeAnimations = [];
  }

  async function rotate() {
    if (stopped || changing || reducedMotion.matches || document.hidden || !visible.size || isFilterOrOverlayOpen()) return;
    const connected = stages.filter(stage => stage.isConnected);
    const themes = randomExhibitionThemes(connected.map(currentTheme));
    const nextThemes = connected.map((stage, index) => ({ stage, theme: themes[index] }));

    // Update every specimen in the same frame, including those outside the viewport.
    // Only visible surfaces need the crossfade animation.
    const animated = nextThemes.map(({ stage }) => stage).filter(stage => visible.has(stage));
    changing = true;
    try {
      activeAnimations = animated.map(stage => stage.animate([{ opacity: 1 }, { opacity: .65 }], { duration: 240, easing: 'ease-in', fill: 'forwards' }));
      await Promise.all(activeAnimations.map(animation => animation.finished));
      if (stopped) return;
      cancelAnimations();
      if (!isFilterOrOverlayOpen()) nextThemes.forEach(({ stage, theme }) => applyTheme(stage, theme));
      activeAnimations = animated.map(stage => stage.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' }));
      await Promise.all(activeAnimations.map(animation => animation.finished));
    } catch {
      // A filter change or route navigation can cancel an in-flight animation.
    } finally {
      cancelAnimations();
      changing = false;
    }
  }

  const interval = window.setInterval(() => void rotate(), 4200);

  return () => {
    stopped = true;
    window.clearInterval(interval);
    cancelAnimations();
    visibility.disconnect();
    specimens.forEach(specimen => specimen.disconnect());
  };
}


