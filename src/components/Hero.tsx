import { useEffect, useState, type MouseEvent } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/catalog';

interface HeroProps {
  onDiscoverClick: () => void;
  onBuildClick: () => void;
  revealReady?: boolean;
}

const SLIDE_INTERVAL_MS = 6500;

export function Hero({ onDiscoverClick, onBuildClick, revealReady = true }: HeroProps) {
  const [motionEnabled, setMotionEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!motionEnabled) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [motionEnabled]);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (!motionEnabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      x: Math.round(relX * -14 * 10) / 10,
      y: Math.round(relY * -10 * 10) / 10,
    });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  const activeSlide = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0];

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative isolate min-h-[540px] w-full overflow-hidden bg-[#1D130D] sm:min-h-[600px] lg:min-h-[650px]"
    >
      {/* Cross-fading dark campaign slides with optional ambient drift & pointer parallax */}
      <div
        className="absolute inset-0 -z-20 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          transform: motionEnabled
            ? `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`
            : 'scale(1.0)',
        }}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {!failedSlides[slide.id] ? (
                <img
                  src={slide.imageUrl}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))
                  }
                  className={`h-full w-full object-cover ${
                    slide.objectPositionClass ?? 'object-right'
                  } ${motionEnabled && isActive ? 'hero-drift' : ''}`}
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#241810] via-[#19100A] to-[#0E0906]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Measured contrast scrim so serif headline stays ultra-legible across all slides */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#140D08]/94 via-[#1A110B]/65 to-[#140D08]/12"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#140D08]/72 via-transparent to-[#140D08]/28"
      />

      {/* Subtle atmospheric golden scent glow */}
      {motionEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="scent-aura absolute right-[18%] bottom-[16%] h-72 w-72 rounded-full bg-[#D8AA68]/16 blur-3xl" />
        </div>
      )}

      {/* Hero content */}
      <div className="mx-auto flex min-h-[540px] max-w-[1440px] flex-col justify-between px-5 py-12 sm:min-h-[600px] sm:px-10 sm:py-16 lg:min-h-[650px]">
        <div
          className={`my-auto max-w-xl pt-4 pb-8 transition-opacity duration-700 ${
            revealReady ? 'hero-reveal-up opacity-100' : 'opacity-0'
          }`}
        >
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#D7BA8B] uppercase">
            Open the vault · Find your signature
          </p>

          <h1
            className="mt-5 font-serif text-[clamp(3rem,5.8vw,5.15rem)] leading-[0.98] font-normal tracking-[-0.01em] text-[#FAF7F2]"
            style={{ textWrap: 'balance' }}
          >
            Not just a scent.
            <br />
            A <span className="italic text-[#D8BC8E]">feeling.</span>
          </h1>

          <p className="mt-6 max-w-md text-[15px] leading-[1.68] text-[#EDE5D8]/90 sm:text-base">
            Warm vanilla. Fresh citrus. Deep woods. Discover fragrances that stay with you — without the luxury markup.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onDiscoverClick}
              className="group inline-flex items-center gap-6 bg-[#FAF7F2] px-7 py-4 text-sm font-medium text-[#231B15] transition-colors duration-200 hover:bg-[#EFE6D7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BC8E]"
            >
              <span>Discover your scent</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.6}
              />
            </button>
            <button
              type="button"
              onClick={onBuildClick}
              className="inline-flex items-center gap-2 border border-[#FAF7F2]/35 bg-[#140D08]/45 px-6 py-4 text-sm font-medium text-[#FAF7F2] backdrop-blur-sm transition-colors duration-200 hover:border-[#D8BC8E] hover:text-[#D8BC8E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BC8E]"
            >
              <span>Build your scent</span>
            </button>
          </div>
        </div>

        {/* Bottom editorial strip + slide selectors + gentle motion toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#FAF7F2]/15 pt-5 text-[11px] tracking-[0.18em] text-[#DFD3C1]/85 uppercase">
          <div className="flex items-center gap-4">
            <span>A curated collection · Everyday luxury</span>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured hero scenes">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show scene ${idx + 1}: ${slide.notesLabel}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-0.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BC8E] ${
                      isActive ? 'w-7 bg-[#D8BC8E]' : 'w-3.5 bg-[#FAF7F2]/30 hover:bg-[#FAF7F2]/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-5">
            <span className="hidden transition-opacity duration-500 sm:inline">
              {activeSlide.notesLabel}
            </span>
            <button
              type="button"
              onClick={() => setMotionEnabled((prev) => !prev)}
              className="inline-flex items-center gap-1.5 border border-[#FAF7F2]/25 px-3 py-1 text-[10px] tracking-[0.16em] text-[#FAF7F2] uppercase transition-colors hover:border-[#D8BC8E] hover:text-[#D8BC8E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BC8E]"
              aria-pressed={!motionEnabled}
            >
              {motionEnabled ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Still</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>Motion</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
