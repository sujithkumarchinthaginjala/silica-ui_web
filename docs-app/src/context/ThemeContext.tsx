import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type SilicaThemeMode = 'light' | 'dark';
export type MotionSpeedTier = '0.4' | '0.8' | '1.2';

interface ThemeContextValue {
  theme: SilicaThemeMode;
  setTheme: (theme: SilicaThemeMode) => void;
  toggleTheme: () => void;
  contourOn: boolean;
  setContourOn: (on: boolean) => void;
  toggleContour: () => void;
  solidEdges: boolean;
  setSolidEdges: (on: boolean) => void;
  toggleSolidEdges: () => void;
  motionSpeed: MotionSpeedTier;
  setMotionSpeed: (speed: MotionSpeedTier) => void;
}

const STORAGE_THEME_KEY = 'silica-docs-theme-v2';

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialTheme(): SilicaThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
  }
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<SilicaThemeMode>(readInitialTheme);
  const [contourOn, setContourOn] = useState<boolean>(true);
  const [solidEdges, setSolidEdges] = useState<boolean>(false);
  const [motionSpeed, setMotionSpeed] = useState<MotionSpeedTier>('0.8');

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage restriction
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('contour-off', !contourOn);
  }, [contourOn]);

  useEffect(() => {
    document.documentElement.classList.toggle('solid-edges', solidEdges);
  }, [solidEdges]);

  useEffect(() => {
    document.documentElement.style.setProperty('--ui-motion-speed', motionSpeed);
  }, [motionSpeed]);

  const setTheme = useCallback((next: SilicaThemeMode) => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')),
    []
  );
  const toggleContour = useCallback(() => setContourOn((prev) => !prev), []);
  const toggleSolidEdges = useCallback(() => setSolidEdges((prev) => !prev), []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        contourOn,
        setContourOn,
        toggleContour,
        solidEdges,
        setSolidEdges,
        toggleSolidEdges,
        motionSpeed,
        setMotionSpeed,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
