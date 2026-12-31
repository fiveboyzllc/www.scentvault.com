import { useEffect, useRef } from 'react';
import { getAtomizerProfile } from '../data/atomizers';
import type { LayerEntry, LayerResult } from '../data/layeringLab';
import { getBottleLayerColor } from '../data/layeringLab';
import { CutoutBottle } from './CutoutBottle';

interface StreamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  grow: number;
  age: number;
  maxAge: number;
  alpha: number;
  rgb: string;
  kind: 'vapor' | 'droplet' | 'bloom';
}

function hexToRgbStr(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '225, 200, 158';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return '225, 200, 158';
  return `${Math.min(255, Math.round(r * 0.65 + 235 * 0.35))}, ${Math.min(
    255,
    Math.round(g * 0.65 + 224 * 0.35),
  )}, ${Math.min(255, Math.round(b * 0.65 + 206 * 0.35))}`;
}

export type LayerStagePhase = 'idle' | 'spraying' | 'swirling' | 'done';

interface LayeringAnimationStageProps {
  layers: LayerEntry[];
  result: LayerResult | null;
  phase: LayerStagePhase;
  activeLayerIndex: number; // -1 when idle/swirling
  activeSprayBurstKey: number; // increments every time a single spray fires
  filledPctByUid: Record<string, number>; // 0..1 progress per bottle
  statusText: string;
}

