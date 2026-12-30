import { useState, type MouseEvent } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/catalog';

interface HeroProps {
  onDiscoverClick: () => void;
}

export function Hero({ onDiscoverClick }: HeroProps) {
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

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

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative isolate min-h-[540px] w-full overflow-hidden bg-[#1D130D] sm:min-h-[600px] lg:min-h-[650px]"
    >
      {/* Background campaign image with optional ambient drift & pointer parallax */}
      <div
        className="absolute inset-0 -z-20 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          transform: motionEnabled
            ? `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`
            : 'scale(1.0)',
        }}
      >
        <img
          src={HERO_IMAGE_URL}
          alt="French Avenue Liquid Brun cologne bottle on dark stone beside sliced orange, twisted peel, vanilla orchid, vanilla pods, cinnamon sticks, and sculptural driftwood"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover object-right ${motionEnabled ? 'hero-drift' : ''}`}
        />
      </div>

      {/* Measured contrast scrim so serif headline stays ultra-legible */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#160E09]/92 via-[#1A110B]/68 to-[#160E09]/15"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#160E09]/65 via-transparent to-[#160E09]/25"
      />

      {/* Subtle atmospheric golden scent glow & drifting botanical motes */}
      {motionEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="scent-aura absolute right-[18%] bottom-[16%] h-72 w-72 rounded-full bg-[#D8AA68]/20 blur-3xl" />
          <svg
            viewBox="0 0 120 120"
            className="ingredient-float-a absolute top-[22%] right-[11%] h-16 w-16 text-[#E4C796]/30"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
          >
            <path d="M60 18 C72 42 74 78 60 102 C46 78 48 42 60 18 Z" />
            <line x1="60" y1="22" x2="60" y2="98" />
            <line x1="60" y1="45" x2="48" y2="36" />
            <line x1="60" y1="58" x2="72" y2="48" />
            <line x1="60" y1="72" x2="49" y2="62" />
          </svg>
          <div
            className="ingredient-float-b absolute right-[30%] bottom-[28%] h-2 w-2 rounded-full bg-[#F0D4A2]/50"
            style={{ animationDelay: '0.6s' }}
          />
          <div
            className="ingredient-float-a absolute right-[24%] top-[34%] h-1.5 w-1.5 rounded-full bg-[#E6C38A]/45"
            style={{ animationDelay: '1.8s' }}
          />
          <div
            className="ingredient-float-b absolute right-[15%] bottom-[42%] h-2 w-2 rounded-full bg-[#F4D9AE]/35"
            style={{ animationDelay: '3.1s' }}
          />
        </div>
      )}

      {/* Hero content */}
      <div className="mx-auto flex min-h-[540px] max-w-[1440px] flex-col justify-between px-5 py-12 sm:min-h-[600px] sm:px-10 sm:py-16 lg:min-h-[650px]">
        <div className="my-auto max-w-xl pt-4 pb-8">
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
          </div>
        </div>

        {/* Bottom editorial strip + gentle motion toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#FAF7F2]/15 pt-5 text-[11px] tracking-[0.18em] text-[#DFD3C1]/85 uppercase">
          <span>A curated collection · Everyday luxury</span>

          <div className="flex items-center gap-5">
            <span className="hidden sm:inline">Blood orange · Vanilla · Cinnamon · Woods</span>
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
