import { useEffect, useRef } from 'react';
import { useSiteTheme } from '../theme';
import { SilicaWordmark } from './SilicaLogoMark';

export function FooterReflection() {
  const surface = useRef<HTMLCanvasElement>(null);
  const wordmark = useRef<HTMLDivElement>(null);
  const pointer = useRef(0.5);
  const theme = useSiteTheme();

  useEffect(() => {
    const canvas = surface.current;
    const name = wordmark.current?.firstElementChild;
    if (!canvas || !name) return;
    const ctx = canvas.getContext('2d');
    const source = document.createElement('canvas');
    const ink = source.getContext('2d');
    if (!ctx || !ink) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let last = 0;
    let center = 0.5;

    // Paint the type once, then move narrow strips of its reflection.
    const resize = () => {
      const style = getComputedStyle(name);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const density = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = source.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      source.height = Math.ceil(parseFloat(style.fontSize) * density);
      ink.scale(density, -density);
      ink.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
      ink.letterSpacing = style.letterSpacing;
      ink.textAlign = 'center';
      ink.fillStyle = style.color;
      const text = name.textContent ?? '';
      const textWidth = ink.measureText(text).width;
      const ui = name.firstElementChild;
      if (ui) {
        const uiStyle = getComputedStyle(ui);
        ink.textAlign = 'left';
        const left = (width - textWidth) / 2;
        ink.fillText('Silica', left, 0);
        ink.font = uiStyle.fontWeight + ' ' + uiStyle.fontSize + ' ' + uiStyle.fontFamily;
        ink.textAlign = 'right';
        ink.globalAlpha = 0.78;
        ink.fillText('UI', width - left, 0);
      }
      draw(0);
    };

    const draw = (time: number) => {
      const { width, height } = canvas;
      center += (pointer.current - center) * 0.08;
      ctx.clearRect(0, 0, width, height);
      const amplitude = Math.min(26, width * 0.019);
      for (let y = 0; y < height; y += 2) {
        const depth = y / height;
        const phase = Math.log(1 + depth * 6) * 10 - time;
        const wave = Math.sin(phase) + 0.32 * Math.sin(phase * 1.8 + time * 0.6);
        const ripple = Math.sin(phase * 3.6 + time * 0.4);
        const shift = amplitude * (wave * (0.08 + depth) + ripple * 0.07);
        const stretch = width * depth * 0.14;
        const row = Math.max(0, y * 1.4 + wave * height * 0.012);
        ctx.globalAlpha = 0.86 + 0.14 * ripple;
        ctx.drawImage(source, 0, row, width, 4, shift - stretch * center, y, width + stretch, 2);
      }
    };

    function animate(now: number) {
      if (now - last >= 1000 / 30) {
        draw(now * 0.0016);
        last = now;
      }
      frame = requestAnimationFrame(animate);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !motion.matches) frame = requestAnimationFrame(animate);
      else if (visible) draw(0);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    observer.observe(canvas);
    document.fonts.addEventListener('loadingdone', resize);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      sizes.disconnect();
      cancelAnimationFrame(frame);
      document.fonts.removeEventListener('loadingdone', resize);
      motion.removeEventListener('change', sync);
    };
  }, [theme]);

  return (
    <div className="footer-water" onPointerMove={event => {
      const bounds = event.currentTarget.getBoundingClientRect();
      pointer.current = (event.clientX - bounds.left) / bounds.width;
      event.currentTarget.style.setProperty('--glint', pointer.current * 100 + '%');
    }}>
      <div ref={wordmark} className="footer-name"><SilicaWordmark /></div>
      <canvas ref={surface} aria-hidden="true" />
    </div>
  );
}
