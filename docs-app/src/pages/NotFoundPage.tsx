import { useEffect, useRef, useState, type PointerEvent } from 'react';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons';
import { WaterReflectionCanvas, type LetterMotionState } from '../components/WaterReflectionCanvas';
import { WaterRunoffOverlay, type RunoffHandle } from '../components/WaterRunoffOverlay';
import { usePageMeta } from '../utils/seo';
import '../styles/hero-section.css';
import '../styles/not-found.css';

const DIGITS = ['4', '0', '4'];
const ROUTE_LABEL = 'Error 404 \u00b7 Unregistered Route';
const SCRAMBLE_CHARS = '014SILCAX_#';

export default function NotFoundPage() {
  usePageMeta('Page not found', 'The requested Silica UI documentation page does not exist.');

  const stage = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const water = useRef<HTMLDivElement>(null);
  const editorial = useRef<HTMLDivElement>(null);
  const routeLabel = useRef<HTMLSpanElement>(null);
  const scrollProgress = useRef(0);
  const scrollVelocity = useRef(0);
  const motion = useRef<LetterMotionState[]>(DIGITS.map(() => ({ sinkPx: 0, scale: 1 })));
  const isMoving = useRef(false);
  const entrance = useRef<gsap.core.Timeline | null>(null);
  const plunge = useRef<gsap.core.Timeline | null>(null);
  const bobStart = useRef(0);
  const runoff = useRef<RunoffHandle>(null);
  const ripple = useRef<((x: number, strength: number) => void) | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(media.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || !anchor.current) return;
    const digits = Array.from(anchor.current.querySelectorAll<HTMLElement>('.silica-letter-visible'));
    let ready = false;
    let frame = 0;
    const label = routeLabel.current;
    const scramble = window.setInterval(() => {
      const settled = Math.floor(++frame / 22 * ROUTE_LABEL.length);
      if (label) {
        label.textContent = Array.from(ROUTE_LABEL, (char, index) =>
          index < settled || char === ' ' || char === '\u00b7'
            ? char
            : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
        ).join('');
      }
      if (frame >= 22) window.clearInterval(scramble);
    }, 28);

    const context = gsap.context(() => {
      entrance.current = gsap.timeline({
        defaults: { ease: 'power4.out' },
        onComplete: () => {
          ready = true;
          isMoving.current = true;
          bobStart.current = performance.now() / 1000;
        },
      }).from(digits, { y: 44, opacity: 0, stagger: 0.08, duration: 1.05 })
        .from(water.current, { opacity: 0, duration: 0.95, ease: 'power2.out' }, '-=0.8')
        .from(editorial.current, { opacity: 0, y: 22, duration: 0.85 }, '-=0.55');
    }, stage);

    const setters = digits.map(digit => ({
      y: gsap.quickSetter(digit, 'y', 'px'),
      scale: gsap.quickSetter(digit, 'scale'),
    }));
    const float = () => {
      if (!ready || plunge.current || document.hidden) return;
      const time = performance.now() / 1000 - bobStart.current;
      const ramp = Math.min(1, time / 1.2);
      motion.current.forEach((state, index) => {
        state.sinkPx = Math.sin(time * 1.18 + index * 1.65) * 5.5 * ramp;
        state.scale = 1 + Math.sin(time * 0.95 + index * 1.3) * 0.009 * ramp;
        setters[index].y(state.sinkPx);
        setters[index].scale(state.scale);
      });
    };
    gsap.ticker.add(float);

    return () => {
      window.clearInterval(scramble);
      if (label) label.textContent = ROUTE_LABEL;
      gsap.ticker.remove(float);
      plunge.current?.kill();
      plunge.current = null;
      entrance.current = null;
      context.revert();
      gsap.set(digits, { clearProps: 'transform,opacity' });
      motion.current.forEach(state => { state.sinkPx = 0; state.scale = 1; });
      isMoving.current = false;
      runoff.current?.clearEmerging();
    };
  }, [reducedMotion]);

  function submerge(origin: number) {
    if (reducedMotion || plunge.current || !anchor.current) return;
    entrance.current?.progress(1);
    const letters = Array.from(anchor.current.querySelectorAll<HTMLElement>('.silica-letter-visible'));
    const fontSize = parseFloat(getComputedStyle(anchor.current).fontSize);
    const sinkDepth = Math.ceil(anchor.current.getBoundingClientRect().height * 0.94 + 34);
    isMoving.current = true;
    const timeline = gsap.timeline({
      onComplete: () => {
        runoff.current?.clearEmerging();
        plunge.current = null;
        bobStart.current = performance.now() / 1000;
      },
    });
    plunge.current = timeline;

    letters.forEach((letter, index) => {
      const state = motion.current[index];
      const start = Math.abs(index - origin) * 0.085;
      const bounds = letter.getBoundingClientRect();
      const width = letter.offsetWidth;
      const height = letter.offsetHeight;
      const center = Math.min(0.92, Math.max(0.08, (bounds.left + bounds.width / 2) / window.innerWidth));
      const setY = gsap.quickSetter(letter, 'y', 'px');
      const setScale = gsap.quickSetter(letter, 'scale');
      const sync = () => { setY(state.sinkPx); setScale(state.scale); };
      let breached = false;

      timeline.to(state, {
        sinkPx: sinkDepth, scale: 1.12, duration: 1.35, ease: 'sine.inOut', onUpdate: sync,
      }, start)
        .call(() => ripple.current?.(center, 0.42), [], start + 0.28)
        .to(state, {
          sinkPx: sinkDepth + 5, scale: 1.125, duration: 0.36, ease: 'sine.inOut', onUpdate: sync,
        }, start + 1.35)
        .to(state, {
          sinkPx: 0, scale: 1, duration: 1.45, ease: 'power3.out',
          onUpdate: () => {
            sync();
            if (!breached && state.sinkPx < sinkDepth * 0.78) {
              breached = true;
              ripple.current?.(center, 0.48);
            }
            if (state.sinkPx < sinkDepth * 0.92) {
              const wetness = Math.min(1, Math.max(0.35, 0.5 + state.sinkPx / sinkDepth * 0.55));
              runoff.current?.updateLetter(index, DIGITS[index], letter.getBoundingClientRect(),
                width, height, fontSize, wetness, state.sinkPx > 4);
            }
          },
        }, start + 1.71);
    });
    timeline.call(() => {
      [0.28, 0.5, 0.72].forEach(x => ripple.current?.(x, 0.72));
    }, [], 1.88);
  }

  function illuminate(event: PointerEvent<HTMLElement>) {
    if (reducedMotion || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', (event.clientX - rect.left) + 'px');
    event.currentTarget.style.setProperty('--spot-y', (event.clientY - rect.top) + 'px');
  }

  return (
    <main ref={stage} className="water-hero-section not-found-page" onPointerMove={illuminate}>
      <div className="not-found-atmosphere" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => <span key={index} className="not-found-mote" />)}
      </div>
      <div className="water-hero-monument not-found-monument">
        <div ref={anchor} className="water-hero-title not-found-digits" role="group" aria-label="404">
          {DIGITS.map((digit, index) => (
            <button key={index} type="button" className="silica-letter-box is-trigger"
              data-interactive-ui="true" aria-label={'Submerge numeral ' + digit + ' into water'}
              disabled={reducedMotion} onClick={() => submerge(index)}>
              <span className="silica-letter silica-letter-visible">
                <span className="silica-letter-glow" aria-hidden="true" />
                <span className="silica-letter-glyph" aria-hidden="true">{digit}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div ref={water} className="water-hero-volume not-found-water" aria-hidden="true">
        {reducedMotion ? <div className="not-found-still-water" /> : (
          <WaterReflectionCanvas anchorRef={anchor} preset="calm" scrollProgressRef={scrollProgress}
            scrollVelocityRef={scrollVelocity} pulseSignal={0} splashSignal={0} letterStatesRef={motion}
            isPlungingRef={isMoving} ripplePushRef={ripple} reducedMotion={false} />
        )}
      </div>
      {!reducedMotion && <WaterRunoffOverlay ref={runoff} waterlineYRatio={0.5} onImpact={(x, strength) => ripple.current?.(x, strength)} />}
      <div ref={editorial} className="water-hero-editorial not-found-editorial">
        <div className="not-found-copy">
          <p className="not-found-label"><span className="sr-only">{ROUTE_LABEL}</span><span ref={routeLabel} aria-hidden="true">{ROUTE_LABEL}</span></p>
          <h1>Page not found</h1>
          <p>Browse the component catalog or return to the homepage.</p>
          <div className="not-found-actions">
            <Link to="/" className="not-found-home"><ArrowRightIcon />Go home</Link>
            <Link to="/components">Browse components<ArrowRightIcon /></Link>
          </div>
        </div>
      </div>
    </main>
  );
}
