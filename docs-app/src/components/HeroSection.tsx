import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import { WaterReflectionCanvas, type LetterMotionState } from './WaterReflectionCanvas';
import { WaterRunoffOverlay, type RunoffHandle } from './WaterRunoffOverlay';
import '../styles/hero-section.css';

export function HeroSection() {
  const stageRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const introBlockRef = useRef<HTMLDivElement | null>(null);
  const kickerRef = useRef<HTMLDivElement | null>(null);
  const titleAnchorRef = useRef<HTMLHeadingElement | null>(null);
  const titleInnerRef = useRef<HTMLSpanElement | null>(null);
  const waterWrapRef = useRef<HTMLDivElement | null>(null);

  const scrollProgressRef = useRef<number>(0);
  const scrollVelocityRef = useRef<number>(0);
  const letterStatesRef = useRef<LetterMotionState[]>(
    Array.from({ length: 8 }, () => ({ sinkPx: 0, scale: 1 }))
  );
  const isPlungingRef = useRef<boolean>(false);
  const plungeTlRef = useRef<gsap.core.Timeline | null>(null);
  const runoffRef = useRef<RunoffHandle | null>(null);
  const ripplePushRef = useRef<((normX: number, strength: number) => void) | null>(null);

  const [splashSignal, setSplashSignal] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track window scroll progress & velocity for subtle underwater horizon displacement
  useEffect(() => {
    let prevY = window.scrollY;
    let prevT = performance.now();
    let decayTimer = 0;

    const onScroll = () => {
      const now = performance.now();
      const curY = window.scrollY;
      const dt = Math.max(8, now - prevT);
      const maxH = Math.max(1, window.innerHeight * 0.9);
      scrollProgressRef.current = Math.min(1, Math.max(0, curY / maxH));
      scrollVelocityRef.current = ((curY - prevY) / dt) * 16;
      prevY = curY;
      prevT = now;

      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        scrollVelocityRef.current = 0;
      }, 90);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(decayTimer);
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (isReduced) return;

      const entrance = gsap.timeline({ defaults: { ease: 'power4.out' } });

      entrance
        .from(navRef.current, {
          y: -14,
          opacity: 0,
          duration: 0.7,
        })
        .from(
          '.silica-letter',
          {
            y: 32,
            opacity: 0,
            stagger: 0.035,
            duration: 0.95,
          },
          '-=0.5'
        )
        .from(
          waterWrapRef.current,
          {
            opacity: 0,
            duration: 1.0,
            ease: 'power2.out',
          },
          '-=0.75'
        )
        .from(
          kickerRef.current,
          {
            y: 12,
            opacity: 0,
            duration: 0.75,
          },
          '-=0.5'
        )
        .from(
          introBlockRef.current,
          {
            y: 18,
            opacity: 0,
            duration: 0.85,
          },
          '-=0.6'
        );
    }, stageRef);

    return () => {
      plungeTlRef.current?.kill();
      ctx.revert();
    };
  }, []);

  const triggerPlunge = () => {
    if (isPlungingRef.current) return;

    const runPlunge = () => {
      if (isPlungingRef.current) return;
      isPlungingRef.current = true;

      if (reducedMotion) {
        setSplashSignal((s) => s + 1);
        gsap.delayedCall(0.6, () => {
          isPlungingRef.current = false;
        });
        return;
      }

      const anchorEl = titleAnchorRef.current;
      if (!anchorEl) {
        isPlungingRef.current = false;
        return;
      }

      const letterEls = Array.from(anchorEl.querySelectorAll<HTMLElement>('.silica-letter-visible'));
      if (letterEls.length === 0) {
        isPlungingRef.current = false;
        return;
      }

      const titleHeight = anchorEl.getBoundingClientRect().height || 160;
      const fontSizePx = parseFloat(window.getComputedStyle(anchorEl).fontSize) || titleHeight * 1.15;
      const sinkDepth = Math.ceil(titleHeight * 0.92 + 30);
      const stagger = 0.042;

      plungeTlRef.current?.kill();
      const tl = gsap.timeline({
        onComplete: () => {
          for (let i = 0; i < 8; i++) {
            letterStatesRef.current[i] = { sinkPx: 0, scale: 1 };
          }
          runoffRef.current?.clearEmerging();
          gsap.set(letterEls, { clearProps: 'y,scale,transformOrigin' });
          isPlungingRef.current = false;
        },
      });

      letterEls.forEach((el, idx) => {
        const t0 = idx * stagger;
        const proxy = { y: 0, scale: 1 };
        const boxRect = el.getBoundingClientRect();
        const char = el.textContent?.trim() || 'S';
        const unscaledW = el.offsetWidth || boxRect.width;
        const unscaledH = el.offsetHeight || boxRect.height;
        const normX = Math.min(
          0.95,
          Math.max(0.05, (boxRect.left + boxRect.width / 2) / Math.max(1, window.innerWidth))
        );
        let breachRippled = false;

        const syncLetter = () => {
          gsap.set(el, { y: proxy.y, scale: proxy.scale, transformOrigin: '50% 50%' });
          if (idx < letterStatesRef.current.length) {
            letterStatesRef.current[idx] = { sinkPx: proxy.y, scale: proxy.scale };
          }
        };

        tl.to(
          proxy,
          {
            y: sinkDepth,
            scale: 1.11,
            duration: 1.6,
            ease: 'sine.inOut',
            onUpdate: syncLetter,
          },
          t0
        )
          .call(
            () => {
              ripplePushRef.current?.(normX, 0.3);
            },
            undefined,
            t0 + 0.34
          )
          .to(
            proxy,
            {
              y: sinkDepth + 4,
              scale: 1.115,
              duration: 0.42,
              ease: 'sine.inOut',
              onUpdate: syncLetter,
            },
            t0 + 1.6
          )
          .to(
            proxy,
            {
              y: 0,
              scale: 1.0,
              duration: 1.48,
              ease: 'power3.out',
              onUpdate: () => {
                syncLetter();

                if (!breachRippled && proxy.y < sinkDepth * 0.78) {
                  breachRippled = true;
                  ripplePushRef.current?.(normX, 0.42);
                }

                if (proxy.y < sinkDepth * 0.92) {
                  const liveRect = el.getBoundingClientRect();
                  const emergenceProgress = 1 - Math.min(1, Math.max(0, proxy.y / sinkDepth));
                  const wetness = Math.min(1, Math.max(0.35, 1.05 - emergenceProgress * 0.55));
                  runoffRef.current?.updateLetter(
                    idx,
                    char,
                    liveRect,
                    unscaledW,
                    unscaledH,
                    fontSizePx,
                    wetness,
                    proxy.y > 4
                  );
                }
              },
            },
            t0 + 2.02
          );
      });

      tl.call(() => setSplashSignal((s) => s + 1), undefined, 2.18);
      plungeTlRef.current = tl;
    };

    if (window.scrollY > 24) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      gsap.delayedCall(reducedMotion ? 0.05 : 0.42, runPlunge);
    } else {
      runPlunge();
    }
  };

  const triggerPlungeRef = useRef(triggerPlunge);
  triggerPlungeRef.current = triggerPlunge;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 's' || e.key === 'S') {
        triggerPlungeRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section
      ref={stageRef}
      aria-label="SILICA UI Hero Showcase"
      className="water-hero-section"
    >
      {/* Subtle Top Quick Navigation between .home-title and .home-install */}
      <nav ref={navRef} className="water-hero-nav" aria-label="Primary destinations">
        <Link to="/getting-started">Docs</Link>
        <Link to="/components">Components</Link>
        <Link to="/design-system">Design System</Link>
        <Link to="/examples">Examples</Link>
      </nav>

      {/* Monumental SILICA UI Wordmark straddling the 50vh waterline (60% floating above, 40% submerged) */}
      <div className="water-hero-monument">
        <div ref={kickerRef} className="water-hero-kicker">
          <span>W3C Custom Elements</span>
          <span aria-hidden="true">·</span>
          <span>Shadow DOM</span>
          <span aria-hidden="true">·</span>
          <span>Zero Framework Lock-In</span>
        </div>

        <h1 ref={titleAnchorRef} aria-label="SILICA UI" className="water-hero-title">
          <span ref={titleInnerRef} className="water-hero-title-inner">
            {'SILICA UI'.split('').map((char, idx) =>
              char === ' ' ? (
                <span key={`space-${idx}`} className="silica-letter-box is-space">
                  <span className="silica-letter">&nbsp;</span>
                </span>
              ) : (
                <span
                  key={`${char}-${idx}`}
                  role={idx === 0 ? 'button' : undefined}
                  tabIndex={idx === 0 ? 0 : undefined}
                  aria-label={idx === 0 ? 'Submerge SILICA UI into water' : undefined}
                  data-interactive-ui={idx === 0 ? 'true' : undefined}
                  onClick={idx === 0 ? triggerPlunge : undefined}
                  onKeyDown={
                    idx === 0
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            triggerPlunge();
                          }
                        }
                      : undefined
                  }
                  className={`silica-letter-box ${idx === 0 ? 'is-trigger' : ''}`}
                >
                  <span className="silica-letter silica-letter-visible">
                    <span aria-hidden="true" className="silica-letter-glow" />
                    <span className="silica-letter-glyph">{char}</span>
                  </span>
                </span>
              )
            )}
          </span>
        </h1>
      </div>

      {/* Lower Water Volume (starts at 45vh with undulating shoreline at 50vh) */}
      <div ref={waterWrapRef} className="water-hero-volume">
        <WaterReflectionCanvas
          anchorRef={titleAnchorRef}
          preset="calm"
          scrollProgressRef={scrollProgressRef}
          scrollVelocityRef={scrollVelocityRef}
          pulseSignal={0}
          letterStatesRef={letterStatesRef}
          isPlungingRef={isPlungingRef}
          ripplePushRef={ripplePushRef}
          splashSignal={splashSignal}
          reducedMotion={reducedMotion}
        />

        <div ref={introBlockRef} className="water-hero-editorial">
          <div className="water-hero-copy">
            <p className="water-hero-lead">
              Architectural web components engineered for native browser speed, tactile precision, and silent visual clarity.
            </p>
            <p className="water-hero-hint">
              Move cursor or click water to ripple surface · Click S to plunge
            </p>
          </div>
          <Link to="/components" className="water-hero-browse-link">
            Explore Components &rarr;
          </Link>
        </div>
      </div>

      <WaterRunoffOverlay
        ref={runoffRef}
        waterlineYRatio={0.5}
        onImpact={(nx, str) => ripplePushRef.current?.(nx, str)}
      />
    </section>
  );
}
