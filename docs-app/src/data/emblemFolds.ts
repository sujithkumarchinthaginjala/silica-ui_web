export type FoldVariationId =
  | 'origami-diagonal'
  | 'liquid-pinch'
  | 'bifolio-hinge'
  | 'petal-peel'
  | 'pleat-letterpress';

export interface FoldVariation {
  id: FoldVariationId;
  index: string;
  name: string;
  tagline: string;
  foldDurationMs: number;
  sDelayMs: number;
  totalDurationMs: number;
}

export const FOLD_VARIATIONS: FoldVariation[] = [
  {
    id: 'origami-diagonal',
    index: '01',
    name: 'Origami Diagonal Fold',
    tagline: 'Paper planes crease inward, then s inks upward',
    foldDurationMs: 880,
    sDelayMs: 820,
    totalDurationMs: 1580,
  },
  {
    id: 'liquid-pinch',
    index: '02',
    name: 'Seamless Sheet Pinch',
    tagline: 'Surface condenses directly into the petal badge',
    foldDurationMs: 950,
    sDelayMs: 860,
    totalDurationMs: 1650,
  },
  {
    id: 'bifolio-hinge',
    index: '03',
    name: '3D Bifolio Book-Fold',
    tagline: 'Left and right wings hinge shut around the emblem',
    foldDurationMs: 920,
    sDelayMs: 840,
    totalDurationMs: 1620,
  },
  {
    id: 'petal-peel',
    index: '04',
    name: 'Asymmetric Petal Peel',
    tagline: 'Wide curved diagonal peel locks into sharp corners',
    foldDurationMs: 980,
    sDelayMs: 900,
    totalDurationMs: 1700,
  },
  {
    id: 'pleat-letterpress',
    index: '05',
    name: 'Accordion Pleat & Stamp',
    tagline: 'Shutters fold inward, then s stamps onto porcelain',
    foldDurationMs: 860,
    sDelayMs: 820,
    totalDurationMs: 1540,
  },
];

const STORAGE_KEY = 'silica-docs-splash-fold-index';

// Evaluated once per browser document load/refresh so StrictMode remounts stay deterministic.
let selectedFoldForCurrentLoad: FoldVariation | null = null;

export function getInitialFoldForLoad(): FoldVariation {
  if (selectedFoldForCurrentLoad) {
    return selectedFoldForCurrentLoad;
  }

  if (typeof window === 'undefined') {
    selectedFoldForCurrentLoad = FOLD_VARIATIONS[0];
    return selectedFoldForCurrentLoad;
  }

  try {
    const param = new URLSearchParams(window.location.search).get('fold');
    if (param) {
      const explicit = FOLD_VARIATIONS.find((v) => v.id === param || v.index === param);
      if (explicit) {
        selectedFoldForCurrentLoad = explicit;
        return explicit;
      }
    }
  } catch {
    // Ignore URL parsing error
  }

  let nextIndex = 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const prevIndex = Number.parseInt(raw, 10);
      if (!Number.isNaN(prevIndex) && prevIndex >= 0) {
        nextIndex = (prevIndex + 1) % FOLD_VARIATIONS.length;
      }
    }
    localStorage.setItem(STORAGE_KEY, String(nextIndex));
  } catch {
    nextIndex = 0;
  }

  selectedFoldForCurrentLoad = FOLD_VARIATIONS[nextIndex];
  return selectedFoldForCurrentLoad;
}

export function getNextFoldVariation(currentId: FoldVariationId): FoldVariation {
  const idx = FOLD_VARIATIONS.findIndex((v) => v.id === currentId);
  const nextIndex = (idx + 1) % FOLD_VARIATIONS.length;
  try {
    localStorage.setItem(STORAGE_KEY, String(nextIndex));
  } catch {
    // Ignore storage error
  }
  return FOLD_VARIATIONS[nextIndex];
}
