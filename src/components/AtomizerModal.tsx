import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, ShoppingBag, Volume2, VolumeX, Wind, X } from 'lucide-react';
import type { FragranceItem } from '../data/catalog';
import {
  getAtomizerProfile,
  getComparisonPreset,
  playSpraySound,
  type AtomizerProfile,
} from '../data/atomizers';
import { AtomizerCanvas, type AtomizerCanvasHandle } from './AtomizerCanvas';
import { CutoutBottle } from './CutoutBottle';

interface AtomizerModalProps {
  item: FragranceItem | null;
  onClose: () => void;
  onAddToBag: (item: FragranceItem, sizeMl: number) => void;
}

type CompareMode = 'bottle' | 'dior-cloud' | 'nautica-squirt';

/**
 * Compact, realistic brushed-metal nozzle head close-up (no cartoon cutaway springs).
 */
function RealisticNozzleChip({
  profile,
  pressing,
}: {
  profile: AtomizerProfile;
  pressing: boolean;
}) {
  const isWide = profile.bodyStyle === 'cylinder-wide' || profile.bodyStyle === 'collar-heavy';
  const isIntegrated = profile.bodyStyle === 'integrated-trigger';
  const isPin = profile.bodyStyle === 'pin-trigger';
  const isSquare = profile.bodyStyle === 'flush-square';
  const isTwist = profile.bodyStyle === 'recessed-twist';
  const pressY = pressing ? 6 : 0;

  return (
    <svg
      viewBox="0 0 84 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-[68px] select-none drop-shadow-[0_12px_20px_rgba(0,0,0,0.75)] sm:w-[76px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`metal-collar-${profile.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={profile.collarColor} stopOpacity="0.6" />
          <stop offset="28%" stopColor={profile.nozzleAccent} />
          <stop offset="68%" stopColor={profile.collarColor} />
          <stop offset="100%" stopColor="#0D0B09" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`metal-head-${profile.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={profile.nozzleColor} />
          <stop offset="30%" stopColor={profile.nozzleAccent} stopOpacity="0.88" />
          <stop offset="68%" stopColor={profile.nozzleColor} />
          <stop offset="100%" stopColor="#0B0908" />
        </linearGradient>
      </defs>

      {/* Collar seat */}
      {isIntegrated ? (
        <path
          d="M14 54 H66 L72 86 H8 Z"
          fill={`url(#metal-collar-${profile.id})`}
          stroke={profile.nozzleAccent}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
      ) : (
        <>
          <rect
            x="16"
            y="58"
            width="48"
            height="28"
            rx="2"
            fill={`url(#metal-collar-${profile.id})`}
            stroke={profile.nozzleAccent}
            strokeOpacity="0.4"
            strokeWidth="0.9"
          />
          {/* Subtle knurled sheen band */}
          <line x1="16" y1="67" x2="64" y2="67" stroke="#000" strokeOpacity="0.3" strokeWidth="1" />
          <line x1="16" y1="68" x2="64" y2="68" stroke="#FFF" strokeOpacity="0.14" strokeWidth="0.6" />
        </>
      )}

      {/* Movable actuator head */}
      <g
        style={{
          transform: `translateY(${pressY}px)`,
          transition: pressing
            ? 'transform 60ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Neck stem */}
        <rect x="31" y="48" width="18" height="12" fill="#2A2622" />

        {isSquare ? (
          <rect
            x="16"
            y="14"
            width="48"
            height="36"
            rx="2.5"
            fill={`url(#metal-head-${profile.id})`}
            stroke={profile.nozzleAccent}
            strokeOpacity="0.6"
            strokeWidth="1"
          />
        ) : isIntegrated ? (
          <path
            d="M12 22 Q40 8 68 18 L70 54 H10 Z"
            fill={`url(#metal-head-${profile.id})`}
            stroke={profile.nozzleAccent}
            strokeOpacity="0.6"
            strokeWidth="1"
          />
        ) : isTwist ? (
          <rect
            x="13"
            y="18"
            width="54"
            height="34"
            rx="5"
            fill={`url(#metal-head-${profile.id})`}
            stroke={profile.nozzleAccent}
            strokeOpacity="0.55"
            strokeWidth="1"
          />
        ) : (
          <rect
            x={isWide ? 15 : 19}
            y={isWide ? 12 : 16}
            width={isWide ? 50 : 42}
            height={isWide ? 38 : 34}
            rx={isWide ? 7 : 4}
            fill={`url(#metal-head-${profile.id})`}
            stroke={profile.nozzleAccent}
            strokeOpacity="0.6"
            strokeWidth="1"
          />
        )}

        {/* Top bevel highlight */}
        <ellipse
          cx="40"
          cy={isWide ? 16 : 19}
          rx={isWide ? 18 : 14}
          ry="2.4"
          fill="#FAF7F2"
          fillOpacity="0.2"
        />

        {/* Grenade pull-pin accent for Spicebomb */}
        {isPin && (
          <g stroke="#C6C0B8" strokeWidth="1.5" strokeOpacity="0.82">
            <rect x="6" y="29" width="13" height="6" rx="1.5" fill="#2A2724" />
            <circle cx="4" cy="32" r="4" fill="none" />
          </g>
        )}

        {/* Recessed machined orifice facing directly into the spray beam */}
        <ellipse
          cx={isIntegrated ? 69 : isSquare ? 64 : isWide || isTwist ? 65 : 61}
          cy="34"
          rx="5.2"
          ry="6.6"
          fill="#0B0908"
          stroke={profile.nozzleAccent}
          strokeOpacity="0.65"
          strokeWidth="0.9"
        />
        <ellipse
          cx={isIntegrated ? 70 : isSquare ? 65 : isWide || isTwist ? 66 : 62}
          cy="34"
          rx="2.3"
          ry="3.1"
          fill={profile.orificeColor}
        />
      </g>
    </svg>
  );
}

export function AtomizerModal({
  item,
  onClose,
  onAddToBag,
}: AtomizerModalProps) {
  const [sprays, setSprays] = useState(0);
  const [mlDispensed, setMlDispensed] = useState(0);
  const [pressing, setPressing] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [compareMode, setCompareMode] = useState<CompareMode>('bottle');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const orificeAnchorRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<AtomizerCanvasHandle | null>(null);
  const pressTimeoutRef = useRef<number | null>(null);
  const featherIntervalRef = useRef<number | null>(null);
  const holdingRef = useRef(false);

  const baseProfile = useMemo(() => (item ? getAtomizerProfile(item) : null), [item]);
  const activeProfile = useMemo(() => {
    if (!baseProfile) return null;
    if (compareMode === 'dior-cloud') return getComparisonPreset('dior-cloud');
    if (compareMode === 'nautica-squirt') return getComparisonPreset('nautica-squirt');
    return baseProfile;
  }, [baseProfile, compareMode]);

  useEffect(() => {
    setSprays(0);
    setMlDispensed(0);
    setPressing(false);
    setIsHolding(false);
    setCompareMode('bottle');
    canvasRef.current?.clear();
  }, [item?.id]);

  useEffect(() => {
    canvasRef.current?.clear();
  }, [compareMode]);

  const stopFeather = useCallback(() => {
    holdingRef.current = false;
    setIsHolding(false);
    if (featherIntervalRef.current !== null) {
      window.clearInterval(featherIntervalRef.current);
      featherIntervalRef.current = null;
    }
    if (pressTimeoutRef.current !== null) window.clearTimeout(pressTimeoutRef.current);
    pressTimeoutRef.current = window.setTimeout(() => setPressing(false), 120);
  }, []);

  useEffect(() => {
    return () => {
      if (pressTimeoutRef.current !== null) window.clearTimeout(pressTimeoutRef.current);
      if (featherIntervalRef.current !== null) window.clearInterval(featherIntervalRef.current);
    };
  }, []);

  const getOrificeCoords = useCallback(() => {
    const stage = stageRef.current;
    const anchor = orificeAnchorRef.current;
    if (!stage || !anchor) return { x: 240, y: 120, xFrac: 0.34, yFrac: 0.35 };
    const sr = stage.getBoundingClientRect();
    const ar = anchor.getBoundingClientRect();
    const x = ar.left - sr.left + ar.width * 0.5;
    const y = ar.top - sr.top + ar.height * 0.5;
    return {
      x,
      y,
      xFrac: sr.width > 0 ? x / sr.width : 0.34,
      yFrac: sr.height > 0 ? y / sr.height : 0.35,
    };
  }, []);

  const fireSingleSpray = useCallback(
    (scale = 1, countAsFullSpray = true) => {
      if (!activeProfile) return;
      const { x, y } = getOrificeCoords();
      canvasRef.current?.fireBurst(activeProfile, x, y, scale);

      if (countAsFullSpray) {
        setSprays((prev) => prev + 1);
        setMlDispensed((prev) => prev + activeProfile.mlPerSpray);
      } else {
        setMlDispensed((prev) => prev + activeProfile.mlPerSpray * 0.22);
      }

      if (soundEnabled) {
        playSpraySound(activeProfile);
      }
    },
    [activeProfile, getOrificeCoords, soundEnabled],
  );

  const handlePressStart = useCallback(() => {
    if (!activeProfile || holdingRef.current) return;
    holdingRef.current = true;
    setPressing(true);
    fireSingleSpray(1, true);

    if (activeProfile.canFeather) {
      setIsHolding(true);
      // Continuous pressurized valve emission while holding down
      featherIntervalRef.current = window.setInterval(() => {
        if (!holdingRef.current) return;
        const { x, y } = getOrificeCoords();
        canvasRef.current?.fireBurst(activeProfile, x, y, 0.34);
        setMlDispensed((prev) => prev + activeProfile.mlPerSpray * 0.22);
      }, 115);
    } else {
      // Non-pressurized pump snaps right back after a fixed mechanical stroke
      if (pressTimeoutRef.current !== null) window.clearTimeout(pressTimeoutRef.current);
      pressTimeoutRef.current = window.setTimeout(() => {
        setPressing(false);
        holdingRef.current = false;
      }, 170);
    }
  }, [activeProfile, fireSingleSpray, getOrificeCoords]);

  const handlePressEnd = useCallback(() => {
    if (!holdingRef.current) return;
    stopFeather();
  }, [stopFeather]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (
        e.key === ' ' &&
        !e.repeat &&
        (e.target as HTMLElement)?.tagName !== 'BUTTON'
      ) {
        e.preventDefault();
        handlePressStart();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        handlePressEnd();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', handlePressEnd);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', handlePressEnd);
    };
  }, [item, onClose, handlePressStart, handlePressEnd]);

  if (!item || !baseProfile || !activeProfile) return null;

  const remainingMl = Math.max(0, item.sizeMl - mlDispensed);
  const remainingPct = Math.max(0, Math.min(100, (remainingMl / item.sizeMl) * 100));
  const estFullBottleSprays = Math.round(item.sizeMl / activeProfile.mlPerSpray);
  const isComparing = compareMode !== 'bottle';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.fullName} atomizer preview`}
    >
      <div
        className="fixed inset-0 bg-black/82 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[94vh] w-full max-w-5xl flex-col overflow-y-auto border border-[#3B3025] bg-[#0F0C0A] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#261F18] bg-[#0F0C0A]/95 px-5 py-3.5 backdrop-blur-sm sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#C9AB7A] uppercase">
              Live Atomizer Test · {item.house}
            </p>
            <h2 className="truncate font-serif text-2xl font-normal text-[#F5EFE6] sm:text-3xl">
              {item.name}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Quick real-world comparison switch */}
            <div className="hidden items-center border border-[#2D241C] bg-[#16120F] p-0.5 md:flex">
              <button
                type="button"
                onClick={() => setCompareMode('bottle')}
                className={`px-3 py-1 text-[11px] font-medium transition-colors ${
                  compareMode === 'bottle'
                    ? 'bg-[#C9AB7A] text-[#0E0C0A]'
                    : 'text-[#A69A8C] hover:text-[#F5EFE6]'
                }`}
              >
                This bottle
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('dior-cloud')}
                className={`px-3 py-1 text-[11px] font-medium transition-colors ${
                  compareMode === 'dior-cloud'
                    ? 'bg-[#C9AB7A] text-[#0E0C0A]'
                    : 'text-[#A69A8C] hover:text-[#F5EFE6]'
                }`}
              >
                vs Dior cloud
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('nautica-squirt')}
                className={`px-3 py-1 text-[11px] font-medium transition-colors ${
                  compareMode === 'nautica-squirt'
                    ? 'bg-[#C9AB7A] text-[#0E0C0A]'
                    : 'text-[#A69A8C] hover:text-[#F5EFE6]'
                }`}
              >
                vs Nautica squirt
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Mute spray sound' : 'Unmute spray sound'}
              className="inline-flex h-9 w-9 items-center justify-center border border-[#342A21] text-[#C8BEB0] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" strokeWidth={1.6} />
              ) : (
                <VolumeX className="h-4 w-4" strokeWidth={1.6} />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close atomizer tester"
              className="inline-flex h-9 w-9 items-center justify-center text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Mobile comparison selector */}
        <div className="flex border-b border-[#241D17] px-4 py-2 md:hidden">
          <div className="inline-flex w-full border border-[#2C241D] bg-[#16120F] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setCompareMode('bottle')}
              className={`flex-1 py-1.5 font-medium transition-colors ${
                compareMode === 'bottle' ? 'bg-[#C9AB7A] text-[#0E0C0A]' : 'text-[#A69A8C]'
              }`}
            >
              This bottle
            </button>
            <button
              type="button"
              onClick={() => setCompareMode('dior-cloud')}
              className={`flex-1 py-1.5 font-medium transition-colors ${
                compareMode === 'dior-cloud' ? 'bg-[#C9AB7A] text-[#0E0C0A]' : 'text-[#A69A8C]'
              }`}
            >
              Dior cloud
            </button>
            <button
              type="button"
              onClick={() => setCompareMode('nautica-squirt')}
              className={`flex-1 py-1.5 font-medium transition-colors ${
                compareMode === 'nautica-squirt' ? 'bg-[#C9AB7A] text-[#0E0C0A]' : 'text-[#A69A8C]'
              }`}
            >
              Nautica squirt
            </button>
          </div>
        </div>

        {/* Unified Commercial Dark Studio Spray Stage */}
        <div
          ref={stageRef}
          className="relative overflow-hidden bg-[#070605]"
          style={{
            minHeight: '340px',
            backgroundImage:
              'radial-gradient(ellipse 68% 72% at 64% 44%, rgba(201,171,122,0.08), transparent 68%), linear-gradient(180deg, #0D0B09 0%, #070605 72%, #110E0B 100%)',
          }}
        >
          {/* Subtle floor horizon line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-14 border-t border-white/[0.04] bg-gradient-to-t from-black/80 to-transparent"
          />

          {/* Top-left active pattern readout */}
          <div className="pointer-events-none absolute top-4 left-5 z-20 flex flex-wrap items-center gap-x-2.5 gap-y-1 sm:left-7">
            <span className="text-xs font-semibold tracking-[0.06em] text-[#F5EFE6]">
              {activeProfile.sprayPatternTag}
            </span>
            <span className="text-[11px] text-[#C9AB7A]">
              · {activeProfile.coverageEquivalent}
            </span>
          </div>

          {isComparing && (
            <div className="pointer-events-none absolute top-4 right-5 z-20 text-[11px] font-medium text-[#D8BC8E]">
              {compareMode === 'dior-cloud'
                ? 'Comparing: Dior Sauvage Cloud'
                : 'Comparing: Nautica Voyage Squirt'}
            </div>
          )}

          {/* Real Bottle + Realistic Nozzle Close-up + Live Mist Arena */}
          <div className="relative z-10 flex min-h-[340px] items-center pt-10 pb-8 pl-4 sm:min-h-[380px] sm:pl-8">
            {/* Real Bottle Photo resting on dark studio plinth */}
            <button
              type="button"
              onPointerDown={handlePressStart}
              onClick={(e) => {
                if (e.detail === 0) fireSingleSpray(1, true);
              }}
              aria-label={`Spray ${item.name} (${activeProfile.sprayPatternTag})`}
              className="group relative flex shrink-0 cursor-pointer flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/60"
            >
              <div
                className="relative flex h-[238px] w-[158px] items-end justify-center transition-transform duration-150 sm:h-[296px] sm:w-[205px]"
                style={{
                  transform: pressing ? 'translateY(5px) scale(0.985)' : 'translateY(0) scale(1)',
                }}
              >
                <CutoutBottle
                  src={item.imageUrl}
                  alt={item.fullName}
                  className="h-full w-full object-contain object-bottom drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)]"
                />
              </div>

              {/* Ground contact shadow */}
              <div
                aria-hidden="true"
                className="mt-1 h-2.5 w-[78%] rounded-full bg-black/70 blur-sm"
              />
            </button>

            {/* Machined real-world nozzle tip bridged straight from the bottle shoulder into the mist zone */}
            <button
              type="button"
              onPointerDown={handlePressStart}
              onClick={(e) => {
                if (e.detail === 0) fireSingleSpray(1, true);
              }}
              aria-label="Press atomizer nozzle to spray"
              className="relative -mt-28 -ml-3 flex shrink-0 cursor-pointer items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/60 sm:-mt-32 sm:-ml-2"
            >
              <RealisticNozzleChip profile={activeProfile} pressing={pressing} />
              {/* Exact emitter anchor right at the orifice tip */}
              <div
                ref={orificeAnchorRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-[35%] right-[6%] h-2 w-2"
              />
            </button>

            {/* Open dark studio air where particles travel freely */}
            <div
              onPointerDown={handlePressStart}
              className="flex min-w-0 flex-1 self-stretch cursor-pointer items-end justify-end pr-6 pb-2"
            >
              <span className="pointer-events-none hidden text-[11px] tracking-[0.08em] text-[#7D7266] sm:inline">
                {activeProfile.canFeather
                  ? isHolding
                    ? 'Releasing continuous pressurized mist…'
                    : 'Click or hold to feather pressurized mist'
                  : 'Click nozzle or press Space for single pump stroke'}
              </span>
            </div>
          </div>

          {/* 60fps Volumetric Fluid / Droplet Mist Layer */}
          <AtomizerCanvas
            ref={canvasRef}
            activeProfile={activeProfile}
            originXFrac={0.34}
            originYFrac={0.35}
          />
        </div>

        {/* Live Spray Telemetry + Primary Spray Controls */}
        <div className="border-t border-[#261F18] bg-[#120F0C] px-5 py-4 sm:px-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              <div>
                <p className="text-[10px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
                  Presses
                </p>
                <p className="mt-0.5 text-xl font-semibold text-[#F5EFE6] tabular-nums">
                  {sprays}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
                  Per press
                </p>
                <p className="mt-0.5 text-xl font-semibold text-[#D8BC8E] tabular-nums">
                  {activeProfile.mlPerSpray.toFixed(3).replace(/0$/, '')} ml
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
                  Total sprayed
                </p>
                <p className="mt-0.5 text-xl font-semibold text-[#F5EFE6] tabular-nums">
                  {mlDispensed.toFixed(2)} ml
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
                  Remaining
                </p>
                <p className="mt-0.5 text-xl font-semibold text-[#F5EFE6] tabular-nums">
                  {remainingMl.toFixed(2)} ml
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
              <button
                type="button"
                onPointerDown={handlePressStart}
                onClick={(e) => {
                  if (e.detail === 0) fireSingleSpray(1, true);
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 bg-[#FAF7F2] px-6 py-3 text-sm font-medium text-[#1C1713] transition-colors hover:bg-[#EFE6D7] active:translate-y-[1px] sm:flex-initial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]"
              >
                <Wind className="h-4 w-4" strokeWidth={1.7} />
                <span>
                  {activeProfile.canFeather ? 'Spray / hold mist' : 'Spray bottle'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSprays(0);
                  setMlDispensed(0);
                  canvasRef.current?.clear();
                }}
                disabled={sprays === 0 && mlDispensed === 0}
                className="inline-flex items-center gap-1.5 border border-[#3B3025] px-4 py-3 text-xs font-medium text-[#C8BEB0] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Remaining bottle fill bar */}
          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden bg-[#241D17]">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${remainingPct}%`,
                  backgroundColor: activeProfile.mistTint,
                }}
              />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8E8275] tabular-nums">
              <span>
                {Math.round(remainingPct)}% of {item.sizeMl} ml bottle remaining
              </span>
              <span>
                ~{estFullBottleSprays.toLocaleString()} sprays per full bottle · {activeProfile.sprayAngleDeg}° cone
              </span>
            </div>
          </div>
        </div>

        {/* Real-world breakdown */}
        <div className="border-t border-[#261F18] bg-[#15120F] px-5 py-5 sm:px-7">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_290px]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-serif text-xl font-normal text-[#F5EFE6]">
                  {activeProfile.label}
                </h3>
                <span className="text-xs text-[#C9AB7A]">
                  · {activeProfile.pressurized ? 'Pressurized' : 'Non-pressurized'} ·{' '}
                  {activeProfile.rating}/5 feel
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#C8BEB0] sm:text-sm">
                {activeProfile.realWorldNote}
              </p>
              <p className="mt-2.5 text-[11px] text-[#8E8275]">
                Physics match real bottle behavior: pressurized valves billow into wide floating clouds and feather when held; basic non-pressurized pumps fire tight wet squirts with heavier falling droplets.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#241D17] pt-4 text-xs md:border-t-0 md:border-l md:pt-0 md:pl-6">
              <div className="flex justify-between gap-2">
                <span className="text-[#8E8275]">Spray behavior</span>
                <span className="text-right text-[#F5EFE6]">{activeProfile.mistFineness}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8E8275]">Mechanism</span>
                <span className="text-right text-[#F5EFE6]">{activeProfile.mechanism}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8E8275]">Hardware</span>
                <span className="text-right text-[#F5EFE6]">{activeProfile.finishLabel}</span>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  disabled={item.stock <= 0}
                  onClick={() => {
                    onAddToBag(item, item.sizeMl);
                    onClose();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 border border-[#4E3F2E] px-4 py-2.5 text-xs font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>
                    {item.stock <= 0 ? 'Out of stock' : `Add ${item.name} · $${item.price}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
