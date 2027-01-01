import React, { useEffect, useRef } from 'react';

export type WaterPhysicsPreset = 'calm' | 'tidal' | 'resonant';

interface WaterPhysicsConfig {
  damping: number;
  tension: number;
  ambientSwell: number;
  refraction: number;
  pointerStrength: number;
  specular: number;
}

const PRESET_CONFIGS: Record<WaterPhysicsPreset, WaterPhysicsConfig> = {
  calm: {
    damping: 0.987,
    tension: 0.35,
    ambientSwell: 0.018,
    refraction: 0.06,
    pointerStrength: 0.36,
    specular: 0.34,
  },
  tidal: {
    damping: 0.991,
    tension: 0.44,
    ambientSwell: 0.032,
    refraction: 0.085,
    pointerStrength: 0.48,
    specular: 0.46,
  },
  resonant: {
    damping: 0.995,
    tension: 0.54,
    ambientSwell: 0.024,
    refraction: 0.105,
    pointerStrength: 0.6,
    specular: 0.58,
  },
};

export interface LetterMotionState {
  sinkPx: number;
  scale: number;
}

export interface WaterReflectionCanvasProps {
  /** Reference to the primary SILICA UI heading element for pixel-aligned submerged rendering */
  anchorRef: React.RefObject<HTMLElement | null>;
  /** Active hydrodynamic preset */
  preset: WaterPhysicsPreset;
  /** Scroll progress [0..1] */
  scrollProgressRef: React.MutableRefObject<number>;
  /** Latest scroll velocity */
  scrollVelocityRef: React.MutableRefObject<number>;
  /** Incremented externally to trigger a radial center impulse */
  pulseSignal: number;
  /** Per-letter sink offset (CSS px) and scale for the 8 visible letters in SILICA UI */
  letterStatesRef: React.MutableRefObject<LetterMotionState[]>;
  /** True while the plunge-and-resurface choreography is active */
  isPlungingRef: React.MutableRefObject<boolean>;
  /** Optional ref populated with a callback to inject micro-ripples from falling water droplets */
  ripplePushRef?: React.MutableRefObject<((normX: number, strength: number) => void) | null>;
  /** Incremented externally to trigger a multi-point waterline splash */
  splashSignal: number;
  /** Respect reduced motion preference */
  reducedMotion: boolean;
}

const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

function buildSimShader(usePackedRgba8: boolean): string {
  const codec = usePackedRgba8
    ? `
vec2 decodePair(vec4 c) {
  float h = (c.r + c.g / 255.0) * 2.0 - 1.0;
  float p = (c.b + c.a / 255.0) * 2.0 - 1.0;
  return vec2(h, p);
}
vec4 encodePair(float h, float p) {
  float nh = clamp(h * 0.5 + 0.5, 0.0, 1.0);
  float np = clamp(p * 0.5 + 0.5, 0.0, 1.0);
  float hHi = floor(nh * 255.0) / 255.0;
  float hLo = fract(nh * 255.0);
  float pHi = floor(np * 255.0) / 255.0;
  float pLo = fract(np * 255.0);
  return vec4(hHi, hLo, pHi, pLo);
}
`
    : `
vec2 decodePair(vec4 c) {
  return c.rg;
}
vec4 encodePair(float h, float p) {
  return vec4(h, p, 0.0, 1.0);
}
`;

  return `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uState;
uniform vec2 uTexel;
uniform float uDamping;
uniform float uTension;
uniform float uAspect;

uniform vec2 uDropPos;
uniform vec2 uDropPrev;
uniform float uDropStrength;
uniform float uDropRadius;

uniform float uImpulseStrength;
uniform vec2 uImpulsePos;
uniform float uScrollImpulse;
uniform float uTime;

${codec}

float distToSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float denom = max(dot(ba, ba), 1e-6);
  float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  vec2 cur = decodePair(texture(uState, vUv));
  float h = cur.x;
  float hPrev = cur.y;

  float n  = decodePair(texture(uState, vUv + vec2(0.0,  uTexel.y))).x;
  float s  = decodePair(texture(uState, vUv + vec2(0.0, -uTexel.y))).x;
  float e  = decodePair(texture(uState, vUv + vec2( uTexel.x, 0.0))).x;
  float w  = decodePair(texture(uState, vUv + vec2(-uTexel.x, 0.0))).x;

  float ne = decodePair(texture(uState, vUv + vec2( uTexel.x,  uTexel.y))).x;
  float nw = decodePair(texture(uState, vUv + vec2(-uTexel.x,  uTexel.y))).x;
  float se = decodePair(texture(uState, vUv + vec2( uTexel.x, -uTexel.y))).x;
  float sw = decodePair(texture(uState, vUv + vec2(-uTexel.x, -uTexel.y))).x;

  float avg = (n + s + e + w) * 0.20 + (ne + nw + se + sw) * 0.05;
  float vel = (h - hPrev) * uDamping;
  float nextH = h + vel + (avg - h) * uTension;

  if (uDropStrength > 0.001) {
    vec2 scaledUv = vec2(vUv.x * uAspect, vUv.y);
    vec2 scaledA  = vec2(uDropPrev.x * uAspect, uDropPrev.y);
    vec2 scaledB  = vec2(uDropPos.x * uAspect, uDropPos.y);
    float d = distToSegment(scaledUv, scaledA, scaledB);
    float influence = exp(-(d * d) / (uDropRadius * uDropRadius));
    nextH -= uDropStrength * influence;
  }

  if (uImpulseStrength > 0.001) {
    vec2 delta = (vUv - uImpulsePos) * vec2(uAspect, 1.0);
    float d = length(delta);
    float ring = exp(-(d * d) / 0.0018) * cos(d * 52.0);
    nextH -= uImpulseStrength * ring;
  }

  if (abs(uScrollImpulse) > 0.0005) {
    float horizonBand = exp(-pow((0.9091 - vUv.y) * 5.2, 2.0));
    nextH += uScrollImpulse * horizonBand * sin(vUv.x * 16.0 + uTime * 3.0);
  }

  float ambientCurrent =
    sin(vUv.x * 10.0 + uTime * 0.65) * cos(vUv.y * 8.0 - uTime * 0.5) * 0.00035;
  nextH += ambientCurrent;

  float edgeX = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x);
  float edgeY = smoothstep(0.0, 0.04, vUv.y);
  nextH *= mix(0.86, 1.0, edgeX * edgeY);
  nextH = clamp(nextH, -0.95, 0.95);

  fragColor = encodePair(nextH, h);
}`;
}

