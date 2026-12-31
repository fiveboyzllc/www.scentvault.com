import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { FragranceItem } from '../data/catalog';
import { getAtomizerProfile, playSpraySound } from '../data/atomizers';
import {
  computeLayerResult,
  getBottleLayerColor,
  LAYER_PRESETS,
  type LayerEntry,
  type LayerResult,
  type MergedNote,
} from '../data/layeringLab';
import {
  LayeringAnimationStage,
  type LayerStagePhase,
} from './LayeringAnimationStage';

interface LayeringLabSectionProps {
  catalog: FragranceItem[];
  onQuickAdd: (item: FragranceItem) => void;
  onExplore: (item: FragranceItem) => void;
}

function NoteTierColumn({
  title,
  timing,
  notes,
}: {
  title: string;
  timing: string;
  notes: MergedNote[];
}) {
  return (
    <div className="border border-[#282019] bg-[#14100D] p-4 sm:p-5">
      <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-[#241D17] pb-2.5">
        <h4 className="font-serif text-xl font-normal text-[#F5EFE6]">{title}</h4>
        <span className="text-[11px] text-[#C9AB7A]">{timing}</span>
      </div>

      {notes.length === 0 ? (
        <p className="text-xs text-[#7D7266]">No dominant notes in this layer.</p>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.name}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm text-[#EDE6DB]">{note.name}</span>
                <span className="shrink-0 text-[11px] text-[#8E8275] tabular-nums">
                  {note.sharePct}%
                </span>
              </div>
              <div className="mt-1 h-1 w-full bg-[#241D17]">
                <div
                  className="h-full bg-[#C9AB7A] transition-all duration-500"
                  style={{ width: `${note.sharePct}%` }}
                />
              </div>
              <p className="mt-1 truncate text-[10px] text-[#7D7266]">
                {note.sources.join(' · ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LayeringLabSection({
  catalog,
  onQuickAdd,
  onExplore,
}: LayeringLabSectionProps) {
  const uidRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  // Start pre-seeded with a classic fan-favorite combo so the lab feels alive immediately
  const [layers, setLayers] = useState<LayerEntry[]>(() => {
    const defaults = ['lattafa-khamrah', 'dior-sauvage-edp'];
    const seeded: LayerEntry[] = [];
    for (const id of defaults) {
      const found = catalog.find((f) => f.id === id);
      if (found) {
        seeded.push({ uid: `layer-${uidRef.current++}`, item: found, sprays: 2 });
      }
    }
    return seeded;
  });

  const [query, setQuery] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [phase, setPhase] = useState<LayerStagePhase>('idle');
  const [activeLayerIndex, setActiveLayerIndex] = useState(-1);
  const [activeSprayBurstKey, setActiveSprayBurstKey] = useState(0);
  const [filledPctByUid, setFilledPctByUid] = useState<Record<string, number>>({});
  const [statusText, setStatusText] = useState('Add 2+ colognes, set sprays & order, then mix.');
  const [revealedResult, setRevealedResult] = useState<LayerResult | null>(null);

  const liveResult = useMemo(() => computeLayerResult(layers), [layers]);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Keep stage fresh when user edits their stack after a previous mix
  const invalidateMix = useCallback(() => {
    clearTimers();
    setPhase('idle');
    setActiveLayerIndex(-1);
    setFilledPctByUid({});
    setRevealedResult(null);
    setStatusText('Stack updated — hit Mix & Layer Scent to re-run.');
  }, [clearTimers]);

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? catalog.filter((item) => {
          const haystack = [
            item.name,
            item.fullName,
            item.house,
            item.family,
            ...item.featuredNotes,
            ...item.notes.top,
            ...item.notes.heart,
            ...item.notes.base,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        })
      : catalog.slice(0, 12);
    return list.slice(0, 18);
  }, [catalog, query]);

  const addBottle = (item: FragranceItem) => {
    setLayers((prev) => [
      ...prev,
      { uid: `layer-${uidRef.current++}`, item, sprays: 2 },
    ]);
    invalidateMix();
  };

  const removeLayer = (uid: string) => {
    setLayers((prev) => prev.filter((l) => l.uid !== uid));
    invalidateMix();
  };

  const updateSprays = (uid: string, delta: number) => {
    setLayers((prev) =>
      prev.map((l) =>
        l.uid === uid
          ? { ...l, sprays: Math.max(1, Math.min(10, l.sprays + delta)) }
          : l,
      ),
    );
    invalidateMix();
  };

  const moveLayer = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= layers.length) return;
    setLayers((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
    invalidateMix();
  };

  const applyPreset = (presetId: string) => {
    const preset = LAYER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const next: LayerEntry[] = [];
    for (const pick of preset.picks) {
      const found = catalog.find((f) => f.id === pick.id);
      if (found) {
        next.push({ uid: `layer-${uidRef.current++}`, item: found, sprays: pick.sprays });
      }
    }
    if (next.length >= 2) {
      setLayers(next);
      invalidateMix();
      setStatusText(`Loaded "${preset.label}" — click Mix & Layer Scent.`);
    }
  };

  const runLayerAnimation = () => {
    if (layers.length < 2) return;
    const computed = computeLayerResult(layers);
    if (!computed) return;

    clearTimers();
    setPhase('spraying');
    setRevealedResult(null);
    setFilledPctByUid({});
    setActiveLayerIndex(0);

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    let elapsed = 80;
    let burstCounter = activeSprayBurstKey;

    layers.forEach((entry, layerIdx) => {
      // Visual spray pulse count capped snappily so 5+ bottles stay thrilling (~5-7s total)
      const visualSprays = Math.min(entry.sprays, layers.length >= 4 ? 2 : 3);
      const sprayGap = layers.length >= 4 ? 360 : 410;
      const role =
        layerIdx === 0
          ? 'Base Anchor'
          : layerIdx === layers.length - 1
            ? 'Top Halo'
            : 'Mid Bridge';

      schedule(elapsed, () => {
        setActiveLayerIndex(layerIdx);
        setStatusText(
          `Layer ${layerIdx + 1}/${layers.length} · ${role}: ${entry.sprays}× ${entry.item.name}`,
        );
      });

      for (let s = 1; s <= visualSprays; s += 1) {
        const pulseAt = elapsed + (s - 1) * sprayGap + 90;
        const pct = s / visualSprays;
        schedule(pulseAt, () => {
          burstCounter += 1;
          setActiveSprayBurstKey(burstCounter);
          setFilledPctByUid((prev) => ({ ...prev, [entry.uid]: pct }));
          if (soundEnabled) {
            playSpraySound(getAtomizerProfile(entry.item));
          }
        });
      }

      elapsed += visualSprays * sprayGap + 300;
    });

    // Swirling fusion phase
    schedule(elapsed, () => {
      setPhase('swirling');
      setActiveLayerIndex(-1);
      setStatusText('Macerating layers · Blending top, heart & base notes…');
    });

    // Final reveal
    schedule(elapsed + 1450, () => {
      setPhase('done');
      setRevealedResult(computed);
      setStatusText(`Complete · ${computed.blendName} (${computed.harmonyScore}/100)`);
    });
  };

  const handleAddAllToBag = () => {
    for (const entry of layers) {
      if (entry.item.stock > 0) {
        onQuickAdd(entry.item);
      }
    }
  };

  return (
    <section
      id="layering-lab"
      aria-labelledby="layering-lab-heading"
      className="border-t border-[#261F18] bg-[#110E0B] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Section Heading */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#C9AB7A] uppercase">
              Layering Lab
            </p>
            <h2
              id="layering-lab-heading"
              className="mt-2 font-serif text-4xl font-normal tracking-tight text-[#F5EFE6] sm:text-5xl"
            >
              Mix any colognes. Control every spray &amp; order.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A69A8C] sm:text-base">
              Stack 2, 3, 5, or more bottles from the vault, dial in sprays per scent, pick what goes on first, and watch them spray and blend into your custom top, heart, and base pyramid.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="inline-flex items-center gap-2 border border-[#342A21] px-3.5 py-2 text-xs text-[#C8BEB0] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Sound on</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Curated Quick-Start Combos */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5 border-b border-[#241D17] pb-6">
          <span className="mr-1 text-[11px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
            Quick combos:
          </span>
          {LAYER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="border border-[#2F261E] bg-[#16120F] px-3.5 py-1.5 text-xs text-[#D8CFC2] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Main Workspace Grid: Picker + Ordered Stack (left) | Live Spray Stage & Pyramid (right) */}
        <div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-[440px_minmax(0,1fr)]">
          {/* Left Column: Search Picker + Ordered Stack */}
          <div className="flex flex-col gap-6">
            {/* Search & Add Bottles */}
            <div className="border border-[#2C241D] bg-[#15110E] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-normal text-[#F5EFE6]">
                  1. Add bottles to mix
                </h3>
                <span className="text-[11px] text-[#8E8275] tabular-nums">
                  {catalog.length} available
                </span>
              </div>

              <div className="relative mt-3">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8E8275]"
                  strokeWidth={1.6}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name, house, or note (e.g. vanilla, Dior)…"
                  className="w-full border border-[#322820] bg-[#0E0C0A] py-2.5 pr-8 pl-9 text-sm text-[#F5EFE6] placeholder:text-[#6E6358] focus:border-[#C9AB7A] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#8E8275] hover:text-[#F5EFE6]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-3 max-h-[210px] space-y-1.5 overflow-y-auto pr-1">
                {searchMatches.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#7D7266]">
                    No fragrances match “{query}”.
                  </p>
                ) : (
                  searchMatches.map((item) => {
                    const countInStack = layers.filter((l) => l.item.id === item.id).length;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 border border-[#241D17] bg-[#0E0C0A]/70 px-2.5 py-2 transition-colors hover:border-[#3D3125]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div
                            className="h-10 w-8 shrink-0 overflow-hidden border border-[#2A221B]"
                            style={{ backgroundColor: item.cardBg }}
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.fullName}
                              loading="lazy"
                              className="h-full w-full object-contain p-0.5 mix-blend-multiply"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#F5EFE6]">
                              {item.name}
                            </p>
                            <p className="truncate text-[11px] text-[#8E8275]">
                              {item.house} · {item.family}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => addBottle(item)}
                          className="inline-flex shrink-0 items-center gap-1 border border-[#4E3F2E] px-2.5 py-1 text-[11px] font-medium text-[#D8BC8E] transition-colors hover:border-[#C9AB7A] hover:bg-[#C9AB7A] hover:text-[#0E0C0A]"
                        >
                          <Plus className="h-3 w-3" strokeWidth={2} />
                          <span>{countInStack > 0 ? `Add (${countInStack})` : 'Add'}</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Ordered Layer Stack */}
            <div className="border border-[#2C241D] bg-[#15110E] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-normal text-[#F5EFE6]">
                  2. Order &amp; spray count
                </h3>
                {layers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setLayers([]);
                      invalidateMix();
                      setStatusText('Cleared — add at least 2 colognes to layer.');
                    }}
                    className="text-[11px] text-[#8E8275] transition-colors hover:text-[#F5EFE6]"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-[#8E8275]">
                Top of list sprays <span className="text-[#C9AB7A]">first</span> (base anchor). Bottom sprays <span className="text-[#C9AB7A]">last</span> (top halo).
              </p>

              {layers.length === 0 ? (
                <div className="mt-4 border border-dashed border-[#342A21] py-8 text-center text-xs text-[#7D7266]">
                  No bottles in your stack yet. Pick any 2+ above.
                </div>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {layers.map((entry, idx) => {
                    const profile = getAtomizerProfile(entry.item);
                    const ml = entry.sprays * profile.mlPerSpray;
                    const color = getBottleLayerColor(entry.item);
                    const n = idx + 1;
                    const suffix =
                      n % 100 >= 11 && n % 100 <= 13
                        ? 'th'
                        : n % 10 === 1
                          ? 'st'
                          : n % 10 === 2
                            ? 'nd'
                            : n % 10 === 3
                              ? 'rd'
                              : 'th';
                    const roleLabel =
                      layers.length === 1
                        ? 'Layer 1'
                        : idx === 0
                          ? '1st · Base'
                          : idx === layers.length - 1
                            ? `${n}${suffix} · Top`
                            : `${n}${suffix} · Mid`;

                    return (
                      <li
                        key={entry.uid}
                        className="flex flex-col gap-2.5 border border-[#282019] bg-[#0F0C0A] p-3"
                      >
                        <div className="flex items-center gap-3">
                          {/* Color indicator bar */}
                          <span
                            className="h-11 w-1 shrink-0"
                            style={{ backgroundColor: color }}
                            aria-hidden="true"
                          />

                          <div
                            className="h-11 w-9 shrink-0 overflow-hidden border border-[#2A221B]"
                            style={{ backgroundColor: entry.item.cardBg }}
                          >
                            <img
                              src={entry.item.imageUrl}
                              alt={entry.item.fullName}
                              className="h-full w-full object-contain p-0.5 mix-blend-multiply"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-medium tracking-[0.12em] text-[#C9AB7A] uppercase tabular-nums">
                              {roleLabel}
                            </p>
                            <p className="truncate text-sm font-medium text-[#F5EFE6]">
                              {entry.item.name}
                            </p>
                            <p className="truncate text-[11px] text-[#8E8275] tabular-nums">
                              {entry.item.house} · {ml.toFixed(2)} ml
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveLayer(idx, -1)}
                              aria-label={`Move ${entry.item.name} earlier`}
                              className="inline-flex h-7 w-7 items-center justify-center border border-[#2E251E] text-[#A69A8C] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6] disabled:opacity-25"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === layers.length - 1}
                              onClick={() => moveLayer(idx, 1)}
                              aria-label={`Move ${entry.item.name} later`}
                              className="inline-flex h-7 w-7 items-center justify-center border border-[#2E251E] text-[#A69A8C] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6] disabled:opacity-25"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeLayer(entry.uid)}
                              aria-label={`Remove ${entry.item.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center border border-[#2E251E] text-[#8E8275] transition-colors hover:border-[#7E3A36] hover:text-[#FF8C86]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Spray count stepper */}
                        <div className="flex items-center justify-between border-t border-[#1E1813] pt-2 text-xs">
                          <span className="text-[#8E8275]">
                            Sprays ({profile.sprayPatternTag})
                          </span>
                          <div className="inline-flex items-center border border-[#322820] bg-[#15110E]">
                            <button
                              type="button"
                              disabled={entry.sprays <= 1}
                              onClick={() => updateSprays(entry.uid, -1)}
                              aria-label={`Decrease sprays for ${entry.item.name}`}
                              className="px-2.5 py-1 text-[#C8BEB0] hover:text-[#F5EFE6] disabled:opacity-30"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[2.25rem] text-center font-medium text-[#F5EFE6] tabular-nums">
                              {entry.sprays}×
                            </span>
                            <button
                              type="button"
                              disabled={entry.sprays >= 10}
                              onClick={() => updateSprays(entry.uid, 1)}
                              aria-label={`Increase sprays for ${entry.item.name}`}
                              className="px-2.5 py-1 text-[#C8BEB0] hover:text-[#F5EFE6] disabled:opacity-30"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Primary Mix Action */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={layers.length < 2 || phase === 'spraying' || phase === 'swirling'}
                  onClick={runLayerAnimation}
                  className="inline-flex flex-1 items-center justify-center gap-2 bg-[#FAF7F2] px-6 py-3.5 text-sm font-medium text-[#1C1713] transition-colors hover:bg-[#EFE6D7] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]"
                >
                  <Layers className="h-4 w-4" strokeWidth={1.7} />
                  <span>
                    {phase === 'spraying'
                      ? 'Spraying layers…'
                      : phase === 'swirling'
                        ? 'Blending accord…'
                        : phase === 'done'
                          ? 'Replay Mix & Layer'
                          : 'Mix & Layer Scent'}
                  </span>
                </button>
              </div>

              {liveResult && (
                <div className="mt-3 flex items-center justify-between text-[11px] text-[#8E8275] tabular-nums">
                  <span>
                    Total: {liveResult.totalSprays} sprays · {liveResult.totalMl.toFixed(2)} ml
                  </span>
                  <span>Est. {liveResult.estimatedLongevityHrs} wear</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Live Animation Stage + Resulting Note Pyramid */}
          <div className="flex flex-col gap-6">
            <LayeringAnimationStage
              layers={layers}
              result={revealedResult ?? liveResult}
              phase={phase}
              activeLayerIndex={activeLayerIndex}
              activeSprayBurstKey={activeSprayBurstKey}
              filledPctByUid={filledPctByUid}
              statusText={statusText}
            />

            {/* Proportional Stack Color Bar */}
            {liveResult && (
              <div className="border border-[#261F18] bg-[#14100D] px-5 py-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#F5EFE6]">Formula balance by real spray volume</span>
                  <span className="text-[#8E8275] tabular-nums">
                    {liveResult.totalMl.toFixed(2)} ml total
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden bg-[#221B15]">
                  {liveResult.layerColors.map((seg) => (
                    <div
                      key={seg.uid}
                      title={`${seg.name}: ${seg.sprays} sprays (${seg.pct}%)`}
                      style={{
                        width: `${seg.pct}%`,
                        backgroundColor: seg.color,
                      }}
                      className="h-full border-r border-[#0E0C0A]/60 transition-all duration-300 last:border-r-0"
                    />
                  ))}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px] text-[#B8AC9E] tabular-nums">
                  {liveResult.layerColors.map((seg) => (
                    <span key={seg.uid} className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span>
                        #{seg.order + 1} {seg.name} ({seg.sprays}× · {seg.pct}%)
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Revealed Custom Note Pyramid & Stats */}
            {revealedResult && phase === 'done' ? (
              <div className="match-fade-in space-y-6 border border-[#3B3025] bg-[#15120F] p-5 sm:p-7">
                {/* Result Header */}
                <div className="flex flex-col gap-4 border-b border-[#261F18] pb-5 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] text-[#C9AB7A] uppercase">
                      <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>{revealedResult.harmonyLabel}</span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-3xl font-normal text-[#F5EFE6] sm:text-4xl">
                      {revealedResult.blendName}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#C8BEB0]">
                      {revealedResult.summary}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-6 tabular-nums">
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
                        Harmony
                      </p>
                      <p className="mt-0.5 text-2xl font-semibold text-[#D8BC8E]">
                        {revealedResult.harmonyScore}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
                        Longevity
                      </p>
                      <p className="mt-0.5 text-2xl font-semibold text-[#F5EFE6]">
                        {revealedResult.estimatedLongevityHrs}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Top / Heart / Bottom (Base) Note Pyramid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <NoteTierColumn
                    title="Top Notes"
                    timing="First 15–30 min"
                    notes={revealedResult.topNotes}
                  />
                  <NoteTierColumn
                    title="Heart Notes"
                    timing="1–4 hrs"
                    notes={revealedResult.heartNotes}
                  />
                  <NoteTierColumn
                    title="Bottom / Base"
                    timing="4–12+ hrs drydown"
                    notes={revealedResult.baseNotes}
                  />
                </div>

                {/* Application Order Guide + Warnings */}
                <div className="space-y-2.5 border-t border-[#261F18] pt-5 text-xs sm:text-sm">
                  <p className="text-[#EDE6DB]">
                    <span className="font-medium text-[#C9AB7A]">How to layer: </span>
                    {revealedResult.applicationTip}
                  </p>
                  <p className="text-xs text-[#A69A8C]">
                    Projection estimate: <span className="text-[#F5EFE6]">{revealedResult.estimatedProjectionLabel}</span>
                  </p>
                  {revealedResult.warnings.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-l-2 border-[#C9AB7A]/60 pl-3.5 text-xs text-[#D4B88A]">
                      {revealedResult.warnings.map((warn, idx) => (
                        <p key={idx}>{warn}</p>
                      ))}
                    </div>
                  )}
                </div>

                {/* Shop this Layer Combo */}
                <div className="border-t border-[#261F18] pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="font-serif text-xl font-normal text-[#F5EFE6]">
                      Shop this blend
                    </h4>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={runLayerAnimation}
                        className="inline-flex items-center gap-1.5 border border-[#3B3025] px-4 py-2 text-xs text-[#C8BEB0] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Replay animation</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleAddAllToBag}
                        className="inline-flex items-center gap-2 bg-[#FAF7F2] px-5 py-2 text-xs font-medium text-[#1C1713] transition-colors hover:bg-[#EFE6D7]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.7} />
                        <span className="tabular-nums">
                          Add all {layers.length} · ${revealedResult.bundlePrice}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {layers.map((entry, idx) => (
                      <div
                        key={entry.uid}
                        className="flex items-center justify-between gap-3 border border-[#282019] bg-[#0F0C0A] p-3"
                      >
                        <button
                          type="button"
                          onClick={() => onExplore(entry.item)}
                          className="flex min-w-0 items-center gap-2.5 text-left"
                        >
                          <div
                            className="h-11 w-9 shrink-0 overflow-hidden border border-[#2A221B]"
                            style={{ backgroundColor: entry.item.cardBg }}
                          >
                            <img
                              src={entry.item.imageUrl}
                              alt={entry.item.fullName}
                              className="h-full w-full object-contain p-0.5 mix-blend-multiply"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-[#C9AB7A] uppercase">
                              Layer {idx + 1} · {entry.sprays}×
                            </p>
                            <p className="truncate text-xs font-medium text-[#F5EFE6] hover:text-[#C9AB7A]">
                              {entry.item.name}
                            </p>
                            <p className="text-[11px] text-[#8E8275] tabular-nums">
                              ${entry.item.price}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          disabled={entry.item.stock <= 0}
                          onClick={() => onQuickAdd(entry.item)}
                          className="shrink-0 border border-[#4E3F2E] px-2.5 py-1.5 text-[11px] font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A] disabled:opacity-35"
                        >
                          {entry.item.stock <= 0 ? 'Out' : 'Add'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-[#2F261E] bg-[#13100D]/60 px-6 py-10 text-center">
                <p className="font-serif text-2xl text-[#D8CFC2]">
                  Your custom Top, Heart &amp; Base pyramid appears here
                </p>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#8E8275]">
                  Click <span className="text-[#F5EFE6]">Mix &amp; Layer Scent</span> to watch each bottle spray in your chosen order, fuse inside the flacon, and reveal the exact combined note breakdown.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
