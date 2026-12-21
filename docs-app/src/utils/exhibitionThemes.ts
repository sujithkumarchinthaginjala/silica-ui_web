import tokenStyles from 'silica-ui/tokens.css?raw';
import { SILICA_THEMES } from '../data/themes';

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
