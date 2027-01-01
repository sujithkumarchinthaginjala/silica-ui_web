import { useSyncExternalStore } from 'react';
import { setupTheme } from 'silica-ui';
import { themeOptions } from './themeOptions';

const theme = setupTheme(themeOptions);

export function setSiteTheme(value: 'light' | 'dark') {
  theme.set(value);
}

export function useSiteTheme() {
  return useSyncExternalStore(theme.subscribe, theme.getTheme, () => null);
}
