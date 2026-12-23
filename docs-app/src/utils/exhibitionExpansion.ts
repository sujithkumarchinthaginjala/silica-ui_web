/** Enlarge only the active card; its original masonry slot stays unchanged. */
export function observeExhibitionExpansion(gallery: HTMLElement) {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 720px) and (prefers-reduced-motion: no-preference)');
  let active: HTMLElement | null = null;
  let leaveTimer = 0;

  function reset() {
    window.clearTimeout(leaveTimer);
    leaveTimer = 0;
    if (active) delete active.dataset.expanded;
    active = null;
  }

  function move(event: PointerEvent) {
    if (!enabled.matches || event.pointerType !== 'mouse' || gallery.classList.contains('is-scrolling')) return;
    const card = event.target instanceof Element ? event.target.closest<HTMLElement>('.bia-case-card') : null;
    if (!card || !gallery.contains(card)) {
      if (!leaveTimer) leaveTimer = window.setTimeout(reset, 100);
      return;
    }
    window.clearTimeout(leaveTimer);
    leaveTimer = 0;
    if (card === active) return;
    if (gallery.querySelector('[data-site-overlay-open]')) return;
    const columns = matchMedia('(min-width: 1121px)').matches ? 4 : 2;
    const column = Number(getComputedStyle(card).gridColumnStart);
    const span = card.classList.contains('bia-card-wide') ? 2 : 1;
    if (!Number.isFinite(column) || column < 1) return;
    if (active) delete active.dataset.expanded;
    active = card;
    // Grow inward at the gallery edges to avoid horizontal clipping or overflow.
    card.style.transformOrigin = `${column === 1 ? 'left' : column + span - 1 === columns ? 'right' : 'center'} center`;
    card.style.setProperty('--card-hover-scale', span === columns ? '1' : '1.28');
    card.dataset.expanded = 'true';
  }

  function leave() {
    // Keep an open popover's anchor still until the pointer returns to the gallery.
    if (active && !gallery.querySelector('[data-site-overlay-open]')) reset();
  }

  const overlays = new MutationObserver(() => {
    if (!gallery.matches(':hover') && !gallery.querySelector('[data-site-overlay-open]')) reset();
  });
  overlays.observe(gallery, { subtree: true, attributes: true, attributeFilter: ['data-site-overlay-open'] });

  gallery.addEventListener('pointerover', move);
  gallery.addEventListener('pointermove', move);
  gallery.addEventListener('pointerleave', leave);
  window.addEventListener('scroll', leave, { passive: true });
  window.addEventListener('resize', reset);
  window.addEventListener('blur', reset);
  enabled.addEventListener('change', reset);
  return () => {
    overlays.disconnect();
    reset();
    gallery.removeEventListener('pointerover', move);
    gallery.removeEventListener('pointermove', move);
    gallery.removeEventListener('pointerleave', leave);
    window.removeEventListener('scroll', leave);
    window.removeEventListener('resize', reset);
    window.removeEventListener('blur', reset);
    enabled.removeEventListener('change', reset);
  };
}