function buildRenderShader(usePackedRgba8: boolean): string {
  const sampleHelper = usePackedRgba8
    ? `
float sampleHeight(vec2 uv) {
  vec4 c = texture(uHeightTex, clamp(uv, 0.002, 0.998));
  return (c.r + c.g / 255.0) * 2.0 - 1.0;
}
`
    : `
float sampleHeight(vec2 uv) {
  return texture(uHeightTex, clamp(uv, 0.002, 0.998)).r;
}
`;

  return `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uHeightTex;
uniform sampler2D uReflectionTex;
uniform sampler2D uLetterTex;
uniform vec2 uTexel;
uniform float uTime;
uniform float uAmbientSwell;
uniform float uRefraction;
uniform float uSpecular;
uniform float uScrollProgress;
uniform float uReducedMotion;
uniform float uDaylight;
uniform float uIsPlunging;
uniform int uLetterCount;
uniform vec4 uLetterStatic[8];
uniform vec4 uLetterMotion[8];

${sampleHelper}

vec3 sampleAtlas(vec2 uv) {
  if (uv.x < 0.002 || uv.x > 0.998 || uv.y < 0.002 || uv.y > 0.998) {
    return vec3(0.0);
  }
  return texture(uReflectionTex, uv).rgb;
}

vec3 sampleLetterCell(int idx, vec2 uv) {
  float uMin = (float(idx) + 0.004) / 8.0;
  float uMax = (float(idx) + 0.996) / 8.0;
  if (uv.x < uMin || uv.x > uMax || uv.y < 0.002 || uv.y > 0.998) {
    return vec3(0.0);
  }
  return texture(uLetterTex, uv).rgb;
}

void main() {
  float motionScale = 1.0 - uReducedMotion;

  float shoreWave = sin(vUv.x * 5.0 + uTime * 0.55) * 0.0055
                  + sin(vUv.x * 11.0 - uTime * 0.85) * 0.0025;
  float simShore = sampleHeight(vec2(vUv.x, 0.9091)) * 0.014;
  float horizonY = 0.9091 + (shoreWave * mix(1.0, 1.45, uDaylight) + simShore) * motionScale;

  float waterMask = smoothstep(horizonY + 0.0045, horizonY - 0.0045, vUv.y);
  if (waterMask < 0.002) {
    fragColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }

  float depth = max(0.0, horizonY - vUv.y);

  float hL = sampleHeight(vUv - vec2(uTexel.x * 1.4, 0.0));
  float hR = sampleHeight(vUv + vec2(uTexel.x * 1.4, 0.0));
  float hD = sampleHeight(vUv - vec2(0.0, uTexel.y * 1.4));
  float hU = sampleHeight(vUv + vec2(0.0, uTexel.y * 1.4));

  float swellX = sin(vUv.x * 11.0 + vUv.y * 4.5 - uTime * 0.62) * 0.65
               + cos(vUv.x * 21.0 - vUv.y * 10.0 + uTime * 0.88) * 0.40
               + sin(vUv.x * 34.0 + vUv.y * 17.0 - uTime * 1.15) * 0.22;
  float swellY = cos(vUv.y * 15.0 + vUv.x * 5.5 + uTime * 0.58) * 0.65
               + sin(vUv.y * 27.0 - vUv.x * 12.0 - uTime * 0.82) * 0.40
               + cos(vUv.y * 42.0 + vUv.x * 20.0 + uTime * 1.10) * 0.22;

  float nx = (hL - hR) * 2.5 + swellX * uAmbientSwell * motionScale;
  float ny = (hD - hU) * 2.5 + swellY * uAmbientSwell * motionScale;
  vec3 normal = normalize(vec3(nx, ny, 0.34));

  float submergedDepth = clamp(depth / 0.35, 0.0, 1.0);
  float perspective = mix(0.55, 1.35, submergedDepth);
  float daylightRefraction = mix(0.52, 0.24, uIsPlunging);
  vec2 distort = normal.xy * uRefraction * perspective * mix(1.0, daylightRefraction, uDaylight);

  vec2 refractedUv = vec2(
    clamp(vUv.x + distort.x, 0.002, 0.998),
    clamp(vUv.y + distort.y * 1.15 - (shoreWave * 0.35 * motionScale), 0.002, 0.998)
  );

  float slopeMag = length(normal.xy);
  float disp = slopeMag * mix(0.0038, 0.0018, uDaylight);
  vec3 submergedText = vec3(0.0);

  if (uIsPlunging < 0.5) {
    vec2 atlasUv = vec2(refractedUv.x, refractedUv.y - 0.28);
    float r = sampleAtlas(atlasUv + vec2(disp, 0.0)).r;
    float g = sampleAtlas(atlasUv).g;
    float b = sampleAtlas(atlasUv - vec2(disp, 0.0)).b;
    submergedText = vec3(r, g, b);
  } else {
    for (int i = 0; i < 8; i++) {
      if (i >= uLetterCount) break;
      vec4 st = uLetterStatic[i];
      vec4 mo = uLetterMotion[i];
      float centerU = st.x;
      float cellHalfSpanU = st.y;
      float centerV = st.z;
      float cellScaleX = st.w;
      float sinkUv = mo.x;
      float letterScale = max(0.5, mo.y);

      float screenCenterV = centerV + 0.28 - sinkUv;
      float unscaledDx = (refractedUv.x - centerU) / letterScale;

      if (abs(unscaledDx) <= cellHalfSpanU) {
        float cellU = (float(i) + 0.5 + (unscaledDx / (cellHalfSpanU * 2.0))) / 8.0;
        float cellV = centerV + (refractedUv.y - screenCenterV) / letterScale;
        float cellDisp = disp * cellScaleX / letterScale;
        vec2 cellUv = vec2(cellU, cellV);
        float lr = sampleLetterCell(i, cellUv + vec2(cellDisp, 0.0)).r;
        float lg = sampleLetterCell(i, cellUv).g;
        float lb = sampleLetterCell(i, cellUv - vec2(cellDisp, 0.0)).b;
        submergedText = max(submergedText, vec3(lr, lg, lb));
      }
    }
  }

  float waterClarity = mix(0.82, 0.46, smoothstep(0.0, 0.56, depth));
  float scrollFade = 1.0 - smoothstep(0.02, 0.28, uScrollProgress);
  vec3 waterBase = vec3(0.0);
  vec3 submergedTint = vec3(0.86, 0.91, 0.98);
  vec3 waterColor = mix(waterBase, submergedText * submergedTint, waterClarity * scrollFade);

  vec3 lightDir = normalize(vec3(0.12, 0.72, 0.68));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(lightDir + viewDir);
  float spec = pow(max(dot(normal, halfVec), 0.0), 52.0);
  float crestMask = smoothstep(0.025, 0.25, slopeMag);
  float specDim = mix(1.0, 0.45, smoothstep(0.08, 0.72, uScrollProgress));
  waterColor += vec3(0.92, 0.95, 1.0) * spec * crestMask * uSpecular * mix(1.0, 0.55, depth) * specDim;

  float meniscus = exp(-abs(vUv.y - horizonY) * 230.0) * (0.24 + 0.08 * sin(vUv.x * 8.0 - uTime * 0.75) * motionScale);
  waterColor += vec3(0.90, 0.94, 1.0) * meniscus * specDim;

  if (uDaylight > 0.5) {
    // Treat the reflected glyph texture as coverage so the ink stays legible in daylight.
    vec3 surface = vec3(229.0, 238.0, 243.0) / 255.0;
    vec3 deepWater = vec3(197.0, 216.0, 227.0) / 255.0;
    vec3 sea = mix(surface, deepWater, smoothstep(0.0, 0.52, depth));
    // Light from one side gives each ripple a bright crest and a darker face.
    float facing = dot(normal.xy, vec2(-0.45, 0.89));
    float crest = smoothstep(0.025, 0.5, facing);
    float trough = smoothstep(0.025, 0.5, -facing);
    float wave = (swellX + swellY) * 0.018 * motionScale;
    // Use local curvature for the narrow ridges, independent of the broad swell.
    float height = sampleHeight(vUv);
    float curvature = (hL + hR + hD + hU) * 0.25 - height;
    float ridge = smoothstep(0.006, 0.065, abs(curvature));
    sea += wave;
    sea = mix(sea, vec3(0.34, 0.49, 0.59), trough * (0.22 + 0.18 * ridge));
    float highlight = crest * (0.42 + 0.45 * ridge) + 0.15 * spec * crestMask;
    sea = mix(sea, vec3(1.0), highlight);

    // Keep a fine shadow and a glint on the moving waterline.
    float edgeShadow = exp(-abs(depth - 0.006) * 210.0);
    sea -= vec3(0.09, 0.065, 0.045) * edgeShadow;
    sea = mix(sea, vec3(1.0), min(1.0, meniscus * 2.8));
    float ink = smoothstep(0.12, 0.7, submergedText.g) * scrollFade;
    vec3 submergedInk = mix(vec3(0.04, 0.15, 0.26), vec3(0.02, 0.22, 0.39), smoothstep(0.0, 0.45, depth));
    float fade = smoothstep(0.42, 0.82, depth);
    sea = mix(sea, vec3(248.0, 249.0, 251.0) / 255.0, fade);
    waterColor = mix(sea, submergedInk, ink);
  } else {
    waterColor *= 1.0 - smoothstep(0.66, 0.90, depth);
  }

  fragColor = vec4(waterColor * waterMask, waterMask);
}`;
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vert);
  gl.attachShader(prog, frag);
  gl.linkProgram(prog);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

