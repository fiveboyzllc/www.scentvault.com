import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Ban,
  Check,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { FragranceItem } from '../data/catalog';
import {
  BUILDER_FAMILIES,
  FAMILY_BY_ID,
  INTENSITY_OPTIONS,
  bottleHasDealbreaker,
  buildFragranceMatches,
  getBlendColors,
  isMatchedNoteForDisplay,
  type BuilderFamilyId,
  type BuilderGenderFilter,
  type BuilderMatchResult,
  type IntensityPreference,
  type ScoredMatch,
} from '../data/fragranceBuilder';
import { BottleArtwork } from './BottleArtwork';
import { BlendingBottle } from './BlendingBottle';

interface BuildSectionProps {
  catalog: FragranceItem[];
  onQuickAdd: (item: FragranceItem) => void;
  onExplore: (item: FragranceItem) => void;
}

type BuilderPhase = 'configure' | 'blending' | 'result';
type PickerMode = 'include' | 'exclude';

const BLEND_DURATION_MS = 2500;
const STATUS_STEP_MS = 625;

function formatStatusNotes(labels: string[]): string {
  if (labels.length === 0) return 'your profile';
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} & ${labels[1]}`;
  return `${labels[0]}, ${labels[1]} & ${labels[2]}`;
}

export function BuildSection({
  catalog,
  onQuickAdd,
  onExplore,
}: BuildSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const blendTimerRef = useRef<number | null>(null);
  const stepTimerRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<BuilderPhase>('configure');
  const [intensity, setIntensity] = useState<IntensityPreference>('balanced');
  const [gender, setGender] = useState<BuilderGenderFilter>('all');
  const [pickerMode, setPickerMode] = useState<PickerMode>('include');
  const [activeFamilyId, setActiveFamilyId] = useState<BuilderFamilyId>('citrus');
  const [noteSearch, setNoteSearch] = useState('');

  const [includedNotes, setIncludedNotes] = useState<string[]>([]);
  const [includedFamilies, setIncludedFamilies] = useState<BuilderFamilyId[]>([]);
  const [dealbreakerNotes, setDealbreakerNotes] = useState<string[]>([]);
  const [dealbreakerFamilies, setDealbreakerFamilies] = useState<BuilderFamilyId[]>([]);

  const [statusStep, setStatusStep] = useState(0);
  const [matchResult, setMatchResult] = useState<BuilderMatchResult | null>(null);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (blendTimerRef.current !== null) window.clearTimeout(blendTimerRef.current);
      if (stepTimerRef.current !== null) window.clearInterval(stepTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!addedFeedbackId) return;
    const t = window.setTimeout(() => setAddedFeedbackId(null), 1500);
    return () => window.clearTimeout(t);
  }, [addedFeedbackId]);

  const activeFamily = FAMILY_BY_ID[activeFamilyId];

  const poolForGender = useMemo(
    () => (gender === 'all' ? catalog : catalog.filter((item) => item.gender === gender)),
    [catalog, gender],
  );

  const eligibleCount = useMemo(
    () =>
      poolForGender.filter(
        (item) => !bottleHasDealbreaker(item, dealbreakerNotes, dealbreakerFamilies),
      ).length,
    [poolForGender, dealbreakerNotes, dealbreakerFamilies],
  );

  const excludedCount = poolForGender.length - eligibleCount;

  const liveBlendColors = useMemo(
    () => getBlendColors(includedNotes, includedFamilies),
    [includedNotes, includedFamilies],
  );

  const totalIncludedCount = includedNotes.length + includedFamilies.length;
  const totalDealbreakerCount = dealbreakerNotes.length + dealbreakerFamilies.length;

  const searchResults = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    if (!q) return null;
    const hits: Array<{ note: string; familyId: BuilderFamilyId; familyLabel: string; color: string }> = [];
    const seen = new Set<string>();
    for (const family of BUILDER_FAMILIES) {
      for (const note of family.notes) {
        if (note.toLowerCase().includes(q) && !seen.has(note)) {
          seen.add(note);
          hits.push({
            note,
            familyId: family.id,
            familyLabel: family.label,
            color: family.color,
          });
        }
      }
    }
    return hits;
  }, [noteSearch]);

  const blendStatusMessages = useMemo(() => {
    const chosenLabels = [
      ...includedNotes,
      ...includedFamilies.map((id) => FAMILY_BY_ID[id].label.toLowerCase()),
    ];
    const bannedLabels = [
      ...dealbreakerNotes,
      ...dealbreakerFamilies.map((id) => FAMILY_BY_ID[id].label.toLowerCase()),
    ];
    const intensityLabel =
      INTENSITY_OPTIONS.find((opt) => opt.id === intensity)?.label.toLowerCase() ?? 'balanced';

    const first =
      chosenLabels.length > 0
        ? `Measuring ${formatStatusNotes(chosenLabels.slice(0, 3))}…`
        : `Tuning a ${intensityLabel} concentration profile…`;

    const second =
      chosenLabels.length > 1
        ? `Swirling ${chosenLabels[chosenLabels.length - 1]} with ${chosenLabels[0]}…`
        : `Balancing top, heart, and base accords…`;

    const third =
      bannedLabels.length > 0
        ? `Strictly excluding ${formatStatusNotes(bannedLabels.slice(0, 2))}…`
        : `Calibrating for ${intensityLabel} wear & projection…`;

    const fourth = `Matching against ${eligibleCount} vault bottles…`;

    return [first, second, third, fourth];
  }, [includedNotes, includedFamilies, dealbreakerNotes, dealbreakerFamilies, intensity, eligibleCount]);

  const clearTimers = () => {
    if (blendTimerRef.current !== null) {
      window.clearTimeout(blendTimerRef.current);
      blendTimerRef.current = null;
    }
    if (stepTimerRef.current !== null) {
      window.clearInterval(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  };

  const toggleNote = (note: string) => {
    if (pickerMode === 'include') {
      setDealbreakerNotes((prev) => prev.filter((n) => n !== note));
      setIncludedNotes((prev) =>
        prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note],
      );
    } else {
      setIncludedNotes((prev) => prev.filter((n) => n !== note));
      setDealbreakerNotes((prev) =>
        prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note],
      );
    }
  };

  const toggleFamily = (familyId: BuilderFamilyId) => {
    if (pickerMode === 'include') {
      setDealbreakerFamilies((prev) => prev.filter((id) => id !== familyId));
      setIncludedFamilies((prev) =>
        prev.includes(familyId)
          ? prev.filter((id) => id !== familyId)
          : [...prev, familyId],
      );
    } else {
      setIncludedFamilies((prev) => prev.filter((id) => id !== familyId));
      setDealbreakerFamilies((prev) =>
        prev.includes(familyId)
          ? prev.filter((id) => id !== familyId)
          : [...prev, familyId],
      );
    }
  };

  const handleResetAll = () => {
    clearTimers();
    setIntensity('balanced');
    setGender('all');
    setPickerMode('include');
    setNoteSearch('');
    setIncludedNotes([]);
    setIncludedFamilies([]);
    setDealbreakerNotes([]);
    setDealbreakerFamilies([]);
    setMatchResult(null);
    setPhase('configure');
    setStatusStep(0);
  };

  const handleClearDealbreakers = () => {
    setDealbreakerNotes([]);
    setDealbreakerFamilies([]);
    if (phase === 'result') {
      setPhase('configure');
    }
  };

  const handleFindMatch = () => {
    clearTimers();

    const computed = buildFragranceMatches(catalog, {
      intensity,
      gender,
      includedNotes,
      includedFamilies,
      dealbreakerNotes,
      dealbreakerFamilies,
    });

    setMatchResult(computed);
    setStatusStep(0);
    setPhase('blending');

    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    let step = 0;
    stepTimerRef.current = window.setInterval(() => {
      step += 1;
      if (step < 4) {
        setStatusStep(step);
      }
    }, STATUS_STEP_MS);

    blendTimerRef.current = window.setTimeout(() => {
      clearTimers();
      setPhase('result');
    }, BLEND_DURATION_MS);
  };

  const handleAddToCart = (item: FragranceItem) => {
    onQuickAdd(item);
    setAddedFeedbackId(item.id);
  };

  const getFamilySelectionCounts = (familyId: BuilderFamilyId) => {
    const fam = FAMILY_BY_ID[familyId];
    const inc =
      (includedFamilies.includes(familyId) ? 1 : 0) +
      fam.notes.filter((n) => includedNotes.includes(n)).length;
    const exc =
      (dealbreakerFamilies.includes(familyId) ? 1 : 0) +
      fam.notes.filter((n) => dealbreakerNotes.includes(n)).length;
    return { inc, exc };
  };

  const renderMatchNoteLine = (item: FragranceItem) => {
    const uniqueNotes = Array.from(
      new Set([...item.featuredNotes, ...item.notes.top.slice(0, 2), ...item.notes.base.slice(0, 2)]),
    ).slice(0, 5);
    return (
      <p className="mt-3 text-xs leading-relaxed text-[#A69A8C]">
        {uniqueNotes.map((note, idx) => {
          const isHit = isMatchedNoteForDisplay(note, includedNotes);
          return (
            <span key={`${note}-${idx}`}>
              {idx > 0 && (
                <span aria-hidden="true" className="mx-1.5 text-[#5A4C3E]">
                  ·
                </span>
              )}
              <span className={isHit ? 'font-medium text-[#D8BC8E]' : undefined}>
                {note}
              </span>
            </span>
          );
        })}
      </p>
    );
  };

  const renderRunnerUpCard = (match: ScoredMatch, index: number) => {
    const { item } = match;
    const outOfStock = item.stock <= 0;
    const justAdded = addedFeedbackId === item.id;
    return (
      <article
        key={item.id}
        className="group flex flex-col border border-[#2C241D] bg-[#15120F] transition-colors hover:border-[#4E3F2E]"
      >
        <div
          className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#241D17] cursor-pointer"
          style={{ backgroundColor: item.cardBg }}
          onClick={() => onExplore(item)}
        >
          <BottleArtwork item={item} />
          <div className="pointer-events-none absolute top-3 left-3 bg-[#0E0C0A]/88 px-2.5 py-1 text-[11px] font-medium text-[#D8BC8E] tabular-nums backdrop-blur-sm">
            {match.matchPercent}% match
          </div>
          <div className="pointer-events-none absolute top-3 right-3 text-[10px] font-medium tracking-[0.12em] text-[#3F352D] uppercase">
            Runner-up {index + 1}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.1em] text-[#A69A8C] uppercase">
            <span className="truncate">{item.house}</span>
            <span className="shrink-0 tabular-nums">{item.sizeLabel}</span>
          </div>

          <h4 className="mt-1.5 font-serif text-2xl leading-tight font-normal text-[#F5EFE6]">
            {item.name}
          </h4>

          <p className="mt-1 text-xs text-[#8E8275]">
            {item.concentration} · {match.intensityLabel}
          </p>

          <p className="mt-3 text-xs leading-relaxed text-[#C8BEB0]">
            {match.explanation}
          </p>

          {renderMatchNoteLine(item)}

          <div className="mt-auto pt-5">
            <div className="flex items-center justify-between gap-3 border-t border-[#241D17] pt-4">
            <span className="text-base font-semibold text-[#F5EFE6] tabular-nums">
              ${item.price}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onExplore(item)}
                className="shrink-0 whitespace-nowrap px-3 py-2 text-xs text-[#C8BEB0] transition-colors hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
              >
                Details
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => handleAddToCart(item)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A] ${
                  outOfStock
                    ? 'cursor-not-allowed border border-[#2C241D] text-[#7B7064]'
                    : justAdded
                      ? 'bg-[#C9AB7A] text-[#0E0C0A]'
                      : 'bg-[#FAF7F2] text-[#1C1713] hover:bg-[#EFE6D7]'
                }`}
              >
                {outOfStock ? (
                  <span>Out of stock</span>
                ) : justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>
            </div>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      id="build"
      ref={sectionRef}
      className="border-t border-[#241D17] bg-[#110E0B] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-22">
        {/* Editorial section header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#2C241D] pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#C9AB7A] uppercase">
              Build · Custom fragrance finder
            </p>
            <h2
              className="mt-3 font-serif text-[clamp(2.2rem,4vw,3.35rem)] leading-[1.04] font-normal text-[#F5EFE6]"
              style={{ textWrap: 'balance' }}
            >
              Build your <span className="italic text-[#D8BC8E]">signature</span> scent
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A69A8C] sm:text-[15px]">
              Choose your strength, favorite notes across 15 perfumery families, and any strict dealbreakers. We blend your profile and match it exclusively to bottles in our vault.
            </p>
          </div>

          {phase !== 'blending' && (totalIncludedCount > 0 || totalDealbreakerCount > 0 || phase === 'result') && (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap border border-[#3B3025] px-4 py-2 text-xs text-[#C8BEB0] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Start over</span>
            </button>
          )}
        </div>

        {/* PHASE 1: CONFIGURE */}
        {phase === 'configure' && (
          <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            {/* Left column: Intensity + 15-family note selector */}
            <div className="space-y-10 min-w-0">
              {/* Step 01: Intensity & Audience */}
              <div>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h3 className="text-base font-medium text-[#F5EFE6]">
                      01. Preferred intensity
                    </h3>
                    <p className="mt-1 text-xs text-[#A69A8C]">
                      How softly or boldly do you want it to wear?
                    </p>
                  </div>

                  {/* Gender audience filter */}
                  <div
                    className="inline-flex items-center border border-[#2C241D] bg-[#15120F] p-0.5"
                    role="group"
                    aria-label="Filter collection by style"
                  >
                    {(['all', 'men', 'women'] as BuilderGenderFilter[]).map((opt) => {
                      const active = gender === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setGender(opt)}
                          className={`shrink-0 whitespace-nowrap px-3 py-1.5 text-xs capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                            active
                              ? 'bg-[#C9AB7A] font-medium text-[#0E0C0A]'
                              : 'text-[#A69A8C] hover:text-[#F5EFE6]'
                          }`}
                        >
                          {opt === 'all' ? 'All bottles' : opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {INTENSITY_OPTIONS.map((option) => {
                    const active = intensity === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setIntensity(option.id)}
                        aria-pressed={active}
                        className={`flex flex-col items-start border px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/60 ${
                          active
                            ? 'border-[#C9AB7A] bg-[#1C1713] text-[#F5EFE6]'
                            : 'border-[#2C241D] bg-[#15120F] text-[#C8BEB0] hover:border-[#4E3F2E]'
                        }`}
                      >
                        <span className="flex w-full items-center justify-between gap-2 text-sm font-medium">
                          <span>{option.label}</span>
                          {active && <Check className="h-3.5 w-3.5 text-[#C9AB7A]" strokeWidth={2} />}
                        </span>
                        <span className="mt-1 text-[11px] leading-snug text-[#A69A8C]">
                          {option.summary}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 02: Scent Families & Individual Notes */}
              <div className="border-t border-[#241D17] pt-9">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h3 className="text-base font-medium text-[#F5EFE6]">
                      02. Choose notes &amp; dealbreakers
                    </h3>
                    <p className="mt-1 text-xs text-[#A69A8C]">
                      Switch modes below to pick what you love or strictly rule out any note or family.
                    </p>
                  </div>

                  {/* Mode switch: Include vs Dealbreakers */}
                  <div
                    className="inline-flex w-fit items-center border border-[#2C241D] bg-[#15120F] p-0.5"
                    role="tablist"
                    aria-label="Selection mode"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={pickerMode === 'include'}
                      onClick={() => setPickerMode('include')}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                        pickerMode === 'include'
                          ? 'bg-[#C9AB7A] text-[#0E0C0A]'
                          : 'text-[#A69A8C] hover:text-[#F5EFE6]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Include notes</span>
                      {totalIncludedCount > 0 && (
                        <span className="tabular-nums opacity-80">({totalIncludedCount})</span>
                      )}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={pickerMode === 'exclude'}
                      onClick={() => setPickerMode('exclude')}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                        pickerMode === 'exclude'
                          ? 'bg-[#6F332B] text-[#FAF7F2]'
                          : 'text-[#A69A8C] hover:text-[#F5EFE6]'
                      }`}
                    >
                      <Ban className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>Dealbreakers</span>
                      {totalDealbreakerCount > 0 && (
                        <span className="tabular-nums opacity-85">({totalDealbreakerCount})</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Live note search across all 15 families */}
                <div className="mt-5 flex items-center gap-3 border-b border-[#342A21] pb-2.5 focus-within:border-[#C9AB7A]">
                  <Search className="h-4 w-4 shrink-0 text-[#8E8275]" strokeWidth={1.6} />
                  <input
                    type="text"
                    value={noteSearch}
                    onChange={(e) => setNoteSearch(e.target.value)}
                    placeholder="Search any note across all 15 families (e.g. bergamot, oud, vanilla, sea salt, birch tar)..."
                    className="w-full bg-transparent text-sm text-[#F5EFE6] placeholder-[#7B7064] focus:outline-none"
                  />
                  {noteSearch && (
                    <button
                      type="button"
                      onClick={() => setNoteSearch('')}
                      className="text-[#8E8275] transition-colors hover:text-[#F5EFE6]"
                      aria-label="Clear note search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* 15 Scent Family tabs (hidden while viewing cross-family search results) */}
                {!searchResults && (
                  <>
                    <div
                      className="mt-5 flex flex-wrap gap-2"
                      role="tablist"
                      aria-label="Perfumery scent families"
                    >
                      {BUILDER_FAMILIES.map((family) => {
                        const isActive = activeFamilyId === family.id;
                        const { inc, exc } = getFamilySelectionCounts(family.id);
                        return (
                          <button
                            key={family.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveFamilyId(family.id)}
                            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap border px-3 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                              isActive
                                ? 'border-[#C9AB7A] bg-[#1C1713] font-medium text-[#F5EFE6]'
                                : 'border-[#261F18] bg-[#15120F] text-[#B8AC9E] hover:border-[#4E3F2E] hover:text-[#F5EFE6]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: family.color }}
                            />
                            <span>{family.label}</span>
                            {inc > 0 && (
                              <span className="tabular-nums text-[10px] text-[#D8BC8E]">
                                +{inc}
                              </span>
                            )}
                            {exc > 0 && (
                              <span className="tabular-nums text-[10px] text-[#DF8B7D]">
                                −{exc}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Active family header + whole-family toggle */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#241D17] pb-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: activeFamily.color }}
                          />
                          <h4 className="font-serif text-2xl font-normal text-[#F5EFE6]">
                            {activeFamily.label}
                          </h4>
                          <span className="text-xs text-[#7B7064] tabular-nums">
                            · {activeFamily.notes.length} notes
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#A69A8C]">
                          {activeFamily.tagline}
                        </p>
                      </div>

                      {(() => {
                        const famIncluded = includedFamilies.includes(activeFamily.id);
                        const famExcluded = dealbreakerFamilies.includes(activeFamily.id);
                        const activeForCurrentMode =
                          pickerMode === 'include' ? famIncluded : famExcluded;
                        return (
                          <button
                            type="button"
                            onClick={() => toggleFamily(activeFamily.id)}
                            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                              pickerMode === 'include'
                                ? famIncluded
                                  ? 'border-[#C9AB7A] bg-[#C9AB7A]/15 text-[#E8D2A6]'
                                  : 'border-[#3B3025] text-[#C8BEB0] hover:border-[#C9AB7A] hover:text-[#F5EFE6]'
                                : famExcluded
                                  ? 'border-[#9A4B3E] bg-[#6F332B]/35 text-[#F2CFC9]'
                                  : 'border-[#3B3025] text-[#C8BEB0] hover:border-[#9A4B3E] hover:text-[#F2CFC9]'
                            }`}
                          >
                            {pickerMode === 'include' ? (
                              <>
                                <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                                <span>
                                  {activeForCurrentMode
                                    ? `${activeFamily.label} family included`
                                    : `Include entire ${activeFamily.label} family`}
                                </span>
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" strokeWidth={1.8} />
                                <span>
                                  {activeForCurrentMode
                                    ? `${activeFamily.label} family excluded`
                                    : `Exclude entire ${activeFamily.label} family`}
                                </span>
                              </>
                            )}
                          </button>
                        );
                      })()}
                    </div>

                    {/* Individual notes grid for active family */}
                    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                      {activeFamily.notes.map((note) => {
                        const isInc = includedNotes.includes(note);
                        const isExc = dealbreakerNotes.includes(note);
                        return (
                          <button
                            key={note}
                            type="button"
                            onClick={() => toggleNote(note)}
                            aria-pressed={isInc || isExc}
                            className={`flex min-h-[40px] items-center justify-between gap-2 border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                              isInc
                                ? 'border-[#C9AB7A] bg-[#C9AB7A]/14 font-medium text-[#F5EFE6]'
                                : isExc
                                  ? 'border-[#8C4539] bg-[#5E2A23]/30 text-[#E5B8B0] line-through'
                                  : 'border-[#241D17] bg-[#15120F] text-[#C8BEB0] hover:border-[#4A3D2E] hover:text-[#F5EFE6]'
                            }`}
                          >
                            <span className="truncate">{note}</span>
                            {isInc && (
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-[#D8BC8E]"
                                strokeWidth={2}
                                aria-label="Included"
                              />
                            )}
                            {isExc && (
                              <X
                                className="h-3.5 w-3.5 shrink-0 text-[#DF8B7D]"
                                strokeWidth={2}
                                aria-label="Excluded"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Cross-family note search results */}
                {searchResults && (
                  <div className="mt-5">
                    <p className="mb-3 text-xs text-[#A69A8C]">
                      {searchResults.length === 0
                        ? `No notes found matching “${noteSearch.trim()}”.`
                        : `${searchResults.length} ${searchResults.length === 1 ? 'note' : 'notes'} matching “${noteSearch.trim()}” · clicking will ${
                            pickerMode === 'include' ? 'include' : 'exclude'
                          }`}
                    </p>
                    {searchResults.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                        {searchResults.map(({ note, familyLabel, color }) => {
                          const isInc = includedNotes.includes(note);
                          const isExc = dealbreakerNotes.includes(note);
                          return (
                            <button
                              key={`${familyLabel}-${note}`}
                              type="button"
                              onClick={() => toggleNote(note)}
                              className={`flex min-h-[44px] items-center justify-between gap-2 border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                                isInc
                                  ? 'border-[#C9AB7A] bg-[#C9AB7A]/14 font-medium text-[#F5EFE6]'
                                  : isExc
                                    ? 'border-[#8C4539] bg-[#5E2A23]/30 text-[#E5B8B0] line-through'
                                    : 'border-[#241D17] bg-[#15120F] text-[#C8BEB0] hover:border-[#4A3D2E] hover:text-[#F5EFE6]'
                              }`}
                            >
                              <span className="min-w-0">
                                <span className="block truncate">{note}</span>
                                <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#8E8275] no-underline">
                                  <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: color }}
                                  />
                                  {familyLabel}
                                </span>
                              </span>
                              {isInc && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-[#D8BC8E]" strokeWidth={2} />
                              )}
                              {isExc && (
                                <X className="h-3.5 w-3.5 shrink-0 text-[#DF8B7D]" strokeWidth={2} />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Selected picks & dealbreakers summary tray */}
                {(totalIncludedCount > 0 || totalDealbreakerCount > 0) && (
                  <div className="mt-7 space-y-4 border-t border-[#241D17] pt-5">
                    {totalIncludedCount > 0 && (
                      <div>
                        <p className="text-[11px] font-medium tracking-[0.12em] text-[#C9AB7A] uppercase">
                          Included ({totalIncludedCount})
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {includedFamilies.map((famId) => (
                            <button
                              key={`inc-fam-${famId}`}
                              type="button"
                              onClick={() =>
                                setIncludedFamilies((prev) => prev.filter((id) => id !== famId))
                              }
                              className="inline-flex items-center gap-1.5 border border-[#6E563B] bg-[#1C1713] px-2.5 py-1 text-xs text-[#E8D2A6] transition-colors hover:border-[#C9AB7A]"
                            >
                              <span>{FAMILY_BY_ID[famId].label} family</span>
                              <X className="h-3 w-3" />
                            </button>
                          ))}
                          {includedNotes.map((note) => (
                            <button
                              key={`inc-note-${note}`}
                              type="button"
                              onClick={() =>
                                setIncludedNotes((prev) => prev.filter((n) => n !== note))
                              }
                              className="inline-flex items-center gap-1.5 border border-[#4E3F2E] bg-[#181410] px-2.5 py-1 text-xs text-[#F5EFE6] transition-colors hover:border-[#C9AB7A]"
                            >
                              <span>{note}</span>
                              <X className="h-3 w-3 text-[#A69A8C]" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {totalDealbreakerCount > 0 && (
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-medium tracking-[0.12em] text-[#DF8B7D] uppercase">
                            Dealbreakers ({totalDealbreakerCount})
                          </p>
                          <button
                            type="button"
                            onClick={handleClearDealbreakers}
                            className="text-[11px] text-[#A69A8C] underline underline-offset-4 transition-colors hover:text-[#F5EFE6]"
                          >
                            Clear dealbreakers
                          </button>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {dealbreakerFamilies.map((famId) => (
                            <button
                              key={`exc-fam-${famId}`}
                              type="button"
                              onClick={() =>
                                setDealbreakerFamilies((prev) => prev.filter((id) => id !== famId))
                              }
                              className="inline-flex items-center gap-1.5 border border-[#7D3B32] bg-[#3E1D19]/60 px-2.5 py-1 text-xs text-[#F2CFC9] transition-colors hover:border-[#DF8B7D]"
                            >
                              <span className="line-through">{FAMILY_BY_ID[famId].label} family</span>
                              <X className="h-3 w-3" />
                            </button>
                          ))}
                          {dealbreakerNotes.map((note) => (
                            <button
                              key={`exc-note-${note}`}
                              type="button"
                              onClick={() =>
                                setDealbreakerNotes((prev) => prev.filter((n) => n !== note))
                              }
                              className="inline-flex items-center gap-1.5 border border-[#6F332B] bg-[#321815]/60 px-2.5 py-1 text-xs text-[#E8C1BA] transition-colors hover:border-[#DF8B7D]"
                            >
                              <span className="line-through">{note}</span>
                              <X className="h-3 w-3" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right column: Sticky bottle preview & Find My Match CTA */}
            <aside className="border border-[#2C241D] bg-[#15120F] p-6 lg:sticky lg:top-28">
              <div className="flex items-center justify-between text-[11px] tracking-[0.14em] text-[#A69A8C] uppercase">
                <span>Your blend</span>
                <span className="tabular-nums text-[#C9AB7A]">
                  {INTENSITY_OPTIONS.find((opt) => opt.id === intensity)?.label}
                </span>
              </div>

              <div className="my-6">
                <BlendingBottle
                  colors={liveBlendColors}
                  mode="idle"
                  fillRatio={
                    totalIncludedCount === 0
                      ? 0.14
                      : Math.min(0.76, 0.22 + totalIncludedCount * 0.08)
                  }
                  size="md"
                />
              </div>

              {/* Color swatches reflecting picked note blend */}
              <div className="flex items-center justify-center gap-2">
                {liveBlendColors.slice(0, 5).map((hex, i) => (
                  <span
                    key={`${hex}-${i}`}
                    aria-hidden="true"
                    className="h-2 w-6 transition-colors duration-300"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>

              <div className="mt-6 space-y-2 border-t border-[#241D17] pt-5 text-xs">
                <div className="flex items-center justify-between gap-2 text-[#C8BEB0]">
                  <span>Favorite notes &amp; families</span>
                  <span className="tabular-nums font-medium text-[#F5EFE6]">
                    {totalIncludedCount}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[#C8BEB0]">
                  <span>Excluded dealbreakers</span>
                  <span className="tabular-nums font-medium text-[#F5EFE6]">
                    {totalDealbreakerCount}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[#C8BEB0]">
                  <span>Eligible vault bottles</span>
                  <span
                    className={`tabular-nums font-medium ${
                      eligibleCount === 0 ? 'text-[#DF8B7D]' : 'text-[#D8BC8E]'
                    }`}
                  >
                    {eligibleCount} / {poolForGender.length}
                  </span>
                </div>
              </div>

              {excludedCount > 0 && eligibleCount > 0 && (
                <p className="mt-3 text-[11px] leading-relaxed text-[#8E8275]">
                  {excludedCount} {excludedCount === 1 ? 'bottle' : 'bottles'} will be strictly excluded because of your dealbreakers.
                </p>
              )}

              {eligibleCount === 0 && (
                <p className="mt-3 text-[11px] leading-relaxed text-[#E5B8B0]">
                  Your dealbreakers exclude every bottle right now. Remove one or two exclusions to unlock matches.
                </p>
              )}

              <button
                type="button"
                onClick={handleFindMatch}
                className="mt-6 inline-flex w-full items-center justify-center gap-3 bg-[#FAF7F2] px-6 py-4 text-sm font-medium text-[#1C1713] transition-colors hover:bg-[#EFE6D7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]"
              >
                <span>Find My Match</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
              </button>

              {totalIncludedCount === 0 && (
                <p className="mt-3 text-center text-[11px] text-[#8E8275]">
                  Tip: pick a few notes or families for a tighter match — or match by intensity alone.
                </p>
              )}
            </aside>
          </div>
        )}

        {/* PHASE 2: 2.5 SECOND BLENDING ANIMATION */}
        {phase === 'blending' && (
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-[480px] flex-col items-center justify-center py-14 text-center"
          >
            <BlendingBottle
              colors={liveBlendColors}
              mode="blending"
              size="lg"
            />

            <p className="mt-8 text-[11px] font-medium tracking-[0.2em] text-[#C9AB7A] uppercase">
              Composing your formula
            </p>

            <h3
              key={statusStep}
              className="match-fade-in mt-3 min-h-[2.5rem] max-w-lg font-serif text-3xl font-normal text-[#F5EFE6] sm:text-4xl"
            >
              {blendStatusMessages[statusStep] ?? blendStatusMessages[0]}
            </h3>

            {/* Smooth 2.5s linear progress indicator */}
            <div className="mt-7 h-[2px] w-64 overflow-hidden bg-[#2C241D]">
              <div className="blend-progress-bar h-full w-full bg-[#C9AB7A]" />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#8E8275]">
              {liveBlendColors.slice(0, 4).map((hex, i) => (
                <span
                  key={`blend-swatch-${hex}-${i}`}
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: hex }}
                />
              ))}
              <span className="ml-1">
                Checking {eligibleCount} eligible vault bottles
              </span>
            </div>
          </div>
        )}

        {/* PHASE 3: FADE-IN MATCH RESULT */}
        {phase === 'result' && matchResult && (
          <div className="match-fade-in mt-10">
            {matchResult.top ? (
              <>
                {/* Top Match Editorial Showcase */}
                <div className="grid grid-cols-1 border border-[#3B3025] bg-[#15120F] lg:grid-cols-[440px_minmax(0,1fr)]">
                  <div
                    className="relative aspect-[4/3] w-full cursor-pointer border-b border-[#241D17] lg:aspect-auto lg:min-h-[380px] lg:border-r lg:border-b-0"
                    style={{ backgroundColor: matchResult.top.item.cardBg }}
                    onClick={() => onExplore(matchResult.top!.item)}
                  >
                    <BottleArtwork item={matchResult.top.item} />
                    <div className="pointer-events-none absolute top-4 left-4 bg-[#0E0C0A]/90 px-3 py-1.5 text-xs font-medium text-[#D8BC8E] tabular-nums backdrop-blur-sm">
                      {matchResult.top.matchPercent}% match
                    </div>
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-10">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#C9AB7A]">
                        <span className="font-medium tracking-[0.16em] uppercase">
                          Closest vault match
                        </span>
                        {matchResult.top.usedFamilyFallback && (
                          <>
                            <span aria-hidden="true" className="text-[#5A4C3E]">·</span>
                            <span className="text-[#A69A8C]">Matched via similar scent family</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-3 font-serif text-4xl leading-[1.05] font-normal text-[#F5EFE6] sm:text-5xl">
                        {matchResult.top.item.name}
                      </h3>

                      <p className="mt-2 text-sm text-[#A69A8C]">
                        {matchResult.top.item.house}
                        <span aria-hidden="true" className="mx-2 text-[#5A4C3E]">·</span>
                        {matchResult.top.item.concentration}
                        <span aria-hidden="true" className="mx-2 text-[#5A4C3E]">·</span>
                        <span className="tabular-nums">{matchResult.top.item.sizeLabel}</span>
                        <span aria-hidden="true" className="mx-2 text-[#5A4C3E]">·</span>
                        <span>{matchResult.top.intensityLabel} wear</span>
                      </p>

                      <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#E6DDD0] sm:text-[15px]">
                        {matchResult.top.explanation}
                      </p>

                      {renderMatchNoteLine(matchResult.top.item)}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#241D17] pt-6">
                      <div>
                        <p className="text-[11px] tracking-[0.1em] text-[#8E8275] uppercase">
                          Vault price
                        </p>
                        <p className="mt-0.5 text-2xl font-semibold text-[#F5EFE6] tabular-nums">
                          ${matchResult.top.item.price}
                          {matchResult.top.item.retailCompare && (
                            <span className="ml-2 text-sm font-normal text-[#7B7064] line-through tabular-nums">
                              ${matchResult.top.item.retailCompare}
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onExplore(matchResult.top!.item)}
                          className="shrink-0 whitespace-nowrap border border-[#4E3F2E] px-5 py-3 text-xs font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
                        >
                          View note pyramid
                        </button>
                        <button
                          type="button"
                          disabled={matchResult.top.item.stock <= 0}
                          onClick={() => handleAddToCart(matchResult.top!.item)}
                          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-7 py-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A] ${
                            matchResult.top.item.stock <= 0
                              ? 'cursor-not-allowed border border-[#2C241D] text-[#7B7064]'
                              : addedFeedbackId === matchResult.top.item.id
                                ? 'bg-[#C9AB7A] text-[#0E0C0A]'
                                : 'bg-[#FAF7F2] text-[#1C1713] hover:bg-[#EFE6D7]'
                          }`}
                        >
                          {matchResult.top.item.stock <= 0 ? (
                            <span>Out of stock</span>
                          ) : addedFeedbackId === matchResult.top.item.id ? (
                            <>
                              <Check className="h-4 w-4" strokeWidth={2} />
                              <span>Added to Cart</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="h-4 w-4" strokeWidth={1.7} />
                              <span>Add to Cart</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dealbreaker guarantee & refine bar */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#8E8275]">
                  <span>
                    Matched strictly from your {matchResult.totalConsidered}-bottle vault
                    {matchResult.excludedCount > 0
                      ? ` · ${matchResult.excludedCount} excluded by your dealbreakers`
                      : ''}
                    {matchResult.usedGlobalFallback
                      ? ' · used closest scent family fallback'
                      : ''}
                  </span>

                  <button
                    type="button"
                    onClick={() => setPhase('configure')}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b border-[#C9AB7A] pb-0.5 text-xs font-medium text-[#F5EFE6] transition-opacity hover:opacity-75"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#C9AB7A]" strokeWidth={1.7} />
                    <span>Adjust notes &amp; re-blend</span>
                  </button>
                </div>

                {/* Two Runner-Up Options */}
                {matchResult.runnersUp.length > 0 && (
                  <div className="mt-10">
                    <h4 className="mb-4 font-serif text-2xl font-normal text-[#F5EFE6]">
                      Two close runner-ups
                    </h4>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {matchResult.runnersUp.map((runner, idx) =>
                        renderRunnerUpCard(runner, idx),
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Honest empty state when dealbreakers eliminate every bottle in the catalog */
              <div className="border border-[#4E3F2E] bg-[#15120F] px-6 py-16 text-center">
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#DF8B7D] uppercase">
                  Strict dealbreaker filter active
                </p>
                <h3 className="mt-3 font-serif text-3xl font-normal text-[#F5EFE6]">
                  Every bottle was excluded by your dealbreakers
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A69A8C]">
                  All {matchResult.excludedCount} bottles in {gender === 'all' ? 'the vault' : `our ${gender}'s collection`} contain at least one note or family you ruled out. We never recommend outside the catalog or bypass your exclusions.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearDealbreakers}
                    className="bg-[#FAF7F2] px-6 py-3 text-xs font-medium text-[#1C1713] transition-colors hover:bg-[#EFE6D7]"
                  >
                    Clear dealbreakers
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase('configure')}
                    className="border border-[#4E3F2E] px-6 py-3 text-xs font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A]"
                  >
                    Adjust picks
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
