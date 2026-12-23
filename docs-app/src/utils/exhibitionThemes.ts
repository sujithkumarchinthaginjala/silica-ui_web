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

function currentTheme(stage: HTMLElement) {
  return SILICA_THEMES.find(theme => theme.id === stage.dataset.theme) ?? SILICA_THEMES[0];
}

export function observeExhibitionThemes(gallery: HTMLElement) {
  const stages = Array.from(gallery.querySelectorAll<HTMLElement>('.bia-stage-content'));
  const visible = new Set<HTMLElement>();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let animations: Animation[] = [];
  let swapTimer = 0;
  let finishTimer = 0;
  let scrollTimer = 0;

  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const stage = entry.target as HTMLElement;
      const inView = entry.isIntersecting;
      stage.toggleAttribute('data-in-viewport', inView);
      if (inView) visible.add(stage);
      else visible.delete(stage);
    }
  });
  stages.forEach(stage => {
    visibility.observe(stage);
  });

  function cancelCycle() {
    window.clearTimeout(swapTimer);
    window.clearTimeout(finishTimer);
    swapTimer = 0;
    finishTimer = 0;
    animations.forEach(animation => animation.cancel());
    animations = [];
  }

  function markScrolling() {
    if (!gallery.classList.contains('is-scrolling')) {
      if (!visible.size) return;
      gallery.classList.add('is-scrolling');
      cancelCycle();
    }
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      gallery.classList.remove('is-scrolling');
      scrollTimer = 0;
    }, 240);
  }

  function canRotate() {
    return !reducedMotion.matches && !document.hidden && visible.size > 0 &&
      !gallery.classList.contains('is-scrolling') && !gallery.classList.contains('is-split') &&
      !gallery.querySelector('[data-site-overlay-open], sil-dialog[open], sil-drawer[open]');
  }

  function rotate() {
    if (finishTimer || !canRotate()) return;
    const connected = stages.filter(stage => stage.isConnected);
    const themes = randomExhibitionThemes(connected.map(currentTheme));

    // Dissolve only the visible previews while scrolling is idle. Offscreen
    // cards retain their native DOM and pick up their new palette on approach.
    animations = connected.filter(stage => visible.has(stage) &&
      !stage.closest('.bia-case-card:hover, .bia-case-card[data-expanded]'))
      .map(stage => stage.animate([
        { opacity: 1, offset: 0 },
        { opacity: .25, offset: .42 },
        { opacity: .25, offset: .5 },
        { opacity: 1, offset: 1 },
      ], { duration: 520, easing: 'cubic-bezier(.37, 0, .63, 1)' }));

    swapTimer = window.setTimeout(() => {
      swapTimer = 0;
      if (!canRotate()) {
        cancelCycle();
        return;
      }
      connected.forEach((stage, index) => {
        stage.dataset.theme = themes[index].id;
      });
    }, 230);
    finishTimer = window.setTimeout(cancelCycle, 520);
  }

  window.addEventListener('scroll', markScrolling, { passive: true });
  gallery.addEventListener('wheel', markScrolling, { passive: true });
  reducedMotion.addEventListener('change', cancelCycle);
  document.addEventListener('visibilitychange', cancelCycle);
  const interval = window.setInterval(rotate, 6800);

  return () => {
    window.clearInterval(interval);
    window.clearTimeout(scrollTimer);
    cancelCycle();
    gallery.classList.remove('is-scrolling');
    window.removeEventListener('scroll', markScrolling);
    gallery.removeEventListener('wheel', markScrolling);
    reducedMotion.removeEventListener('change', cancelCycle);
    document.removeEventListener('visibilitychange', cancelCycle);
    visibility.disconnect();
    stages.forEach(stage => stage.removeAttribute('data-in-viewport'));
  };
}