interface SimTarget {
  fbo: WebGLFramebuffer;
  tex: WebGLTexture;
}

function createSimTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  usePackedRgba8: boolean
): SimTarget | null {
  const tex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!tex || !fbo) return null;

  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (usePackedRgba8) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);

  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    return null;
  }

  return { fbo, tex };
}

export const WaterReflectionCanvas: React.FC<WaterReflectionCanvasProps> = ({
  anchorRef,
  preset,
  scrollProgressRef,
  scrollVelocityRef,
  pulseSignal,
  letterStatesRef,
  isPlungingRef,
  ripplePushRef,
  splashSignal,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const presetRef = useRef<WaterPhysicsPreset>(preset);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const pulseQueueRef = useRef<{ x: number; y: number; strength: number }[]>([]);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    if (!ripplePushRef) return;
    ripplePushRef.current = (normX: number, strength: number) => {
      if (pulseQueueRef.current.length < 24) {
        pulseQueueRef.current.push({ x: normX, y: 0.895, strength });
      }
    };
    return () => {
      ripplePushRef.current = null;
    };
  }, [ripplePushRef]);

  useEffect(() => {
    if (pulseSignal > 0) {
      pulseQueueRef.current.push({ x: 0.5, y: 0.62, strength: 0.85 });
    }
  }, [pulseSignal]);

  useEffect(() => {
    if (splashSignal > 0) {
      pulseQueueRef.current.push(
        { x: 0.5, y: 0.89, strength: 0.95 },
        { x: 0.28, y: 0.89, strength: 0.72 },
        { x: 0.72, y: 0.89, strength: 0.72 }
      );
    }
  }, [splashSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const root = document.documentElement;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) return;

      let raf2d = 0;
      let fallbackRunning = false;
      let inView2d = true;

      const drawFallback = (t: number) => {
        if (!fallbackRunning) return;
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.floor(rect.width * dpr));
        const h = Math.max(1, Math.floor(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        ctx2d.clearRect(0, 0, w, h);

        const waterTop = h * 0.0909;
        ctx2d.save();
        ctx2d.beginPath();
        ctx2d.moveTo(0, h);
        for (let x = 0; x <= w; x += 12) {
          const yOff = Math.sin((x / w) * 6 + t * 0.0012) * 3 * dpr;
          ctx2d.lineTo(x, waterTop + yOff);
        }
        ctx2d.lineTo(w, h);
        ctx2d.closePath();
        ctx2d.clip();

        const daylight = root.style.colorScheme === 'light';
        if (daylight) {
          const sea = ctx2d.createLinearGradient(0, waterTop, 0, h);
          sea.addColorStop(0, '#e5eef3');
          sea.addColorStop(0.55, '#c5d8e3');
          sea.addColorStop(1, '#f8f9fb');
          ctx2d.fillStyle = sea;
        } else {
          ctx2d.fillStyle = '#000000';
        }
        ctx2d.fillRect(0, 0, w, h);

        const anchor = anchorRef.current;
        if (anchor) {
          const letterBoxes = anchor.querySelectorAll('.silica-letter-box');
          const style = window.getComputedStyle(anchor);
          const fontSize = parseFloat(style.fontSize) * dpr;
          ctx2d.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
          ctx2d.textAlign = 'center';
          ctx2d.textBaseline = 'alphabetic';
          ctx2d.fillStyle = daylight ? '#0a2946' : 'rgba(215, 225, 240, 0.58)';
          let visIdx = 0;
          letterBoxes.forEach((box) => {
            const ch = box.textContent?.trim();
            if (!ch) return;
            const st = letterStatesRef.current[visIdx] || { sinkPx: 0, scale: 1 };
            visIdx++;
            const br = box.getBoundingClientRect();
            const m = ctx2d.measureText(ch);
            const ascent = m.fontBoundingBoxAscent || fontSize * 0.88;
            const descent = m.fontBoundingBoxDescent || fontSize * 0.22;
            const halfLead = (br.height * dpr - (ascent + descent)) / 2;
            const bx = (br.left + br.width / 2 - rect.left) * dpr;
            const centerY = (br.top + br.height / 2 - rect.top) * dpr + st.sinkPx * dpr;
            const baselineOffset = -br.height * dpr * 0.5 + halfLead + ascent;

            ctx2d.save();
            ctx2d.translate(bx + Math.sin(t * 0.002 + visIdx * 0.6) * 2, centerY);
            ctx2d.scale(st.scale, st.scale);
            ctx2d.fillText(ch, 0, baselineOffset);
            ctx2d.restore();
          });
        }
        ctx2d.restore();
        raf2d = requestAnimationFrame(drawFallback);
      };

      const startFallback = () => {
        if (fallbackRunning || !inView2d || document.hidden) return;
        fallbackRunning = true;
        raf2d = requestAnimationFrame(drawFallback);
      };

      const stopFallback = () => {
        fallbackRunning = false;
        cancelAnimationFrame(raf2d);
        raf2d = 0;
      };

      const io2d = new IntersectionObserver(entries => {
        inView2d = entries.some(entry => entry.isIntersecting);
        if (inView2d && !document.hidden) startFallback();
        else stopFallback();
      });
      io2d.observe(canvas);

      const onVis2d = () => {
        if (document.hidden) stopFallback();
        else if (inView2d) startFallback();
      };
      document.addEventListener('visibilitychange', onVis2d);
      startFallback();

      return () => {
        io2d.disconnect();
        document.removeEventListener('visibilitychange', onVis2d);
        stopFallback();
      };
    }

    gl.getExtension('EXT_color_buffer_float');
    gl.getExtension('EXT_color_buffer_half_float');

    const simW = 320;
    const simH = 160;
    let usePackedRgba8 = false;

    let targetA = createSimTarget(gl, simW, simH, false);
    let targetB = createSimTarget(gl, simW, simH, false);
    if (!targetA || !targetB) {
      if (targetA) {
        gl.deleteFramebuffer(targetA.fbo);
        gl.deleteTexture(targetA.tex);
      }
      if (targetB) {
        gl.deleteFramebuffer(targetB.fbo);
        gl.deleteTexture(targetB.tex);
      }
      usePackedRgba8 = true;
      targetA = createSimTarget(gl, simW, simH, true);
      targetB = createSimTarget(gl, simW, simH, true);
    }

    if (!targetA || !targetB) return;

    const clearColor: [number, number, number, number] = usePackedRgba8
      ? [127 / 255, 128 / 255, 127 / 255, 128 / 255]
      : [0, 0, 0, 1];

    [targetA, targetB].forEach((t) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.viewport(0, 0, simW, simH);
      gl.clearColor(...clearColor);
      gl.clear(gl.COLOR_BUFFER_BIT);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const simProgram = createProgram(gl, VERTEX_SHADER, buildSimShader(usePackedRgba8));
    const renderProgram = createProgram(gl, VERTEX_SHADER, buildRenderShader(usePackedRgba8));
    if (!simProgram || !renderProgram) return;

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const simPosLoc = gl.getAttribLocation(simProgram, 'aPos');
    gl.enableVertexAttribArray(simPosLoc);
    gl.vertexAttribPointer(simPosLoc, 2, gl.FLOAT, false, 0, 0);

    const reflCanvas = document.createElement('canvas');
    const reflCtx = reflCanvas.getContext('2d');
    const reflTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, reflTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const letterCanvas = document.createElement('canvas');
    const letterCtx = letterCanvas.getContext('2d');
    const letterTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, letterTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);

    const simUniforms = {
      uState: gl.getUniformLocation(simProgram, 'uState'),
      uTexel: gl.getUniformLocation(simProgram, 'uTexel'),
      uDamping: gl.getUniformLocation(simProgram, 'uDamping'),
      uTension: gl.getUniformLocation(simProgram, 'uTension'),
      uAspect: gl.getUniformLocation(simProgram, 'uAspect'),
      uDropPos: gl.getUniformLocation(simProgram, 'uDropPos'),
      uDropPrev: gl.getUniformLocation(simProgram, 'uDropPrev'),
      uDropStrength: gl.getUniformLocation(simProgram, 'uDropStrength'),
      uDropRadius: gl.getUniformLocation(simProgram, 'uDropRadius'),
      uImpulseStrength: gl.getUniformLocation(simProgram, 'uImpulseStrength'),
      uImpulsePos: gl.getUniformLocation(simProgram, 'uImpulsePos'),
      uScrollImpulse: gl.getUniformLocation(simProgram, 'uScrollImpulse'),
      uTime: gl.getUniformLocation(simProgram, 'uTime'),
    };

    const renderUniforms = {
      uHeightTex: gl.getUniformLocation(renderProgram, 'uHeightTex'),
      uReflectionTex: gl.getUniformLocation(renderProgram, 'uReflectionTex'),
      uLetterTex: gl.getUniformLocation(renderProgram, 'uLetterTex'),
      uTexel: gl.getUniformLocation(renderProgram, 'uTexel'),
      uTime: gl.getUniformLocation(renderProgram, 'uTime'),
      uAmbientSwell: gl.getUniformLocation(renderProgram, 'uAmbientSwell'),
      uRefraction: gl.getUniformLocation(renderProgram, 'uRefraction'),
      uSpecular: gl.getUniformLocation(renderProgram, 'uSpecular'),
      uScrollProgress: gl.getUniformLocation(renderProgram, 'uScrollProgress'),
      uReducedMotion: gl.getUniformLocation(renderProgram, 'uReducedMotion'),
      uDaylight: gl.getUniformLocation(renderProgram, 'uDaylight'),
      uIsPlunging: gl.getUniformLocation(renderProgram, 'uIsPlunging'),
      uLetterCount: gl.getUniformLocation(renderProgram, 'uLetterCount'),
      uLetterStatic: gl.getUniformLocation(renderProgram, 'uLetterStatic'),
      uLetterMotion: gl.getUniformLocation(renderProgram, 'uLetterMotion'),
    };

    let canvasCssW = 1;
    let canvasCssH = 1;
    let aspect = 2;
    let letterCount = 0;
    const letterStaticData = new Float32Array(32);
    const letterMotionData = new Float32Array(32);
    for (let i = 0; i < 8; i++) {
      letterMotionData[i * 4 + 1] = 1.0;
    }

    const paintReflectionTexture = () => {
      if (!reflCtx || !reflTex || !letterCtx || !letterTex) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasCssW = Math.max(1, rect.width);
      canvasCssH = Math.max(1, rect.height);
      aspect = canvasCssW / canvasCssH;

      const targetW = Math.max(1, Math.floor(canvasCssW * dpr));
      const targetH = Math.max(1, Math.floor(canvasCssH * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      if (reflCanvas.width !== targetW || reflCanvas.height !== targetH) {
        reflCanvas.width = targetW;
        reflCanvas.height = targetH;
      }

      reflCtx.setTransform(1, 0, 0, 1, 0, 0);
      reflCtx.fillStyle = '#000000';
      reflCtx.fillRect(0, 0, targetW, targetH);

      const atlasPadPx = targetH * 0.28;

      const anchor = anchorRef.current;
      if (anchor) {
        const style = window.getComputedStyle(anchor);
        const fontSize = parseFloat(style.fontSize) * dpr;
        const letterBoxes = anchor.querySelectorAll('.silica-letter-box');

        const visibleBoxes: { ch: string; br: DOMRect }[] = [];
        let maxBoxCssW = parseFloat(style.fontSize) || 120;
        letterBoxes.forEach((box) => {
          const ch = box.textContent?.trim();
          if (!ch) return;
          const br = box.getBoundingClientRect();
          if (br.width > maxBoxCssW) maxBoxCssW = br.width;
          visibleBoxes.push({ ch, br });
        });

        letterCount = Math.min(8, visibleBoxes.length);
        const maxTex = (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) || 4096;
        const desiredCellW = Math.max(72, Math.floor(maxBoxCssW * 1.9 * dpr));
        const cellW = Math.min(Math.floor(maxTex / 8), desiredCellW);
        const actualCellCssW = cellW / dpr;

        if (letterCanvas.width !== cellW * 8 || letterCanvas.height !== targetH) {
          letterCanvas.width = cellW * 8;
          letterCanvas.height = targetH;
        }
        letterCtx.setTransform(1, 0, 0, 1, 0, 0);
        letterCtx.fillStyle = '#000000';
        letterCtx.fillRect(0, 0, letterCanvas.width, letterCanvas.height);

        reflCtx.save();
        reflCtx.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
        reflCtx.textAlign = 'center';
        reflCtx.textBaseline = 'alphabetic';
        reflCtx.shadowColor = 'rgba(235, 242, 255, 0.42)';
        reflCtx.shadowBlur = 16 * dpr;

        letterCtx.save();
        letterCtx.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
        letterCtx.textAlign = 'center';
        letterCtx.textBaseline = 'alphabetic';
        letterCtx.shadowColor = 'rgba(235, 242, 255, 0.42)';
        letterCtx.shadowBlur = 16 * dpr;

        if (visibleBoxes.length > 0) {
          visibleBoxes.forEach(({ ch, br }, visIdx) => {
            const metrics = reflCtx.measureText(ch);
            const ascent = metrics.fontBoundingBoxAscent || fontSize * 0.88;
            const descent = metrics.fontBoundingBoxDescent || fontSize * 0.22;
            const halfLeading = (br.height * dpr - (ascent + descent)) / 2;

            const bx = (br.left + br.width / 2 - rect.left) * dpr;
            const by = (br.top - rect.top) * dpr + halfLeading + ascent + atlasPadPx;

            const glyphGrad = reflCtx.createLinearGradient(0, by - ascent * 0.65, 0, by + descent * 0.2);
            glyphGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
            glyphGrad.addColorStop(0.55, 'rgba(228, 234, 244, 0.86)');
            glyphGrad.addColorStop(1, 'rgba(180, 190, 208, 0.68)');

            reflCtx.fillStyle = glyphGrad;
            reflCtx.fillText(ch, bx, by);

            if (visIdx < 8) {
              const cellCenterX = (visIdx + 0.5) * cellW;
              letterCtx.fillStyle = glyphGrad;
              letterCtx.fillText(ch, cellCenterX, by);

              const centerU = (br.left + br.width / 2 - rect.left) / canvasCssW;
              const cellHalfSpanU = (actualCellCssW * 0.5) / canvasCssW;
              const centerV = 1.0 - (br.top + br.height / 2 - rect.top) / canvasCssH - 0.28;
              const cellScaleX = canvasCssW / (8.0 * actualCellCssW);

              const base = visIdx * 4;
              letterStaticData[base] = centerU;
              letterStaticData[base + 1] = cellHalfSpanU;
              letterStaticData[base + 2] = centerV;
              letterStaticData[base + 3] = cellScaleX;
            }
          });
        } else {
          const anchorRect = anchor.getBoundingClientRect();
          const centerX = (anchorRect.left + anchorRect.width / 2 - rect.left) * dpr;
          const metrics = reflCtx.measureText('SILICA UI');
          const ascent = metrics.fontBoundingBoxAscent || fontSize * 0.88;
          const descent = metrics.fontBoundingBoxDescent || fontSize * 0.22;
          const halfLeading = (anchorRect.height * dpr - (ascent + descent)) / 2;
          const by = (anchorRect.top - rect.top) * dpr + halfLeading + ascent + atlasPadPx;
          reflCtx.fillStyle = 'rgba(240, 244, 250, 0.88)';
          reflCtx.fillText('SILICA UI', centerX, by);
        }
        reflCtx.restore();
        letterCtx.restore();
      }

      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.bindTexture(gl.TEXTURE_2D, reflTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, reflCanvas);
      gl.bindTexture(gl.TEXTURE_2D, letterTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letterCanvas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.bindTexture(gl.TEXTURE_2D, null);
    };

    paintReflectionTexture();

    const resizeObserver = new ResizeObserver(() => {
      paintReflectionTexture();
    });
    resizeObserver.observe(canvas);
    if (anchorRef.current) {
      resizeObserver.observe(anchorRef.current);
    }

    let fontReadyCancelled = false;
    document.fonts?.ready.then(() => {
      if (!fontReadyCancelled) paintReflectionTexture();
    });

    const pointer = {
      x: 0.5,
      y: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      strength: 0,
    };

    const toWaterUv = (clientX: number, clientY: number): { x: number; y: number; inside: boolean } => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { x: 0.5, y: 0.5, inside: false };
      const x = (clientX - rect.left) / rect.width;
      const y = 1.0 - (clientY - rect.top) / rect.height;
      const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      return { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)), inside };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotionRef.current) return;
      const uv = toWaterUv(e.clientX, e.clientY);
      if (!uv.inside) return;

      const dx = uv.x - pointer.x;
      const dy = uv.y - pointer.y;
      const speed = Math.hypot(dx, dy);

      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = uv.x;
      pointer.y = uv.y;

      const cfg = PRESET_CONFIGS[presetRef.current];
      pointer.strength = Math.min(cfg.pointerStrength, speed * 9.5 + 0.045);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (reducedMotionRef.current) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl && targetEl.closest('button, a, input, [role="button"], [data-interactive-ui="true"]')) {
        return;
      }
      const uv = toWaterUv(e.clientX, e.clientY);
      if (!uv.inside) return;
      pulseQueueRef.current.push({ x: uv.x, y: uv.y, strength: 0.88 });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    pulseQueueRef.current.push({ x: 0.5, y: 0.72, strength: 0.42 });

    let readTarget = targetA;
    let writeTarget = targetB;
    let rafId = 0;
    let running = false;
    let inView = true;
    const startTime = performance.now();

    const frame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const cfg = PRESET_CONFIGS[presetRef.current];
      const isReduced = reducedMotionRef.current;

      gl.useProgram(simProgram);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, writeTarget.fbo);
      gl.viewport(0, 0, simW, simH);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, readTarget.tex);
      gl.uniform1i(simUniforms.uState, 0);
      gl.uniform2f(simUniforms.uTexel, 1 / simW, 1 / simH);
      gl.uniform1f(simUniforms.uDamping, isReduced ? 0.92 : cfg.damping);
      gl.uniform1f(simUniforms.uTension, cfg.tension);
      gl.uniform1f(simUniforms.uAspect, aspect);
      gl.uniform1f(simUniforms.uTime, elapsed);

      gl.uniform2f(simUniforms.uDropPos, pointer.x, pointer.y);
      gl.uniform2f(simUniforms.uDropPrev, pointer.prevX, pointer.prevY);
      gl.uniform1f(simUniforms.uDropStrength, isReduced ? 0 : pointer.strength);
      gl.uniform1f(simUniforms.uDropRadius, 0.026);
      pointer.strength *= 0.55;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;

      const nextImpulse = pulseQueueRef.current.shift();
      if (nextImpulse && !isReduced) {
        gl.uniform1f(simUniforms.uImpulseStrength, nextImpulse.strength);
        gl.uniform2f(simUniforms.uImpulsePos, nextImpulse.x, nextImpulse.y);
      } else {
        gl.uniform1f(simUniforms.uImpulseStrength, 0.0);
        gl.uniform2f(simUniforms.uImpulsePos, 0.5, 0.5);
      }

      const scrollVel = isReduced ? 0 : Math.max(-0.08, Math.min(0.08, scrollVelocityRef.current * 0.0022));
      gl.uniform1f(simUniforms.uScrollImpulse, scrollVel);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const tmp = readTarget;
      readTarget = writeTarget;
      writeTarget = tmp;

      gl.useProgram(renderProgram);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, readTarget.tex);
      gl.uniform1i(renderUniforms.uHeightTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, reflTex);
      gl.uniform1i(renderUniforms.uReflectionTex, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, letterTex);
      gl.uniform1i(renderUniforms.uLetterTex, 2);

      gl.uniform2f(renderUniforms.uTexel, 1 / simW, 1 / simH);
      gl.uniform1f(renderUniforms.uTime, elapsed);
      gl.uniform1f(renderUniforms.uAmbientSwell, cfg.ambientSwell);
      const daylight = root.style.colorScheme === 'light';
      const refractionScale = daylight ? Math.min(1, canvasCssW / 960) : 1;
      gl.uniform1f(renderUniforms.uRefraction, cfg.refraction * refractionScale);
      gl.uniform1f(renderUniforms.uSpecular, cfg.specular);
      gl.uniform1f(renderUniforms.uScrollProgress, scrollProgressRef.current);
      gl.uniform1f(renderUniforms.uReducedMotion, isReduced ? 1.0 : 0.0);
      gl.uniform1f(renderUniforms.uDaylight, daylight ? 1 : 0);

      const plungingActive = isPlungingRef.current;
      gl.uniform1f(renderUniforms.uIsPlunging, plungingActive ? 1.0 : 0.0);
      if (plungingActive) {
        gl.uniform1i(renderUniforms.uLetterCount, letterCount);
        const invH = 1.0 / Math.max(1, canvasCssH);
        const states = letterStatesRef.current;
        for (let i = 0; i < 8; i++) {
          const s = states[i];
          const base = i * 4;
          letterMotionData[base] = s ? s.sinkPx * invH : 0.0;
          letterMotionData[base + 1] = s ? s.scale : 1.0;
        }
        gl.uniform4fv(renderUniforms.uLetterStatic, letterStaticData);
        gl.uniform4fv(renderUniforms.uLetterMotion, letterMotionData);
      }

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (running) rafId = requestAnimationFrame(frame);
    };

    // Paint the new palette before a view transition captures its incoming frame.
    const themeObserver = new MutationObserver(() => {
      if (!running) return;
      cancelAnimationFrame(rafId);
      frame(performance.now());
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    const startLoop = () => {
      if (running || !inView || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(frame);
    };

    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const visibilityObserver = new IntersectionObserver(entries => {
      inView = entries.some(entry => entry.isIntersecting);
      if (inView && !document.hidden) startLoop();
      else stopLoop();
    });
    visibilityObserver.observe(canvas);

    const handleVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (inView) startLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    startLoop();

    return () => {
      fontReadyCancelled = true;
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopLoop();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);

      gl.deleteFramebuffer(targetA.fbo);
      gl.deleteTexture(targetA.tex);
      gl.deleteFramebuffer(targetB.fbo);
      gl.deleteTexture(targetB.tex);
      gl.deleteTexture(reflTex);
      gl.deleteTexture(letterTex);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(simProgram);
      gl.deleteProgram(renderProgram);
    };
  }, [anchorRef, scrollProgressRef, scrollVelocityRef, letterStatesRef, isPlungingRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="water-reflection-canvas"
    />
  );
};
