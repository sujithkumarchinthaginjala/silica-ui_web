import { useId } from 'react';

interface SilicaLogoMarkProps {
  className?: string;
  tile?: boolean;
}

/**
 * Folded ribbon "S" emblem inside a matte squircle tile.
 * Colors follow CSS custom properties (--logo-*) scoped to [data-theme="light" | "dark"]
 * so the emblem adapts automatically between Chalk and Graphite modes.
 */
export function SilicaLogoMark({
  className = 'silica-logo-svg',
  tile = true,
}: SilicaLogoMarkProps) {
  const uid = useId().replace(/:/g, '');

  const tileBgId = `${uid}-tile-bg`;
  const rimGradId = `${uid}-rim`;
  const topWingId = `${uid}-top-wing`;
  const bottomWingId = `${uid}-bot-wing`;
  const bridgeId = `${uid}-bridge`;
  const bridgeSheenId = `${uid}-sheen`;
  const foldShadowTopId = `${uid}-fshad-t`;
  const foldShadowBotId = `${uid}-fshad-b`;
  const dropShadowId = `${uid}-drop`;

  return (
    <svg
      viewBox="0 0 128 128"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={tileBgId} cx="32%" cy="24%" r="88%">
          <stop offset="0%" stopColor="var(--logo-tile-hi)" />
          <stop offset="52%" stopColor="var(--logo-tile-mid)" />
          <stop offset="100%" stopColor="var(--logo-tile-lo)" />
        </radialGradient>

        <linearGradient id={rimGradId} x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stopColor="var(--logo-rim-a)" />
          <stop offset="28%" stopColor="var(--logo-rim-mid)" />
          <stop offset="68%" stopColor="var(--logo-rim-mid)" />
          <stop offset="100%" stopColor="var(--logo-rim-b)" />
        </linearGradient>

        <linearGradient id={topWingId} x1="25%" y1="15%" x2="88%" y2="80%">
          <stop offset="0%" stopColor="var(--logo-wing-hi)" />
          <stop offset="55%" stopColor="var(--logo-wing-mid)" />
          <stop offset="100%" stopColor="var(--logo-wing-lo)" />
        </linearGradient>

        <linearGradient id={bottomWingId} x1="75%" y1="85%" x2="12%" y2="20%">
          <stop offset="0%" stopColor="var(--logo-wing-hi)" />
          <stop offset="55%" stopColor="var(--logo-wing-mid)" />
          <stop offset="100%" stopColor="var(--logo-wing-lo)" />
        </linearGradient>

        <linearGradient id={bridgeId} x1="12%" y1="18%" x2="88%" y2="84%">
          <stop offset="0%" stopColor="var(--logo-bridge-hi)" />
          <stop offset="32%" stopColor="var(--logo-bridge-accent)" />
          <stop offset="68%" stopColor="var(--logo-bridge-mid)" />
          <stop offset="100%" stopColor="var(--logo-bridge-end)" />
        </linearGradient>

        <linearGradient id={bridgeSheenId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--logo-edge-glow-a)" />
          <stop offset="48%" stopColor="var(--logo-edge-glow-mid)" />
          <stop offset="100%" stopColor="var(--logo-edge-glow-b)" />
        </linearGradient>

        <linearGradient id={foldShadowTopId} x1="40%" y1="70%" x2="65%" y2="20%">
          <stop offset="0%" stopColor="var(--logo-crease-shadow)" stopOpacity="0.62" />
          <stop offset="100%" stopColor="var(--logo-crease-shadow)" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={foldShadowBotId} x1="60%" y1="30%" x2="35%" y2="80%">
          <stop offset="0%" stopColor="var(--logo-crease-shadow)" stopOpacity="0.62" />
          <stop offset="100%" stopColor="var(--logo-crease-shadow)" stopOpacity="0" />
        </linearGradient>

        <filter id={dropShadowId} x="-18%" y="-18%" width="136%" height="140%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="4.5"
            floodColor="var(--logo-ribbon-shadow)"
            floodOpacity="0.34"
          />
        </filter>
      </defs>

      {tile && (
        <>
          {/* Outer squircle body matching the matte obsidian / porcelain surface */}
          <rect
            x="2"
            y="2"
            width="124"
            height="124"
            rx="30"
            ry="30"
            fill={`url(#${tileBgId})`}
            stroke={`url(#${rimGradId})`}
            strokeWidth="2.4"
          />

          {/* Inner subtle ambient corner sheen */}
          <rect
            x="5"
            y="5"
            width="118"
            height="118"
            rx="27"
            ry="27"
            stroke="var(--logo-inner-contour)"
            strokeWidth="1"
          />
        </>
      )}

      {/* Folded 3-plane metallic / ceramic S ribbon */}
      <g filter={`url(#${dropShadowId})`}>
        {/* Upper-right folded wing (behind center bridge on the left) */}
        <path
          d="M 41 42 L 80 23.5 C 85 21.2 90 24.4 90 30 L 90 45.5 C 90 49.5 87.6 52.8 83.8 54.6 L 54 68.5 L 39 58.5 Z"
          fill={`url(#${topWingId})`}
        />
        {/* Soft crease shading under the overlapping bridge */}
        <path
          d="M 40 44 L 70 59.5 L 54 68.5 L 39 58.5 Z"
          fill={`url(#${foldShadowTopId})`}
        />

        {/* Lower-left folded wing (180-deg symmetric behind center bridge on the right) */}
        <path
          d="M 87 86 L 48 104.5 C 43 106.8 38 103.6 38 98 L 38 82.5 C 38 78.5 40.4 75.2 44.2 73.4 L 74 59.5 L 89 69.5 Z"
          fill={`url(#${bottomWingId})`}
        />
        {/* Soft crease shading under the overlapping bridge */}
        <path
          d="M 88 84 L 58 68.5 L 74 59.5 L 89 69.5 Z"
          fill={`url(#${foldShadowBotId})`}
        />

        {/* Center diagonal foreground bridge wrapping top-left to bottom-right */}
        <path
          d="M 41 42 C 34.5 45.2 34.2 57 40.2 61.5 L 87 86 C 93.5 82.8 93.8 71 87.8 66.5 Z"
          fill={`url(#${bridgeId})`}
        />

        {/* Specular iridescent edge along the fold crest */}
        <path
          d="M 41 42 C 34.5 45.2 34.2 57 40.2 61.5 L 87 86 C 93.5 82.8 93.8 71 87.8 66.5 Z"
          stroke={`url(#${bridgeSheenId})`}
          strokeWidth="1.25"
        />
      </g>
    </svg>
  );
}