export function LayeringAnimationStage({
  layers,
  result,
  phase,
  activeLayerIndex,
  activeSprayBurstKey,
  filledPctByUid,
  statusText,
}: LayeringAnimationStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<StreamParticle[]>([]);
  const activeLayer = activeLayerIndex >= 0 ? layers[activeLayerIndex] ?? null : null;

  // Fire a realistic mist stream from the active bottle across to the central crystal mixing flacon
  useEffect(() => {
    if (phase !== 'spraying' || !activeLayer || activeSprayBurstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width || 600;
    const h = rect.height || 380;

    const originX = w * 0.25;
    const originY = h * 0.34;
    const targetX = w * 0.66;
    const targetY = h * 0.44;
    const angleBase = Math.atan2(targetY - originY, targetX - originX);

    const profile = getAtomizerProfile(activeLayer.item);
    const rgb = hexToRgbStr(getBottleLayerColor(activeLayer.item));
    const isSquirt =
      profile.archetype === 'focused-squirt' || profile.archetype === 'splatty-jet';
    const spread = isSquirt ? 0.16 : profile.archetype === 'cannon-blast' ? 0.62 : 0.42;

    const vaporCount = isSquirt ? 10 : 30;
    const dropCount = isSquirt ? 34 : 42;

    for (let i = 0; i < vaporCount; i += 1) {
      const ang = angleBase + (Math.random() - 0.5) * spread;
      const dist = Math.hypot(targetX - originX, targetY - originY);
      const speed = (dist / 0.55) * (0.72 + Math.random() * 0.45);
      particlesRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        r: isSquirt ? 6 + Math.random() * 6 : 12 + Math.random() * 18,
        grow: isSquirt ? 10 : 38,
        age: -Math.random() * 0.04,
        maxAge: isSquirt ? 0.55 : 0.95 + Math.random() * 0.35,
        alpha: isSquirt ? 0.16 : 0.24,
        rgb,
        kind: 'vapor',
      });
    }

    for (let i = 0; i < dropCount; i += 1) {
      const ang = angleBase + (Math.random() - 0.5) * spread;
      const dist = Math.hypot(targetX - originX, targetY - originY);
      const speed = (dist / 0.46) * (0.78 + Math.random() * 0.48);
      particlesRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        r: isSquirt ? 1.8 + Math.random() * 2.2 : 0.9 + Math.random() * 1.4,
        grow: 0,
        age: -Math.random() * 0.04,
        maxAge: isSquirt ? 0.62 : 0.85,
        alpha: isSquirt ? 0.78 : 0.52,
        rgb,
        kind: 'droplet',
      });
    }
  }, [phase, activeLayer, activeSprayBurstKey]);

  // Golden maceration aura bloom when swirling completes
  useEffect(() => {
    if (phase !== 'swirling') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (rect.width || 600) * 0.66;
    const cy = (rect.height || 380) * 0.54;
    const colors =
      result?.layerColors.map((l) => hexToRgbStr(l.color)) ?? ['201, 171, 122'];

    for (let i = 0; i < 48; i += 1) {
      const ang = (i / 48) * Math.PI * 2 + Math.random() * 0.2;
      const speed = 55 + Math.random() * 120;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        r: 14 + Math.random() * 24,
        grow: 42,
        age: -Math.random() * 0.2,
        maxAge: 1.3 + Math.random() * 0.5,
        alpha: 0.14,
        rgb: colors[i % colors.length],
        kind: 'bloom',
      });
    }
  }, [phase, result]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let last = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      const next: StreamParticle[] = [];
      const drag = Math.exp(-1.55 * dt);

      for (const pt of particlesRef.current) {
        pt.age += dt;
        if (pt.age >= pt.maxAge) continue;
        next.push(pt);
        if (pt.age < 0) continue;

        const life = pt.age / pt.maxAge;
        if (!prefersReduced) {
          pt.vx *= drag;
          pt.vy *= drag;
          if (pt.kind === 'droplet') pt.vy += 120 * dt;
          if (pt.kind === 'bloom') pt.vy -= 12 * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.r += pt.grow * dt;
        }

        const alpha =
          pt.alpha * Math.min(1, life / 0.14) * Math.pow(1 - life, 1.45);
        if (alpha <= 0.004) continue;

        if (pt.kind === 'droplet') {
          ctx.fillStyle = `rgba(${pt.rgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r);
          g.addColorStop(0, `rgba(${pt.rgb}, ${alpha})`);
          g.addColorStop(0.5, `rgba(${pt.rgb}, ${alpha * 0.42})`);
          g.addColorStop(1, `rgba(${pt.rgb}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      particlesRef.current = next;
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const totalMl = layers.reduce(
    (sum, l) => sum + l.sprays * getAtomizerProfile(l.item).mlPerSpray,
    0,
  );

  // Compute stacked liquid band heights inside the central crystal flacon
  const stackedBands = layers.map((entry) => {
    const ml = entry.sprays * getAtomizerProfile(entry.item).mlPerSpray;
    const sharePct = totalMl > 0 ? (ml / totalMl) * 100 : 100 / Math.max(1, layers.length);
    const fillProgress =
      phase === 'done' || phase === 'swirling'
        ? 1
        : phase === 'idle'
          ? 0.25
          : filledPctByUid[entry.uid] ?? 0;
    return {
      uid: entry.uid,
      name: entry.item.name,
      color: getBottleLayerColor(entry.item),
      heightPct: sharePct * fillProgress,
      sharePct,
    };
  });

  const isSwirlingOrDone = phase === 'swirling' || phase === 'done';
  const blendedGradient =
    layers.length > 0
      ? `linear-gradient(135deg, ${layers
          .map((l) => getBottleLayerColor(l.item))
          .join(', ')})`
      : 'linear-gradient(135deg, #C9AB7A, #5B442A)';

  return (
    <div
      className="relative overflow-hidden border border-[#2C241D] bg-[#080706]"
      style={{
        minHeight: '360px',
        backgroundImage:
          'radial-gradient(ellipse 65% 65% at 66% 52%, rgba(201,171,122,0.10), transparent 70%), linear-gradient(180deg, #0D0B09 0%, #070605 76%, #130F0C 100%)',
      }}
    >
      {/* Subtle reflective studio floor line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-14 border-t border-white/[0.04] bg-gradient-to-t from-black/80 to-transparent"
      />

      {/* Status caption top bar */}
      <div className="relative z-20 flex items-center justify-between gap-3 border-b border-white/[0.05] px-5 py-3">
        <p className="truncate text-xs font-medium tracking-[0.06em] text-[#D8BC8E]">
          {statusText}
        </p>
        <span className="shrink-0 text-[11px] text-[#8E8275] tabular-nums">
          {layers.length} {layers.length === 1 ? 'bottle' : 'bottles'} ·{' '}
          {layers.reduce((s, l) => s + l.sprays, 0)} sprays
        </span>
      </div>

      {/* Main Choreography Grid: Active spraying bottle (left) → Crystal Mixing Flacon (right) */}
      <div className="relative z-10 grid min-h-[310px] grid-cols-2 items-center px-4 py-8 sm:px-10">
        {/* Left: Active Bottle spraying toward the flacon */}
        <div className="flex flex-col items-center justify-center">
          {phase === 'spraying' && activeLayer ? (
            <div className="match-fade-in flex flex-col items-center">
              <div
                key={`${activeLayer.uid}-${activeSprayBurstKey}`}
                className="bottle-press-pulse relative flex h-[196px] w-[142px] items-center justify-center sm:h-[228px] sm:w-[164px]"
                style={{
                  transform: 'rotate(8deg)',
                }}
              >
                <CutoutBottle
                  src={activeLayer.item.imageUrl}
                  alt={activeLayer.item.fullName}
                  className="h-full w-full object-contain drop-shadow-[0_22px_36px_rgba(0,0,0,0.85)]"
                />
              </div>
              <p className="mt-4 text-center text-xs font-medium text-[#F5EFE6]">
                {activeLayer.item.name}
              </p>
              <p className="mt-0.5 text-[11px] text-[#C9AB7A] tabular-nums">
                Layer {activeLayerIndex + 1} of {layers.length} · {activeLayer.sprays}× spray
              </p>
            </div>
          ) : layers.length > 0 ? (
            <div className="flex flex-col items-center gap-3">
              {/* Compact overlapping deck of cut-out bottles included in the blend */}
              <div className="flex items-end -space-x-6 sm:-space-x-8">
                {layers.slice(0, 5).map((entry, idx) => (
                  <div
                    key={entry.uid}
                    className="relative h-[126px] w-[88px] transition-transform sm:h-[150px] sm:w-[104px]"
                    style={{
                      zIndex: idx + 1,
                      transform: `translateY(${(idx % 2) * -8}px) rotate(${
                        (idx - (Math.min(layers.length, 5) - 1) / 2) * 3.5
                      }deg)`,
                    }}
                  >
                    <CutoutBottle
                      src={entry.item.imageUrl}
                      alt={entry.item.fullName}
                      className="h-full w-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]"
                    />
                  </div>
                ))}
              </div>
              {layers.length > 5 && (
                <p className="text-[11px] text-[#C9AB7A]">
                  + {layers.length - 5} more in this blend
                </p>
              )}
              <p className="text-center text-xs text-[#A69A8C]">
                {phase === 'done'
                  ? 'Layering complete'
                  : phase === 'swirling'
                    ? 'Fusing accords together…'
                    : 'Ready to spray & layer in order'}
              </p>
            </div>
          ) : (
            <div className="max-w-[180px] text-center text-xs leading-relaxed text-[#7D7266]">
              Pick at least 2 colognes to see them spray and mix here.
            </div>
          )}
        </div>

        {/* Right: Central Crystal Mixing Flacon filling with layered tinted juice */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative flex flex-col items-center">
            {/* Cap */}
            <div className="h-5 w-10 border border-[#C9AB7A]/45 bg-gradient-to-r from-[#1A1510] via-[#3A2E22] to-[#1A1510]" />
            {/* Collar */}
            <div className="h-2.5 w-14 border-x border-[#C9AB7A]/40 bg-gradient-to-r from-[#7F6844] via-[#E1C896] to-[#7F6844]" />
            {/* Heavy crystal glass flacon body */}
            <div className="relative h-[168px] w-[124px] overflow-hidden border border-[#C9AB7A]/45 bg-[#120E0B]/90 shadow-[0_24px_56px_rgba(0,0,0,0.9),inset_0_0_24px_rgba(255,248,232,0.08)] sm:h-[192px] sm:w-[144px]">
              {/* Stacked liquid bands rising from bottom as each cologne sprays */}
              <div className="absolute inset-x-0 bottom-0 flex h-full flex-col-reverse overflow-hidden">
                {!isSwirlingOrDone &&
                  stackedBands.map((band) => (
                    <div
                      key={band.uid}
                      className="w-full transition-all duration-300 ease-out"
                      style={{
                        height: `${band.heightPct}%`,
                        backgroundColor: band.color,
                        opacity: 0.78,
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28)`,
                      }}
                    />
                  ))}

                {/* Swirling blended liquid layer once all sprays finish */}
                {isSwirlingOrDone && (
                  <div
                    className="relative h-[92%] w-full overflow-hidden transition-all duration-700"
                    style={{ background: blendedGradient }}
                  >
                    <div
                      className={phase === 'swirling' ? 'liquid-swirl-a' : ''}
                      style={{
                        position: 'absolute',
                        inset: '-30%',
                        opacity: 0.55,
                        background:
                          'radial-gradient(circle at 35% 40%, rgba(255,248,230,0.55), transparent 55%)',
                      }}
                    />
                    <div
                      className={phase === 'swirling' ? 'liquid-swirl-b' : ''}
                      style={{
                        position: 'absolute',
                        inset: '-30%',
                        opacity: 0.45,
                        background:
                          'radial-gradient(circle at 70% 65%, rgba(14,12,10,0.45), transparent 55%)',
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Glass reflection vertical streaks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-2 w-3 bg-gradient-to-r from-white/15 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-2 w-1.5 bg-gradient-to-l from-white/10 to-transparent"
              />

              {/* Subtle etched luxury flacon label */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-2">
                <div className="border border-[#C9AB7A]/55 bg-[#0E0C0A]/72 px-2.5 py-2 text-center backdrop-blur-[2px]">
                  <p className="text-[8px] font-medium tracking-[0.2em] text-[#C9AB7A] uppercase">
                    Cologne Row
                  </p>
                  <p className="mt-0.5 font-serif text-[13px] leading-tight text-[#F5EFE6]">
                    {result && phase === 'done' ? result.blendName : 'Layer Lab'}
                  </p>
                </div>
              </div>
            </div>

            {/* Glass base plinth */}
            <div className="h-3 w-[124px] border-x border-b border-[#C9AB7A]/40 bg-gradient-to-r from-white/5 via-white/15 to-white/5 sm:w-[144px]" />
          </div>
        </div>
      </div>

      {/* 60fps mist & maceration particle canvas layered over stage */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
