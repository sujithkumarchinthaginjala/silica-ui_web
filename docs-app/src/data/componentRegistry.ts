import type { ComponentDocSpec } from './componentTypes';
import type { ComponentCategory } from './navigation';
import { ACTIONS_AND_FORMS_SPECS } from './specs/actionsAndForms';
import { LAYOUT_DATA_NAV_SPECS } from './specs/layoutDataNav';
import { OVERLAYS_AND_FEEDBACK_SPECS } from './specs/overlaysAndFeedback';

export const COMPONENT_REGISTRY: ComponentDocSpec[] = [
  ...ACTIONS_AND_FORMS_SPECS,
  ...LAYOUT_DATA_NAV_SPECS,
  ...OVERLAYS_AND_FEEDBACK_SPECS,
];

export const COMPONENT_MAP: Record<string, ComponentDocSpec> = Object.fromEntries(
  COMPONENT_REGISTRY.map((spec) => [spec.id, spec])
);

export function getComponentDoc(id: string | undefined): ComponentDocSpec | undefined {
  if (!id) return undefined;
  return COMPONENT_MAP[id];
}

export function getComponentsByCategory(category: ComponentCategory): ComponentDocSpec[] {
  return COMPONENT_REGISTRY.filter((spec) => spec.category === category);
}

export function getAdjacentComponents(id: string): {
  prev: ComponentDocSpec | null;
  next: ComponentDocSpec | null;
} {
  const index = COMPONENT_REGISTRY.findIndex((spec) => spec.id === id);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? COMPONENT_REGISTRY[index - 1] : null,
    next: index < COMPONENT_REGISTRY.length - 1 ? COMPONENT_REGISTRY[index + 1] : null,
  };
}
