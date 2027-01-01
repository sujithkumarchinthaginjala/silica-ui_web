export function observeExhibitionScroll(gallery: HTMLElement) {
  const stages = gallery.querySelectorAll<HTMLElement>('.bia-stage-content');
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.toggleAttribute('data-in-viewport', entry.isIntersecting);
  });
  stages.forEach(stage => visibility.observe(stage));

  let scrollTimer = 0;
  function markScrolling() {
    if (!gallery.querySelector('[data-in-viewport]')) return;
    gallery.classList.add('is-scrolling');
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => gallery.classList.remove('is-scrolling'), 240);
  }

  window.addEventListener('scroll', markScrolling, { passive: true });
  gallery.addEventListener('wheel', markScrolling, { passive: true });
  return () => {
    window.clearTimeout(scrollTimer);
    window.removeEventListener('scroll', markScrolling);
    gallery.removeEventListener('wheel', markScrolling);
    gallery.classList.remove('is-scrolling');
    visibility.disconnect();
    stages.forEach(stage => stage.removeAttribute('data-in-viewport'));
  };
}
