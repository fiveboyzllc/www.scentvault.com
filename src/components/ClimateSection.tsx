import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CloudSnow,
  Frown,
  MapPin,
  Meh,
  Search,
  ShoppingBag,
  Smile,
  Sun,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import type { FragranceItem } from '../data/catalog';
import {
  CLIMATE_LOCATIONS,
  evaluateClimateMatch,
  fToC,
  getTempBand,
  getTempBandMeta,
} from '../data/climateLab';
import { ClimateScene } from './ClimateScene';

interface ClimateSectionProps {
  catalog: FragranceItem[];
  onQuickAdd: (item: FragranceItem) => void;
  onExplore: (item: FragranceItem) => void;
}

export function ClimateSection({
  catalog,
  onQuickAdd,
  onExplore,
}: ClimateSectionProps) {
  const defaultCountry = CLIMATE_LOCATIONS[0];
  const defaultState = defaultCountry.states[1]; // Florida
  const defaultCity = defaultState.cities[0]; // Miami

  const [countryName, setCountryName] = useState(defaultCountry.name);
  const [stateName, setStateName] = useState(defaultState.name);
  const [cityName, setCityName] = useState(defaultCity.name);
  const [tempF, setTempF] = useState(88);
  const [unit, setUnit] = useState<'F' | 'C'>('F');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => {
    return (
      catalog.find((f) => f.id === 'rasasi-hawas')?.id ??
      catalog[0]?.id ??
      ''
    );
  });

  // Generated snapshot state so clicking "Generate Preview" visibly animates each new forecast
  const [generating, setGenerating] = useState(false);
  const [previewState, setPreviewState] = useState({
    id: selectedId,
    tempF: 88,
    cityLabel: `${defaultCity.name}, ${defaultState.name}`,
  });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const currentCountry = useMemo(
    () =>
      CLIMATE_LOCATIONS.find((c) => c.name === countryName) ??
      CLIMATE_LOCATIONS[0],
    [countryName],
  );
  const currentState = useMemo(
    () =>
      currentCountry.states.find((s) => s.name === stateName) ??
      currentCountry.states[0],
    [currentCountry, stateName],
  );

  const selectedItem = useMemo(
    () => catalog.find((f) => f.id === selectedId) ?? catalog[0] ?? null,
    [catalog, selectedId],
  );

  const previewItem = useMemo(
    () => catalog.find((f) => f.id === previewState.id) ?? selectedItem,
    [catalog, previewState.id, selectedItem],
  );

  const evaluation = useMemo(() => {
    if (!previewItem) return null;
    return evaluateClimateMatch(
      previewItem,
      previewState.tempF,
      previewState.cityLabel,
      catalog,
    );
  }, [previewItem, previewState, catalog]);

  const draftBand = getTempBand(tempF);
  const draftBandMeta = getTempBandMeta(draftBand);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? catalog.filter((item) => {
          const hay = [
            item.name,
            item.fullName,
            item.house,
            item.family,
            item.gender,
            ...item.featuredNotes,
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        })
      : catalog.slice(0, 14);
    return list.slice(0, 18);
  }, [catalog, searchQuery]);

  const formatTemp = (f: number) => (unit === 'F' ? `${f}°F` : `${fToC(f)}°C`);

  const handleCountryChange = (nextCountryName: string) => {
    setCountryName(nextCountryName);
    const nextCountry =
      CLIMATE_LOCATIONS.find((c) => c.name === nextCountryName) ??
      CLIMATE_LOCATIONS[0];
    const nextState = nextCountry.states[0];
    const nextCity = nextState.cities[0];
    setStateName(nextState.name);
    setCityName(nextCity.name);
    setTempF(nextCity.typicalTempF);
  };

  const handleStateChange = (nextStateName: string) => {
    setStateName(nextStateName);
    const nextState =
      currentCountry.states.find((s) => s.name === nextStateName) ??
      currentCountry.states[0];
    const nextCity = nextState.cities[0];
    setCityName(nextCity.name);
    setTempF(nextCity.typicalTempF);
  };

  const handleCityChange = (nextCityName: string) => {
    setCityName(nextCityName);
    const cityObj = currentState.cities.find((c) => c.name === nextCityName);
    if (cityObj) setTempF(cityObj.typicalTempF);
  };

  const triggerGenerate = (
    overrideId?: string,
    overrideTempF?: number,
    overrideCityLabel?: string,
  ) => {
    const targetId = overrideId ?? selectedId;
    const targetTemp = overrideTempF ?? tempF;
    const targetCity =
      overrideCityLabel ?? `${cityName}, ${stateName}`;

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setGenerating(true);

    timerRef.current = window.setTimeout(() => {
      setPreviewState({
        id: targetId,
        tempF: targetTemp,
        cityLabel: targetCity,
      });
      setGenerating(false);
    }, 1150);
  };

  const applyQuickDemo = (demo: 'fruity-snow' | 'beach-chair' | 'jacket-cool' | 'women-warm') => {
    if (demo === 'fruity-snow') {
      const fruity =
        catalog.find((f) => f.id === 'rasasi-hawas') ??
        catalog.find((f) => f.id === 'nautica-voyage') ??
        catalog[0];
      if (!fruity) return;
      setCountryName('United States');
      setStateName('Colorado');
      setCityName('Aspen');
      setTempF(22);
      setSelectedId(fruity.id);
      triggerGenerate(fruity.id, 22, 'Aspen, Colorado');
    } else if (demo === 'beach-chair') {
      const fruity =
        catalog.find((f) => f.id === 'jpg-le-beau-paradise-garden') ??
        catalog.find((f) => f.id === 'rasasi-hawas') ??
        catalog[0];
      if (!fruity) return;
      setCountryName('United States');
      setStateName('Florida');
      setCityName('Miami');
      setTempF(91);
      setSelectedId(fruity.id);
      triggerGenerate(fruity.id, 91, 'Miami, Florida');
    } else if (demo === 'jacket-cool') {
      const cozy =
        catalog.find((f) => f.id === 'dior-sauvage-edp') ??
        catalog.find((f) => f.id === 'lattafa-asad') ??
        catalog[0];
      if (!cozy) return;
      setCountryName('United States');
      setStateName('New York');
      setCityName('New York City');
      setTempF(48);
      setSelectedId(cozy.id);
      triggerGenerate(cozy.id, 48, 'New York City, New York');
    } else {
      const womans =
        catalog.find((f) => f.gender === 'women') ?? catalog[0];
      if (!womans) return;
      setCountryName('United States');
      setStateName('California');
      setCityName('Los Angeles');
      setTempF(74);
      setSelectedId(womans.id);
      triggerGenerate(womans.id, 74, 'Los Angeles, California');
    }
  };

  if (!previewItem || !evaluation) return null;

  return (
    <section
      id="climate"
      aria-labelledby="climate-heading"
      className="border-t border-[#261F18] bg-[#0E0C0A] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Heading */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#C9AB7A] uppercase">
              Climate Studio
            </p>
            <h2
              id="climate-heading"
              className="mt-2 font-serif text-4xl font-normal tracking-tight text-[#F5EFE6] sm:text-5xl"
            >
              Dress your fragrance for today’s weather.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A69A8C] sm:text-base">
              Pick your country, state, city, and temperature to see how any men’s or women’s bottle reacts — from beach chairs in heatwaves to snowmen in freezing weather — and whether it’s actually the right call.
            </p>
          </div>

          <div className="inline-flex shrink-0 border border-[#322820] bg-[#15110E] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setUnit('F')}
              className={`px-3.5 py-1.5 font-medium transition-colors ${
                unit === 'F' ? 'bg-[#C9AB7A] text-[#0E0C0A]' : 'text-[#A69A8C]'
              }`}
            >
              °F
            </button>
            <button
              type="button"
              onClick={() => setUnit('C')}
              className={`px-3.5 py-1.5 font-medium transition-colors ${
                unit === 'C' ? 'bg-[#C9AB7A] text-[#0E0C0A]' : 'text-[#A69A8C]'
              }`}
            >
              °C
            </button>
          </div>
        </div>

        {/* Quick try chips */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5 border-b border-[#241D17] pb-6">
          <span className="mr-1 text-[11px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
            Try a scene:
          </span>
          <button
            type="button"
            onClick={() => applyQuickDemo('fruity-snow')}
            className="inline-flex items-center gap-1.5 border border-[#2F261E] bg-[#16120F] px-3.5 py-1.5 text-xs text-[#D8CFC2] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
          >
            <CloudSnow className="h-3.5 w-3.5 text-[#88C6F2]" strokeWidth={1.6} />
            <span>Fruity in Snow (Sad face)</span>
          </button>
          <button
            type="button"
            onClick={() => applyQuickDemo('beach-chair')}
            className="inline-flex items-center gap-1.5 border border-[#2F261E] bg-[#16120F] px-3.5 py-1.5 text-xs text-[#D8CFC2] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
          >
            <Sun className="h-3.5 w-3.5 text-[#F5B951]" strokeWidth={1.6} />
            <span>Hot Beach Chair</span>
          </button>
          <button
            type="button"
            onClick={() => applyQuickDemo('jacket-cool')}
            className="inline-flex items-center gap-1.5 border border-[#2F261E] bg-[#16120F] px-3.5 py-1.5 text-xs text-[#D8CFC2] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
          >
            <Wind className="h-3.5 w-3.5 text-[#C9AB7A]" strokeWidth={1.6} />
            <span>Mild Cold Jacket</span>
          </button>
          <button
            type="button"
            onClick={() => applyQuickDemo('women-warm')}
            className="inline-flex items-center gap-1.5 border border-[#2F261E] bg-[#16120F] px-3.5 py-1.5 text-xs text-[#D8CFC2] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
          >
            <Thermometer className="h-3.5 w-3.5 text-[#E88473]" strokeWidth={1.6} />
            <span>Women’s Warm Outfit</span>
          </button>
        </div>

        {/* Workspace Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
          {/* Left: Location, Temp Slider & Bottle Selector */}
          <div className="flex flex-col gap-6">
            <div className="border border-[#2C241D] bg-[#14100D] p-5">
              <div className="flex items-center gap-2 text-[#C9AB7A]">
                <MapPin className="h-4 w-4" strokeWidth={1.6} />
                <h3 className="font-serif text-xl font-normal text-[#F5EFE6]">
                  1. Location &amp; temperature
                </h3>
              </div>

              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-medium tracking-[0.1em] text-[#8E8275] uppercase">
                    Country
                  </span>
                  <select
                    value={countryName}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="w-full border border-[#322820] bg-[#0E0C0A] px-3 py-2.5 text-sm text-[#F5EFE6] focus:border-[#C9AB7A] focus:outline-none"
                  >
                    {CLIMATE_LOCATIONS.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium tracking-[0.1em] text-[#8E8275] uppercase">
                      State / Region
                    </span>
                    <select
                      value={stateName}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full border border-[#322820] bg-[#0E0C0A] px-3 py-2.5 text-sm text-[#F5EFE6] focus:border-[#C9AB7A] focus:outline-none"
                    >
                      {currentCountry.states.map((s) => (
                        <option key={s.name} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium tracking-[0.1em] text-[#8E8275] uppercase">
                      City
                    </span>
                    <select
                      value={cityName}
                      onChange={(e) => handleCityChange(e.target.value)}
                      className="w-full border border-[#322820] bg-[#0E0C0A] px-3 py-2.5 text-sm text-[#F5EFE6] focus:border-[#C9AB7A] focus:outline-none"
                    >
                      {currentState.cities.map((ct) => (
                        <option key={ct.name} value={ct.name}>
                          {ct.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Temperature slider */}
                <div className="border-t border-[#241D17] pt-4">
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-[11px] font-medium tracking-[0.1em] text-[#8E8275] uppercase">
                      Temperature
                    </span>
                    <span className="text-lg font-semibold text-[#D8BC8E] tabular-nums">
                      {formatTemp(tempF)} · {draftBandMeta.label}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={110}
                    value={tempF}
                    onChange={(e) => setTempF(Number(e.target.value))}
                    aria-label="Select temperature"
                    className="w-full accent-[#C9AB7A]"
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-[#7D7266] tabular-nums">
                    <span>Snow ({formatTemp(0)})</span>
                    <span>Jacket ({formatTemp(48)})</span>
                    <span>Tank ({formatTemp(72)})</span>
                    <span>Beach ({formatTemp(100)})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fragrance Selector */}
            <div className="border border-[#2C241D] bg-[#14100D] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-normal text-[#F5EFE6]">
                  2. Pick a fragrance
                </h3>
                {selectedItem && (
                  <span className="text-[11px] text-[#C9AB7A]">
                    {selectedItem.gender === 'women' ? 'Women' : 'Men'}
                  </span>
                )}
              </div>

              <div className="relative mt-3">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8E8275]"
                  strokeWidth={1.6}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fragrances (e.g. Hawas, Khamrah, Yara)…"
                  className="w-full border border-[#322820] bg-[#0E0C0A] py-2.5 pr-8 pl-9 text-sm text-[#F5EFE6] placeholder:text-[#6E6358] focus:border-[#C9AB7A] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#8E8275] hover:text-[#F5EFE6]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-3 max-h-[200px] space-y-1.5 overflow-y-auto pr-1">
                {filteredCatalog.map((item) => {
                  const active = item.id === selectedId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`flex w-full items-center gap-3 border px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#C9AB7A] bg-[#1F1914]'
                          : 'border-[#241D17] bg-[#0E0C0A]/70 hover:border-[#3D3125]'
                      }`}
                    >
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
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[#F5EFE6]">
                          {item.name}
                        </p>
                        <p className="truncate text-[11px] text-[#8E8275]">
                          {item.house} · {item.family} · {item.gender === 'women' ? 'Women' : 'Men'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={generating || !selectedItem}
                onClick={() => triggerGenerate()}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#FAF7F2] px-6 py-3.5 text-sm font-medium text-[#1C1713] transition-colors hover:bg-[#EFE6D7] disabled:opacity-45"
              >
                <Thermometer className="h-4 w-4" strokeWidth={1.7} />
                <span>{generating ? 'Generating preview…' : 'Generate Climate Preview'}</span>
              </button>
            </div>
          </div>

          {/* Right: Animated Climate Scene + Verdict & Advice */}
          <div className="flex flex-col gap-6">
            <ClimateScene
              item={previewItem}
              band={evaluation.band}
              mood={evaluation.mood}
              tempDisplay={formatTemp(previewState.tempF)}
              locationLabel={previewState.cityLabel}
              generating={generating}
            />

            {/* Verdict & Explanation Card */}
            <div
              className={`border p-5 sm:p-7 ${
                evaluation.mood === 'sad'
                  ? 'border-[#7E3A36] bg-[#1A1110]'
                  : evaluation.mood === 'happy'
                    ? 'border-[#4A5B3E] bg-[#121611]'
                    : 'border-[#4A3D2E] bg-[#15120F]'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  {evaluation.mood === 'sad' ? (
                    <Frown className="mt-0.5 h-6 w-6 shrink-0 text-[#FF8C86]" strokeWidth={1.7} />
                  ) : evaluation.mood === 'happy' ? (
                    <Smile className="mt-0.5 h-6 w-6 shrink-0 text-[#9AD38A]" strokeWidth={1.7} />
                  ) : (
                    <Meh className="mt-0.5 h-6 w-6 shrink-0 text-[#E1C48D]" strokeWidth={1.7} />
                  )}
                  <div>
                    <p
                      className={`text-[11px] font-medium tracking-[0.14em] uppercase ${
                        evaluation.mood === 'sad'
                          ? 'text-[#FF8C86]'
                          : evaluation.mood === 'happy'
                            ? 'text-[#9AD38A]'
                            : 'text-[#E1C48D]'
                      }`}
                    >
                      {evaluation.mood === 'sad'
                        ? 'Bad weather match'
                        : evaluation.mood === 'happy'
                          ? 'Ideal weather match'
                          : 'Use with caution'}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-normal text-[#F5EFE6] sm:text-3xl">
                      {evaluation.headline}
                    </h3>
                  </div>
                </div>

                <div className="shrink-0 tabular-nums sm:text-right">
                  <p className="text-[10px] font-medium tracking-[0.12em] text-[#8E8275] uppercase">
                    Fit score
                  </p>
                  <p className="text-3xl font-semibold text-[#F5EFE6]">
                    {evaluation.matchScore}%
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#E3DBD0]">
                {evaluation.whyText}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[10px] font-medium tracking-[0.12em] text-[#C9AB7A] uppercase">
                    When you should wear it
                  </span>
                  <p className="mt-1 text-sm text-[#F5EFE6]">{evaluation.whenToWearText}</p>
                </div>
                <div>
                  <span className="text-[10px] font-medium tracking-[0.12em] text-[#C9AB7A] uppercase">
                    Suggested sprays today
                  </span>
                  <p className="mt-1 text-sm text-[#F5EFE6]">{evaluation.recommendedSprays}</p>
                </div>
              </div>

              {/* Better in-vault picks for this weather */}
              {evaluation.alternatives.length > 0 && (
                <div className="mt-6 border-t border-white/[0.08] pt-5">
                  <p className="mb-3 text-[11px] font-medium tracking-[0.12em] text-[#C9AB7A] uppercase">
                    Better picks for {formatTemp(previewState.tempF)} in {previewState.cityLabel}
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {evaluation.alternatives.map((alt) => (
                      <div
                        key={alt.id}
                        className="flex items-center justify-between gap-3 border border-[#2D241C] bg-[#0F0C0A] p-3"
                      >
                        <button
                          type="button"
                          onClick={() => onExplore(alt)}
                          className="flex min-w-0 items-center gap-2.5 text-left"
                        >
                          <div
                            className="h-11 w-9 shrink-0 overflow-hidden border border-[#2A221B]"
                            style={{ backgroundColor: alt.cardBg }}
                          >
                            <img
                              src={alt.imageUrl}
                              alt={alt.fullName}
                              className="h-full w-full object-contain p-0.5 mix-blend-multiply"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#F5EFE6] hover:text-[#C9AB7A]">
                              {alt.name}
                            </p>
                            <p className="truncate text-[11px] text-[#8E8275]">
                              {alt.house} · ${alt.price}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(alt)}
                          className="inline-flex shrink-0 items-center gap-1 border border-[#4E3F2E] px-2.5 py-1.5 text-[11px] font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
                        >
                          <ShoppingBag className="h-3 w-3" strokeWidth={1.6} />
                          <span>Add</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
