import { useId } from 'react';

interface BlendingBottleProps {
  colors: string[];
  mode: 'idle' | 'blending' | 'complete';
  fillRatio?: number; // 0..1 used in idle preview
  size?: 'md' | 'lg';
}

export function BlendingBottle({
  colors,
  mode,
  fillRatio = 0.25,
  size = 'md',
}: BlendingBottleProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `bottle-clip-${uid}`;
  const gradId = `bottle-grad-${uid}`;
  const swirlGradA = `swirl-a-${uid}`;
  const swirlGradB = `swirl-b-${uid}`;
  const glassSheen = `glass-sheen-${uid}`;

  const c1 = colors[0] ?? '#C9AB7A';
  const c2 = colors[1] ?? colors[0] ?? '#8D5F3D';
  const c3 = colors[2] ?? colors[1] ?? '#E6CFA2';
  const c4 = colors[3] ?? colors[0] ?? '#C67D32';

  const clampedIdle = Math.max(0.08, Math.min(0.76, fillRatio));
  const idleTranslateY = `${Math.round((1 - clampedIdle) * 100)}%`;

  const widthClass = size === 'lg' ? 'w-44 sm:w-52' : 'w-36 sm:w-40';

  return (
    <div className={`relative mx-auto select-none ${widthClass}`} aria-hidden="true">
      {/* Soft ambient aura tinted to chosen scent blend */}
      <div
        className={`pointer-events-none absolute inset-x-4 top-12 bottom-6 -z-10 rounded-full blur-2xl transition-opacity duration-500 ${
          mode === 'blending' ? 'opacity-55' : mode === 'complete' ? 'opacity-40' : 'opacity-25'
        }`}
        style={{
          background: `radial-gradient(circle at 50% 60%, ${c1}, ${c2} 55%, transparent 80%)`,
        }}
      />

      <svg
        viewBox="0 0 180 250"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
      >
        <defs>
          {/* Interior glass cavity clip path */}
          <clipPath id={clipId}>
            <rect x="34" y="88" width="112" height="132" rx="14" />
          </clipPath>

          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} stopOpacity="0.92" />
            <stop offset="50%" stopColor={c2} stopOpacity="0.88" />
            <stop offset="100%" stopColor={c3} stopOpacity="0.94" />
          </linearGradient>

          <radialGradient id={swirlGradA} cx="42%" cy="45%" r="60%">
            <stop offset="0%" stopColor={c3} stopOpacity="0.9" />
            <stop offset="55%" stopColor={c1} stopOpacity="0.72" />
            <stop offset="100%" stopColor={c1} stopOpacity="0" />
          </radialGradient>

          <radialGradient id={swirlGradB} cx="60%" cy="55%" r="58%">
            <stop offset="0%" stopColor={c4} stopOpacity="0.85" />
            <stop offset="58%" stopColor={c2} stopOpacity="0.65" />
            <stop offset="100%" stopColor={c2} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={glassSheen} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FAF7F2" stopOpacity="0.22" />
            <stop offset="20%" stopColor="#FAF7F2" stopOpacity="0.04" />
            <stop offset="78%" stopColor="#FAF7F2" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#FAF7F2" stopOpacity="0.16" />
          </linearGradient>
        </defs>

        {/* Minimalist cap */}
        <rect
          x="65"
          y="16"
          width="50"
          height="36"
          rx="4"
          fill="#1B1612"
          stroke="#C9AB7A"
          strokeOpacity="0.65"
          strokeWidth="1.25"
        />
        <line x1="75" y1="24" x2="75" y2="44" stroke="#C9AB7A" strokeOpacity="0.22" strokeWidth="1" />
        <line x1="105" y1="24" x2="105" y2="44" stroke="#C9AB7A" strokeOpacity="0.16" strokeWidth="1" />

        {/* Metallic collar / atomizer neck */}
        <rect
          x="74"
          y="52"
          width="32"
          height="14"
          rx="1.5"
          fill="#C9AB7A"
          fillOpacity="0.22"
          stroke="#C9AB7A"
          strokeOpacity="0.6"
          strokeWidth="1.1"
        />

        {/* Glass bottle shoulder */}
        <path
          d="M72 66 H108 L112 76 Q142 78 152 94 V216 Q152 232 136 232 H44 Q28 232 28 216 V94 Q38 78 68 76 Z"
          fill="#14100D"
          fillOpacity="0.72"
          stroke="#C9AB7A"
          strokeOpacity="0.48"
          strokeWidth="1.35"
        />

        {/* Subtle inner dip tube */}
        <line
          x1="90"
          y1="66"
          x2="90"
          y2="218"
          stroke="#FAF7F2"
          strokeOpacity="0.18"
          strokeWidth="1.2"
        />

        {/* Liquid cavity clipped cleanly inside bottle walls */}
        <g clipPath={`url(#${clipId})`}>
          <g
            className={mode === 'blending' ? 'bottle-fill-rise' : 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]'}
            style={
              mode === 'idle'
                ? { transform: `translateY(${idleTranslateY})` }
                : mode === 'complete'
                  ? { transform: 'translateY(14%)' }
                  : undefined
            }
          >
            {/* Base blended liquid body */}
            <rect x="24" y="88" width="132" height="140" fill={`url(#${gradId})`} />

            {/* Swirling color ribbon A */}
            <g className={mode === 'blending' ? 'liquid-swirl-a' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
              <ellipse cx="72" cy="146" rx="54" ry="42" fill={`url(#${swirlGradA})`} />
            </g>

            {/* Swirling color ribbon B */}
            <g className={mode === 'blending' ? 'liquid-swirl-b' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
              <ellipse cx="108" cy="164" rx="52" ry="38" fill={`url(#${swirlGradB})`} />
            </g>

            {/* Extra color ribbon C when 3+ notes picked */}
            {colors.length >= 3 && (
              <g className={mode === 'blending' ? 'liquid-swirl-a' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: 0.72 }}>
                <ellipse cx="88" cy="190" rx="50" ry="26" fill={c3} fillOpacity="0.45" />
              </g>
            )}

            {/* Liquid meniscus highlight wave */}
            <path
              d="M20 92 Q55 84 90 92 T160 92 L160 100 L20 100 Z"
              fill="#FAF7F2"
              fillOpacity="0.28"
              className={mode === 'blending' ? 'liquid-wave' : undefined}
            />

            {/* Rising mist bubbles during blend */}
            {mode === 'blending' && (
              <>
                <circle cx="58" cy="204" r="3" fill="#FAF7F2" className="mist-bubble" style={{ animationDelay: '0ms' }} />
                <circle cx="86" cy="212" r="2.2" fill="#FAF7F2" className="mist-bubble" style={{ animationDelay: '350ms' }} />
                <circle cx="114" cy="200" r="3.4" fill="#FAF7F2" className="mist-bubble" style={{ animationDelay: '700ms' }} />
                <circle cx="72" cy="196" r="2" fill="#FAF7F2" className="mist-bubble" style={{ animationDelay: '1050ms' }} />
                <circle cx="102" cy="214" r="2.8" fill="#FAF7F2" className="mist-bubble" style={{ animationDelay: '1400ms' }} />
                <circle cx="126" cy="208" r="2.1" fill="#FAF7F2" className="mist-bubble" style={{ animationDelay: '1750ms' }} />
              </>
            )}
          </g>
        </g>

        {/* Glass specular overlay & heavy base */}
        <path
          d="M72 66 H108 L112 76 Q142 78 152 94 V216 Q152 232 136 232 H44 Q28 232 28 216 V94 Q38 78 68 76 Z"
          fill={`url(#${glassSheen})`}
          pointerEvents="none"
        />
        <rect
          x="36"
          y="218"
          width="108"
          height="6"
          rx="3"
          fill="#FAF7F2"
          fillOpacity="0.14"
        />
        <rect
          x="42"
          y="96"
          width="4"
          height="112"
          rx="2"
          fill="#FAF7F2"
          fillOpacity="0.16"
        />

        {/* Minimalist apothecary front label */}
        <rect
          x="52"
          y="128"
          width="76"
          height="52"
          rx="1"
          fill="#0E0C0A"
          fillOpacity="0.72"
          stroke="#C9AB7A"
          strokeOpacity="0.4"
          strokeWidth="0.8"
        />
        <text
          x="90"
          y="149"
          textAnchor="middle"
          fill="#F5EFE6"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="9.5"
          letterSpacing="2.2"
        >
          SCENT VAULT
        </text>
        <line x1="68" y1="156" x2="112" y2="156" stroke="#C9AB7A" strokeOpacity="0.45" strokeWidth="0.6" />
        <text
          x="90"
          y="169"
          textAnchor="middle"
          fill="#C9AB7A"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="6.5"
          letterSpacing="1.6"
        >
          {mode === 'blending' ? 'BLENDING' : mode === 'complete' ? 'MATCHED' : 'BESPOKE'}
        </text>
      </svg>
    </div>
  );
}
