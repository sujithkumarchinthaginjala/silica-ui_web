import type { ComponentProps, ForwardRefExoticComponent } from 'react';
import {
  SilButton as Button,
  SilCard as Card,
  SilSwitch as Switch,
  SilToast as ToastElement,
} from 'silica-ui/react';
import type { SilicaSize } from 'silica-ui';

export * from 'silica-ui/react';
export { Snackbar, Toast, registerAll, registerIcons, setIconResolver } from 'silica-ui';

// These props are implemented by the 1.1.0 runtime but absent from its
// generated React declarations. Preserve the actual component instances.
export const SilButton = Button as ForwardRefExoticComponent<
  Omit<ComponentProps<typeof Button>, 'variant'> & {
    variant?: 'default' | 'accent' | 'primary' | 'secondary' | 'ghost' | 'danger';
    onSilClick?: (event: CustomEvent) => void;
  }
>;
export const SilCard = Card as ForwardRefExoticComponent<ComponentProps<typeof Card> & { size?: SilicaSize }>;
export const SilSwitch = Switch as ForwardRefExoticComponent<ComponentProps<typeof Switch> & { description?: string }>;
export const SilToast = ToastElement as ForwardRefExoticComponent<ComponentProps<typeof ToastElement> & { inline?: '' }>;
