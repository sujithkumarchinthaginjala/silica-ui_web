import React, { useEffect, useImperativeHandle, useRef } from 'react';

export interface RunoffHandle {
  /** Update an emerging letter's live bounds & wetness (0..1) so water clings, sheds, and drips off its true glyph contour */
  updateLetter: (
    idx: number,
    char: string,
    rect: DOMRect,
    unscaledW: number,
    unscaledH: number,
    fontSizePx: number,
    wetness: number,
    isEmerging: boolean
  ) => void;
  /** Reset all tracked letters and fade remaining hanging drops cleanly */
  clearEmerging: () => void;
}

interface DripAnchor {
  nx: number;
  ny: number;
}

interface GlyphCacheEntry {
  key: string;
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  dripAnchors: DripAnchor[];
  rivuletXs: number[];
}

interface DripParticle {
  letterIdx: number;
  anchorNx: number;
  anchorNy: number;
  attached: boolean;
  attachAge: number;
  maxAttachAge: number;
  stretchPx: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

interface ActiveLetterState {
  char: string;
  rect: DOMRect;
  unscaledW: number;
  unscaledH: number;
  fontSizePx: number;
  wetness: number;
  isEmerging: boolean;
  lastDripAt: number;
  updatedAt: number;
}

export interface WaterRunoffOverlayProps {
  /** Viewport Y ratio of the 50% waterline where falling droplets splash back into the sea */
  waterlineYRatio?: number;
  /** Callback when a falling droplet splashes back into the water surface */
  onImpact?: (normX: number, strength: number) => void;
}

function buildGlyphEntry(
  char: string,
  unscaledW: number,
  unscaledH: number,
  fontSizePx: number
): GlyphCacheEntry {
  const w = Math.max(16, Math.round(unscaledW));
  const h = Math.max(16, Math.round(unscaledH));
  const key = `${char}|${w}|${h}|${Math.round(fontSizePx)}`;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const dripAnchors: DripAnchor[] = [];
  const rivuletXs: number[] = [];

  if (ctx) {
    ctx.font = `700 ${fontSizePx}px "Archivo", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const metrics = ctx.measureText(char);
    const ascent = metrics.fontBoundingBoxAscent || fontSizePx * 0.88;
    const descent = metrics.fontBoundingBoxDescent || fontSizePx * 0.22;
    const halfLead = (h - (ascent + descent)) / 2;
    const bx = w * 0.5;
    const by = halfLead + ascent;

    ctx.fillStyle = '#ffffff';
    ctx.fillText(char, bx, by);

    const img = ctx.getImageData(0, 0, w, h).data;
    const stepX = Math.max(3, Math.floor(w / 18));

    for (let x = 2; x < w - 2; x += stepX) {
      let hasSolidInCol = false;
      for (let y = Math.floor(h * 0.16); y < h - 3; y++) {
        const aHere = img[(y * w + x) * 4 + 3];
        if (aHere > 150) {
          hasSolidInCol = true;
          const aBelow1 = img[((y + 1) * w + x) * 4 + 3];
          const aBelow2 = img[((y + 2) * w + x) * 4 + 3];
          if (aBelow1 < 90 && aBelow2 < 50) {
            dripAnchors.push({ nx: x / w, ny: y / h });
          }
        }
      }
      if (hasSolidInCol) {
        rivuletXs.push(x / w);
      }
    }

    const stepY = Math.max(4, Math.floor(h / 16));
    for (let y = Math.floor(h * 0.24); y < Math.floor(h * 0.56); y += stepY) {
      for (let x = 2; x < w - 3; x++) {
        const aHere = img[(y * w + x) * 4 + 3];
        if (aHere > 150) {
          const aLeft = img[(y * w + (x - 1)) * 4 + 3];
          const aRight = img[(y * w + (x + 1)) * 4 + 3];
          if (aLeft < 70 || aRight < 70) {
            dripAnchors.push({ nx: x / w, ny: y / h });
          }
        }
      }
    }

    if (dripAnchors.length === 0) {
      dripAnchors.push({ nx: 0.42, ny: 0.45 }, { nx: 0.58, ny: 0.45 });
    }
    if (rivuletXs.length === 0) {
      rivuletXs.push(0.45, 0.55);
    }
  }

  return { key, canvas, w, h, dripAnchors, rivuletXs };
}

export const WaterRunoffOverlay = React.forwardRef<RunoffHandle, WaterRunoffOverlayProps>(
  ({ waterlineYRatio = 0.5, onImpact }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const glyphCacheRef = useRef<Map<string, GlyphCacheEntry>>(new Map());
    const lettersRef = useRef<Map<number, ActiveLetterState>>(new Map());
    const dripsRef = useRef<DripParticle[]>([]);
    const rafRef = useRef<number>(0);
    const lastTimeRef = useRef<number>(0);
    const onImpactRef = useRef(onImpact);
    onImpactRef.current = onImpact;

    const getGlyph = (char: string, unscaledW: number, unscaledH: number, fontSizePx: number) => {
      const w = Math.max(16, Math.round(unscaledW));
      const h = Math.max(16, Math.round(unscaledH));
      const key = `${char}|${w}|${h}|${Math.round(fontSizePx)}`;
      const existing = glyphCacheRef.current.get(key);
      if (existing) return existing;
      const entry = buildGlyphEntry(char, w, h, fontSizePx);
      glyphCacheRef.current.set(key, entry);
      return entry;
    };

    const startLoop = () => {
      if (rafRef.current) return;
      lastTimeRef.current = performance.now();

      const step = (now: number) => {
        const canvas = canvasRef.current;
        if (!canvas) {
          rafRef.current = 0;
          return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          rafRef.current = 0;
          return;
        }

        const dt = Math.min(0.033, Math.max(0.001, (now - lastTimeRef.current) * 0.001));
        lastTimeRef.current = now;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const canvasRect = canvas.getBoundingClientRect();
        const cssW = Math.max(1, canvasRect.width);
        const cssH = Math.max(1, canvasRect.height);
        const targetW = Math.floor(cssW * dpr);
        const targetH = Math.floor(cssH * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssW, cssH);

        const waterlineY = cssH * waterlineYRatio;
        let hasActiveWork = false;

        if (!scratchCanvasRef.current) {
          scratchCanvasRef.current = document.createElement('canvas');
        }
        const scratch = scratchCanvasRef.current;
        const sCtx = scratch.getContext('2d');

        lettersRef.current.forEach((state, idx) => {
          const idleMs = now - state.updatedAt;
          if (!state.isEmerging && idleMs > 40) {
            state.wetness = Math.max(0, state.wetness - dt * 1.45);
          }
          if (state.wetness <= 0.01) {
            lettersRef.current.delete(idx);
            return;
          }

          hasActiveWork = true;
          const { rect, char, unscaledW, unscaledH, fontSizePx, wetness } = state;
          if (rect.top >= waterlineY - 2 || rect.width <= 0 || rect.height <= 0) return;

          const glyph = getGlyph(char, unscaledW, unscaledH, fontSizePx);

          if (sCtx) {
            const sw = Math.max(16, Math.ceil(rect.width * dpr));
            const sh = Math.max(16, Math.ceil(rect.height * dpr));
            if (scratch.width !== sw || scratch.height !== sh) {
              scratch.width = sw;
              scratch.height = sh;
            }
            sCtx.setTransform(1, 0, 0, 1, 0, 0);
            sCtx.clearRect(0, 0, sw, sh);

            const exposedRatio = Math.min(1, Math.max(0, (waterlineY - rect.top) / rect.height));
            const clipH = sh * exposedRatio;

            if (clipH > 2) {
              sCtx.save();
              sCtx.beginPath();
              sCtx.rect(0, 0, sw, clipH);
              sCtx.clip();

              const timeSec = now * 0.001;
              const numChannels = Math.min(5, glyph.rivuletXs.length);
              for (let c = 0; c < numChannels; c++) {
                const sampleIdx = Math.floor((c / Math.max(1, numChannels)) * glyph.rivuletXs.length);
                const nx = glyph.rivuletXs[sampleIdx] ?? 0.5;
                const cx = nx * sw;
                const wobble = Math.sin(timeSec * 3.8 + idx * 1.3 + c * 2.1) * (1.8 * dpr);
                const flowPhase = (timeSec * 1.55 + idx * 0.19 + c * 0.31) % 1;
                const startY = Math.max(0, (flowPhase - 0.35) * sh);
                const endY = Math.min(clipH, (flowPhase + 0.45) * sh);

                if (endY > startY + 2) {
                  const channelGrad = sCtx.createLinearGradient(cx, startY, cx, endY);
                  channelGrad.addColorStop(0, 'rgba(18, 28, 44, 0)');
                  channelGrad.addColorStop(0.45, `rgba(14, 24, 40, ${0.32 * wetness})`);
                  channelGrad.addColorStop(0.85, `rgba(160, 200, 245, ${0.26 * wetness})`);
                  channelGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

                  sCtx.strokeStyle = channelGrad;
                  sCtx.lineWidth = (2.4 + (c % 2) * 1.1) * dpr;
                  sCtx.lineCap = 'round';
                  sCtx.beginPath();
                  sCtx.moveTo(cx, startY);
                  sCtx.quadraticCurveTo(cx + wobble, (startY + endY) * 0.5, cx - wobble * 0.4, endY);
                  sCtx.stroke();
                }
              }

              if (rect.bottom > waterlineY - 8) {
                const collarGrad = sCtx.createLinearGradient(0, Math.max(0, clipH - 18 * dpr), 0, clipH);
                collarGrad.addColorStop(0, 'rgba(185, 215, 250, 0)');
                collarGrad.addColorStop(0.7, `rgba(195, 222, 255, ${0.36 * wetness})`);
                collarGrad.addColorStop(1, `rgba(255, 255, 255, ${0.58 * wetness})`);
                sCtx.fillStyle = collarGrad;
                sCtx.fillRect(0, Math.max(0, clipH - 18 * dpr), sw, 18 * dpr);
              }

              sCtx.globalCompositeOperation = 'destination-in';
              sCtx.drawImage(glyph.canvas, 0, 0, sw, sh);
              sCtx.restore();

              ctx.drawImage(scratch, rect.left, rect.top, rect.width, rect.height);
            }
          }

          if (state.isEmerging && rect.bottom > waterlineY - 4 && rect.top < waterlineY - 4) {
            const collarAlpha = wetness * 0.34;
            const collarW = rect.width * 0.78;
            const cx = rect.left + rect.width * 0.5;
            const colGrad = ctx.createRadialGradient(cx, waterlineY, 2, cx, waterlineY, collarW * 0.55);
            colGrad.addColorStop(0, `rgba(235, 244, 255, ${collarAlpha})`);
            colGrad.addColorStop(0.55, `rgba(195, 218, 248, ${collarAlpha * 0.45})`);
            colGrad.addColorStop(1, 'rgba(195, 218, 248, 0)');
            ctx.fillStyle = colGrad;
            ctx.beginPath();
            ctx.ellipse(cx, waterlineY, collarW * 0.55, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          if (
            state.isEmerging &&
            wetness > 0.25 &&
            now - state.lastDripAt > 85 &&
            dripsRef.current.length < 75
          ) {
            state.lastDripAt = now;
            const validAnchors = glyph.dripAnchors.filter((a) => {
              const ay = rect.top + a.ny * rect.height;
              return ay < waterlineY - 12 && ay > rect.top + rect.height * 0.16;
            });

            if (validAnchors.length > 0) {
              const spawnCount = Math.random() < 0.65 ? 1 : 2;
              for (let s = 0; s < spawnCount; s++) {
                const anchor = validAnchors[Math.floor(Math.random() * validAnchors.length)];
                const ax = rect.left + anchor.nx * rect.width;
                const ay = rect.top + anchor.ny * rect.height;
                dripsRef.current.push({
                  letterIdx: idx,
                  anchorNx: anchor.nx,
                  anchorNy: anchor.ny,
                  attached: true,
                  attachAge: 0,
                  maxAttachAge: 0.16 + Math.random() * 0.18,
                  stretchPx: 2,
                  x: ax,
                  y: ay,
                  vx: (Math.random() - 0.5) * 8,
                  vy: 14 + Math.random() * 20,
                  radius: 1.7 + Math.random() * 1.35,
                  alpha: 0.72 + Math.random() * 0.24,
                });
              }
            }
          }
        });

        const nextDrips: DripParticle[] = [];
        const gravity = 780;

        for (let i = 0; i < dripsRef.current.length; i++) {
          const d = dripsRef.current[i];

          if (d.attached) {
            const host = lettersRef.current.get(d.letterIdx);
            if (!host || host.rect.top >= waterlineY - 6) {
              d.attached = false;
            } else {
              d.attachAge += dt;
              const ax = host.rect.left + d.anchorNx * host.rect.width;
              const ay = host.rect.top + d.anchorNy * host.rect.height;
              const tNorm = Math.min(1, d.attachAge / d.maxAttachAge);
              d.stretchPx = 2.5 + tNorm * tNorm * 11.5;
              d.x = ax;
              d.y = ay + d.stretchPx;

              if (d.y >= waterlineY - 3) {
                continue;
              }

              if (d.attachAge >= d.maxAttachAge) {
                d.attached = false;
                d.vy = 22 + Math.random() * 24;
              } else {
                const neckTopY = ay - 1;
                const r = d.radius * (0.65 + 0.42 * tNorm);
                const neckGrad = ctx.createLinearGradient(ax, neckTopY, d.x, d.y);
                neckGrad.addColorStop(0, `rgba(225, 238, 255, ${d.alpha * 0.65})`);
                neckGrad.addColorStop(1, `rgba(240, 247, 255, ${d.alpha * 0.88})`);

                ctx.fillStyle = neckGrad;
                ctx.beginPath();
                ctx.moveTo(ax - r * 0.72, neckTopY);
                ctx.quadraticCurveTo(ax - r * 0.25, (neckTopY + d.y) * 0.52, d.x - r * 0.88, d.y);
                ctx.arc(d.x, d.y, r * 0.88, Math.PI, 0, true);
                ctx.quadraticCurveTo(ax + r * 0.25, (neckTopY + d.y) * 0.52, ax + r * 0.72, neckTopY);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = `rgba(255, 255, 255, ${d.alpha * 0.9})`;
                ctx.beginPath();
                ctx.arc(d.x - r * 0.15, d.y + r * 0.18, r * 0.42, 0, Math.PI * 2);
                ctx.fill();

                nextDrips.push(d);
                continue;
              }
            }
          }

          d.vy += gravity * dt;
          d.vx *= 0.99;
          d.x += d.vx * dt;
          d.y += d.vy * dt;

          const distToSurface = waterlineY - d.y;
          const surfaceFade = distToSurface < 12 ? Math.max(0, distToSurface / 12) : 1;
          const drawAlpha = d.alpha * surfaceFade;

          if (drawAlpha > 0.02 && d.y < waterlineY + 2) {
            const tailLen = Math.min(7.5, d.radius * 1.4 + d.vy * 0.011);
            const r = d.radius;

            const dropGrad = ctx.createRadialGradient(
              d.x - r * 0.2,
              d.y + r * 0.15,
              r * 0.1,
              d.x,
              d.y,
              r * 1.35
            );
            dropGrad.addColorStop(0, `rgba(255, 255, 255, ${drawAlpha * 0.92})`);
            dropGrad.addColorStop(0.55, `rgba(205, 224, 250, ${drawAlpha * 0.52})`);
            dropGrad.addColorStop(1, `rgba(170, 200, 240, ${drawAlpha * 0.16})`);

            ctx.fillStyle = dropGrad;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y - tailLen);
            ctx.quadraticCurveTo(d.x + r * 1.05, d.y - r * 0.2, d.x + r, d.y);
            ctx.arc(d.x, d.y, r, 0, Math.PI, false);
            ctx.quadraticCurveTo(d.x - r * 1.05, d.y - r * 0.2, d.x, d.y - tailLen);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = `rgba(255, 255, 255, ${drawAlpha * 0.95})`;
            ctx.beginPath();
            ctx.arc(d.x - r * 0.22, d.y + r * 0.22, r * 0.34, 0, Math.PI * 2);
            ctx.fill();
          }

          if (d.y < waterlineY + 3) {
            nextDrips.push(d);
          } else if (onImpactRef.current && Math.random() < 0.72) {
            onImpactRef.current(
              Math.min(0.98, Math.max(0.02, d.x / Math.max(1, cssW))),
              0.16 + Math.min(0.14, d.radius * 0.04)
            );
          }
        }

        dripsRef.current = nextDrips;

        if (hasActiveWork || nextDrips.length > 0) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, cssW, cssH);
          rafRef.current = 0;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    };

    useImperativeHandle(ref, () => ({
      updateLetter(idx, char, rect, unscaledW, unscaledH, fontSizePx, wetness, isEmerging) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const canvasRect = canvasRef.current?.getBoundingClientRect();
        const localRect = canvasRect
          ? new DOMRect(rect.left - canvasRect.left, rect.top - canvasRect.top, rect.width, rect.height)
          : rect;
        const now = performance.now();
        const prev = lettersRef.current.get(idx);
        lettersRef.current.set(idx, {
          char,
          rect: localRect,
          unscaledW,
          unscaledH,
          fontSizePx,
          wetness,
          isEmerging,
          lastDripAt: prev?.lastDripAt ?? 0,
          updatedAt: now,
        });
        startLoop();
      },
      clearEmerging() {
        lettersRef.current.forEach((state) => {
          state.isEmerging = false;
        });
      },
    }));

    useEffect(() => {
      return () => {
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="water-runoff-overlay"
      />
    );
  }
);

WaterRunoffOverlay.displayName = 'WaterRunoffOverlay';
