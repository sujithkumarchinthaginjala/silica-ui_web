import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  getInitialFoldForLoad,
  getNextFoldVariation,
  type FoldVariation,
} from '../data/emblemFolds';
import { SilicaLogoMark } from './SilicaLogoMark';

type SplashPhase = 'playing' | 'docking' | 'done';

const DOCK_DURATION_MS = 620;

export function SplashIntro() {
  const [variation, setVariation] = useState<FoldVariation>(() => getInitialFoldForLoad());
  const [replayKey, setReplayKey] = useState(0);
  const [phase, setPhase] = useState<SplashPhase>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'done';
    }
    return 'playing';
  });
  const [dockTransform, setDockTransform] = useState<string>('translate3d(0, 0, 0) scale(1)');

  const wrapperRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<SplashPhase>(phase);
  phaseRef.current = phase;

  const finishDocking = useCallback(() => {
    delete document.documentElement.dataset.splashHideNavEmblem;
    document.documentElement.dataset.splashVariation = variation.id;
    document.documentElement.dataset.splashState = 'done';
    window.dispatchEvent(new CustomEvent('silica-splash-done'));

    const navEl = document.querySelector<HTMLElement>('[data-navbar-emblem="true"]');
    if (navEl) {
      navEl.classList.remove('is-dock-settled');
      // Force reflow so subsequent replays trigger the settle pulse cleanly
      void navEl.offsetWidth;
      navEl.classList.add('is-dock-settled');
    }

    setPhase('done');
  }, [variation.id]);

  const startDockToNavbar = useCallback(() => {
    if (phaseRef.current !== 'playing') return;

    const wrapperEl = wrapperRef.current;
    const targetEl = document.querySelector<HTMLElement>('[data-navbar-emblem="true"]');

    if (!wrapperEl || !targetEl) {
      finishDocking();
      return;
    }

    const fromRect = wrapperEl.getBoundingClientRect();
    const toRect = targetEl.getBoundingClientRect();

    if (fromRect.width === 0 || toRect.width === 0) {
      finishDocking();
      return;
    }

    const fromCx = fromRect.left + fromRect.width / 2;
    const fromCy = fromRect.top + fromRect.height / 2;
    const toCx = toRect.left + toRect.width / 2;
    const toCy = toRect.top + toRect.height / 2;

    const dx = toCx - fromCx;
    const dy = toCy - fromCy;
    const scale = toRect.width / fromRect.width;

    setPhase('docking');
    requestAnimationFrame(() => {
      setDockTransform(`translate3d(${dx}px, ${dy}px, 0) scale(${scale})`);
    });
  }, [finishDocking]);

  // Listen for custom replay requests
  useEffect(() => {
    const onReplayNext = () => {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      const next = getNextFoldVariation(variation.id);
      setVariation(next);
      setDockTransform('translate3d(0, 0, 0) scale(1)');
      setReplayKey((k) => k + 1);
      setPhase('playing');
    };
    window.addEventListener('silica-replay-splash', onReplayNext);
    return () => window.removeEventListener('silica-replay-splash', onReplayNext);
  }, [variation.id]);

  // Coordinate intro playback -> dock -> unmount lifecycle
  useEffect(() => {
    if (phase === 'done') {
      delete document.documentElement.dataset.splashHideNavEmblem;
      document.documentElement.dataset.splashVariation = variation.id;
      document.documentElement.dataset.splashState = 'done';
      return;
    }

    document.documentElement.dataset.splashVariation = variation.id;

    if (phase === 'playing') {
      document.documentElement.dataset.splashHideNavEmblem = 'true';
      document.documentElement.dataset.splashState = 'playing';

      // The homepage has no navbar emblem. The docking handler also handles that case.
      const dockTimer = window.setTimeout(startDockToNavbar, variation.totalDurationMs);
      return () => window.clearTimeout(dockTimer);
    }

    if (phase === 'docking') {
      document.documentElement.dataset.splashState = 'docking';
      const settleTimer = window.setTimeout(finishDocking, DOCK_DURATION_MS + 40);
      return () => window.clearTimeout(settleTimer);
    }
  }, [phase, variation, startDockToNavbar, finishDocking]);

  // Support Escape key to dock immediately
  useEffect(() => {
    if (phase === 'done') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        startDockToNavbar();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, startDockToNavbar]);

  if (phase === 'done') {
    return null;
  }

  const sAnimClass =
    variation.id === 'liquid-pinch'
      ? 'anim-s-bloom'
      : variation.id === 'pleat-letterpress'
        ? 'anim-s-stamp'
        : 'anim-s-ink';

  const coreAnimClass =
    variation.id === 'origami-diagonal'
      ? 'anim-origami-core'
      : variation.id === 'liquid-pinch'
        ? 'anim-liquid-pinch'
        : variation.id === 'bifolio-hinge'
          ? 'anim-bifolio-core'
          : variation.id === 'petal-peel'
            ? 'anim-petal-peel'
            : 'anim-pleat-core';

  const cssVars = {
    '--fold-duration': `${variation.foldDurationMs}ms`,
    '--s-delay': `${variation.sDelayMs}ms`,
    '--sheen-delay': `${variation.sDelayMs + 220}ms`,
  } as CSSProperties;

  return (
    <div
      key={`${variation.id}-${replayKey}`}
      className={`splash-root ${phase === 'docking' ? 'is-docking' : ''}`}
      data-fold-variation={variation.id}
      style={cssVars}
      aria-label={`Silica emblem entrance animation ${variation.index}: ${variation.name}`}
    >
      <div
        aria-hidden="true"
        className={`splash-backdrop ${phase === 'docking' ? 'is-docking' : 'is-playing'}`}
      />

      {/* Variation 01 planes */}
      {variation.id === 'origami-diagonal' && (
        <>
          <div aria-hidden="true" className="splash-plane splash-plane-origami-tl" />
          <div aria-hidden="true" className="splash-plane splash-plane-origami-br" />
        </>
      )}

      {/* Variation 03 wings */}
      {variation.id === 'bifolio-hinge' && (
        <>
          <div aria-hidden="true" className="splash-plane splash-plane-bifolio-left" />
          <div aria-hidden="true" className="splash-plane splash-plane-bifolio-right" />
        </>
      )}

      {/* Variation 05 shutters */}
      {variation.id === 'pleat-letterpress' && (
        <>
          <div aria-hidden="true" className="splash-plane splash-plane-pleat-top" />
          <div aria-hidden="true" className="splash-plane splash-plane-pleat-bottom" />
        </>
      )}

      {/* Emblem that folds at center and then flies straight into navbar brand mark */}
      <div
        ref={wrapperRef}
        className="splash-dock-wrapper"
        style={{ transform: dockTransform }}
      >
        <div className={`splash-badge ${coreAnimClass}`}>
          <div aria-hidden="true" className="splash-badge-inner" />
          <div className={`splash-emblem-letter ${sAnimClass}`}>
            <SilicaLogoMark className="splash-logo-svg" tile={false} />
          </div>
          <div aria-hidden="true" className="splash-sheen" />
        </div>
      </div>

      {/* Discrete live variation badge & Skip button */}
      <div className={`splash-hud ${phase === 'docking' ? 'is-hiding' : ''}`}>
        <span>
          {variation.index} / 05 · {variation.name}
        </span>
        <button
          type="button"
          className="splash-skip-btn"
          onClick={startDockToNavbar}
        >
          Skip
        </button>
      </div>
    </div>
  );
}
