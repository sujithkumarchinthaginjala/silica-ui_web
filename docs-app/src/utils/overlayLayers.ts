/**
 * Keep the library's shadow-DOM popovers in their original component.
 * Expose their open state to the website and keep their bounds inside the viewport.
 * Native dialogs and drawers already use the top layer; notifications keep their
 * built-in fixed positioning.
 */
const panelSelectors: Record<string, string> = {
  'sil-select': '[part~="menu"]',
  'sil-combobox': '[part~="list"]',
  'sil-input': '[part~="popover"]',
  'sil-tooltip': '[part~="bubble"]',
  'sil-navigation-menu': '.nav-viewport',
  'sil-prompt-input': '[data-model-menu], [data-settings-popover], [data-slash-menu]',
  'sil-popover': '[part~="content"]',
  'sil-menu': '[part~="panel"]',
};

const hostSelector = Object.keys(panelSelectors).join(',');
const openAttribute = 'data-site-overlay-open';
const viewportInset = 8;

function observePanel(host: HTMLElement, panel: HTMLElement) {
  const originalTranslate = panel.style.translate;
  const originalMaxHeight = panel.style.maxHeight;
  const originalOverflowY = panel.style.overflowY;
  let shiftX = 0;
  let shiftY = 0;
  let heightCap = 0;
  let frame = 0;

  function restorePosition() {
    if (shiftX || shiftY) panel.style.translate = originalTranslate;
    shiftX = 0;
    shiftY = 0;
    restoreHeight();
  }

  function restoreHeight() {
    if (!heightCap) return;
    panel.style.maxHeight = originalMaxHeight;
    panel.style.overflowY = originalOverflowY;
    heightCap = 0;
  }

  function update() {
    frame = 0;
    const open = host.isConnected && !host.closest('[inert], [hidden]') &&
      !panel.hidden && panel.getClientRects().length > 0 &&
      getComputedStyle(panel).visibility !== 'hidden';

    host.toggleAttribute(openAttribute, open);
    if (!open) {
      restorePosition();
      return;
    }

    const viewport = window.visualViewport;
    const leftEdge = (viewport?.offsetLeft ?? 0) + viewportInset;
    const topEdge = (viewport?.offsetTop ?? 0) + viewportInset;
    const rightEdge = leftEdge + (viewport?.width ?? document.documentElement.clientWidth) - 2 * viewportInset;
    const bottomEdge = topEdge + (viewport?.height ?? window.innerHeight) - 2 * viewportInset;
    const availableHeight = Math.max(0, bottomEdge - topEdge);

    if (heightCap && availableHeight > heightCap + 2) restoreHeight();
    if (panel.getBoundingClientRect().height > availableHeight && availableHeight > 0) {
      const nextCap = Math.floor(availableHeight);
      if (nextCap !== heightCap) {
        heightCap = nextCap;
        panel.style.maxHeight = `${heightCap}px`;
        panel.style.overflowY = 'auto';
      }
    }

    const rect = panel.getBoundingClientRect();
    const baseLeft = rect.left - shiftX;
    const baseTop = rect.top - shiftY;
    const anchor = panel.offsetParent instanceof HTMLElement ? panel.offsetParent.getBoundingClientRect() : host.getBoundingClientRect();
    const baseBottom = baseTop + rect.height;
    const spaceAbove = anchor.top - topEdge;
    const spaceBelow = bottomEdge - anchor.bottom;
    let y = baseTop;

    // Preserve the preferred placement unless it would leave the viewport.
    if (baseTop >= anchor.bottom && baseBottom > bottomEdge && spaceAbove >= rect.height + viewportInset) {
      y = anchor.top - viewportInset - rect.height;
    } else if (baseBottom <= anchor.top && baseTop < topEdge && spaceBelow >= rect.height + viewportInset) {
      y = anchor.bottom + viewportInset;
    }

    const x = Math.max(leftEdge, Math.min(baseLeft, rightEdge - rect.width));
    y = Math.max(topEdge, Math.min(y, bottomEdge - rect.height));
    const nextX = Math.round(x - baseLeft);
    const nextY = Math.round(y - baseTop);
    if (nextX !== shiftX || nextY !== shiftY) {
      shiftX = nextX;
      shiftY = nextY;
      panel.style.translate = shiftX || shiftY ? `${shiftX}px ${shiftY}px` : originalTranslate;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  const changes = new MutationObserver(schedule);
  changes.observe(panel, { attributes: true, attributeFilter: ['hidden', 'style'], childList: true });
  const resize = new ResizeObserver(schedule);
  resize.observe(panel);
  resize.observe(host);
  schedule();

  return {
    schedule,
    disconnect() {
      changes.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      host.removeAttribute(openAttribute);
      restorePosition();
    },
  };
}

export function observeOverlayLayers() {
  const panels = new Map<HTMLElement, { panel: HTMLElement; observer: ReturnType<typeof observePanel> }>();
  const shadows = new Map<HTMLElement, MutationObserver>();
  const pendingHosts = new Set<HTMLElement>();
  let scanFrame = 0;

  const pendingUpgrade = new Set<string>();

  function scan() {
    scanFrame = 0;
    for (const [host, observer] of shadows) {
      if (!host.isConnected) {
        observer.disconnect();
        shadows.delete(host);
      }
    }
    for (const [host, { panel, observer }] of panels) {
      if (!host.isConnected || !panel.isConnected) {
        observer.disconnect();
        panels.delete(host);
      }
    }
    const hosts = Array.from(pendingHosts);
    pendingHosts.clear();
    hosts.forEach(host => {
      if (!host.isConnected) return;
      const shadow = host.shadowRoot;
      if (!shadow) {
        if (!pendingUpgrade.has(host.localName)) {
          pendingUpgrade.add(host.localName);
          void customElements.whenDefined(host.localName).then(() => {
            pendingUpgrade.delete(host.localName);
            discover(document);
            scheduleScan();
          });
        }
        return;
      }
      if (!shadows.has(host)) {
        const observer = new MutationObserver(() => {
          pendingHosts.add(host);
          scheduleScan();
        });
        observer.observe(shadow, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
        shadows.set(host, observer);
      }
      const candidates = Array.from(shadow.querySelectorAll<HTMLElement>(panelSelectors[host.localName]));
      const panel = candidates.find(candidate => !candidate.hidden && candidate.getClientRects().length) ?? candidates[0];
      const current = panels.get(host);
      if (current?.panel === panel) {
        current?.observer.schedule();
        return;
      }
      current?.observer.disconnect();
      panels.delete(host);
      if (panel) panels.set(host, { panel, observer: observePanel(host, panel) });
    });
  }

  function scheduleScan() {
    if (!scanFrame) scanFrame = requestAnimationFrame(scan);
  }

  function updateOpenPanels() {
    for (const [host, { observer }] of panels) {
      if (host.hasAttribute(openAttribute)) observer.schedule();
    }
  }

  function discover(root: Element | Document) {
    if (root instanceof HTMLElement && root.matches(hostSelector)) pendingHosts.add(root);
    root.querySelectorAll<HTMLElement>(hostSelector).forEach(host => pendingHosts.add(host));
  }

  // Scan only the changed subtree and the affected shadow host. Rescanning
  // every loaded preview for each new card forces unnecessary layout work.
  const changes = new MutationObserver(records => {
    let removed = false;
    for (const record of records) {
      if (record.type === 'attributes' && record.target instanceof Element) discover(record.target);
      for (const node of record.addedNodes) if (node instanceof Element) discover(node);
      if (Array.from(record.removedNodes).some(node => node instanceof Element)) removed = true;
    }
    if (pendingHosts.size || removed) scheduleScan();
  });
  changes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'inert'] });
  window.addEventListener('scroll', updateOpenPanels, { capture: true, passive: true });
  window.addEventListener('resize', updateOpenPanels);
  window.visualViewport?.addEventListener('resize', updateOpenPanels);
  window.visualViewport?.addEventListener('scroll', updateOpenPanels);
  discover(document);
  scan();

  return () => {
    changes.disconnect();
    pendingHosts.clear();
    cancelAnimationFrame(scanFrame);
    window.removeEventListener('scroll', updateOpenPanels, true);
    window.removeEventListener('resize', updateOpenPanels);
    window.visualViewport?.removeEventListener('resize', updateOpenPanels);
    window.visualViewport?.removeEventListener('scroll', updateOpenPanels);
    panels.forEach(({ observer }) => observer.disconnect());
    shadows.forEach(observer => observer.disconnect());
  };
}
