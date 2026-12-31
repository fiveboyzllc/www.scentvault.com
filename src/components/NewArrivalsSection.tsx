import { useRef } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { LOW_STOCK_THRESHOLD, type FragranceItem } from '../data/catalog';
import type { OwnerSourcingEntry } from '../types';
import { BottleArtwork } from './BottleArtwork';
import { OwnerSourcingCard } from './OwnerSourcingCard';

interface NewArrivalsSectionProps {
  items: FragranceItem[];
  onViewAll: () => void;
  onQuickAdd: (item: FragranceItem) => void;
  onExplore: (item: FragranceItem) => void;
  onBuyNow: (item: FragranceItem) => void;
  ownerMode?: boolean;
  ownerSourcing?: Record<string, OwnerSourcingEntry>;
  updatingStockId?: string | null;
  onAdjustStock?: (item: FragranceItem, delta: number) => void;
}

export function NewArrivalsSection({
  items,
  onViewAll,
  onQuickAdd,
  onExplore,
  onBuyNow,
  ownerMode = false,
  ownerSourcing,
  updatingStockId = null,
  onAdjustStock,
}: NewArrivalsSectionProps) {
  const railRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.max(320, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section
      id="new-arrivals"
      aria-labelledby="new-arrivals-heading"
      className="border-b border-[#2A221B] bg-[#120F0C]"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10.5px] font-medium tracking-[0.2em] text-[#C9AB7A] uppercase">
              Just Added
            </p>
            <h2
              id="new-arrivals-heading"
              className="mt-1 font-serif text-3xl font-normal tracking-[-0.01em] text-[#F5EFE6] sm:text-4xl"
            >
              New Arrivals
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#A69A8C]">
              Every recently added men’s and women’s bottle — designer icons and Middle Eastern favorites.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label="Scroll new arrivals left"
                className="flex h-8 w-8 items-center justify-center border border-[#3E3226] bg-[#0E0C0A] text-[#E7DDD0] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label="Scroll new arrivals right"
                className="flex h-8 w-8 items-center justify-center border border-[#3E3226] bg-[#0E0C0A] text-[#E7DDD0] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex shrink-0 items-center gap-1.5 border border-[#4E3F2E] px-3.5 py-2 text-[11.5px] font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
            >
              <span>View all {items.length} new</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-color:#3E3226_transparent] [scrollbar-width:thin] sm:gap-5"
        >
          {items.map((item) => {
            const isOutOfStock = item.stock <= 0;
            const isLowStock = item.stock > 0 && item.stock <= LOW_STOCK_THRESHOLD;

            return (
              <article
                key={item.id}
                className="group flex w-[188px] shrink-0 snap-start flex-col sm:w-[216px] lg:w-[232px]"
              >
                <div
                  className="relative aspect-square w-full overflow-hidden border border-[#2C241D] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:border-[#C9AB7A]/50"
                  style={{ backgroundColor: item.cardBg }}
                >
                  <button
                    type="button"
                    onClick={() => onExplore(item)}
                    className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]"
                    aria-label={`Explore notes for ${item.fullName}`}
                  >
                    <BottleArtwork item={item} />
                  </button>

                  <span className="pointer-events-none absolute top-2.5 left-2.5 text-[8.5px] font-semibold tracking-[0.16em] text-[#5C4934] uppercase">
                    New
                  </span>

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAdd(item);
                    }}
                    aria-label={isOutOfStock ? `${item.name} is out of stock` : `Add ${item.name} to bag`}
                    title={isOutOfStock ? 'Out of stock' : 'Add to bag'}
                    className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#2A221B]/20 bg-[#15120F] text-[#F5EFE6] shadow-md transition-all duration-200 hover:bg-[#C9AB7A] hover:text-[#120F0C] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </div>

                <div className="mt-2.5 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[9.5px] font-medium tracking-[0.1em] text-[#C9AB7A] uppercase">
                      {item.house}
                    </p>
                    <span className="shrink-0 text-[9px] tracking-[0.08em] text-[#7F7468] uppercase">
                      {item.gender === 'women' ? 'Women' : 'Men'}
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-baseline justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onExplore(item)}
                      className="text-left font-serif text-[17px] leading-snug font-normal text-[#F5EFE6] transition-opacity hover:opacity-80"
                    >
                      {item.name}
                    </button>
                    <span className="shrink-0 text-[13px] font-medium tabular-nums text-[#F5EFE6]">
                      ${item.price}
                    </span>
                  </div>

                  <p className="mt-0.5 truncate text-[10.5px] text-[#8A7F73]">
                    {item.concentration} · {item.sizeLabel}
                  </p>

                  {isOutOfStock ? (
                    <p className="mt-1.5 text-[11px] font-semibold text-[#FF6B6B]">
                      Out of stock
                    </p>
                  ) : isLowStock ? (
                    <p className="mt-1.5 text-[11px] font-semibold text-[#FF6B6B]">
                      Low stock — buy soon! ({item.stock} left)
                    </p>
                  ) : ownerMode ? (
                    <p className="mt-1.5 text-[11px] font-medium text-[#C9AB7A]">
                      In stock: {item.stock}
                    </p>
                  ) : null}

                  {ownerMode && onAdjustStock && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between gap-1 border border-[#4E3E2E] bg-[#16120E] px-1.5 py-1">
                        <button
                          type="button"
                          disabled={updatingStockId === item.id || item.stock <= 0}
                          onClick={() => onAdjustStock(item, -1)}
                          aria-label={`Remove 1 ${item.name} from stock`}
                          className="flex h-6 w-6 items-center justify-center border border-[#3E3226] bg-[#0E0C0A] text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Minus className="h-3 w-3" strokeWidth={1.8} />
                        </button>
                        <span className="min-w-[1.8rem] text-center text-[11px] font-semibold tabular-nums text-[#F5EFE6]">
                          {item.stock}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={updatingStockId === item.id}
                            onClick={() => onAdjustStock(item, 1)}
                            aria-label={`Add 1 ${item.name} to stock`}
                            className="flex h-6 w-6 items-center justify-center border border-[#3E3226] bg-[#0E0C0A] text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Plus className="h-3 w-3" strokeWidth={1.8} />
                          </button>
                          <button
                            type="button"
                            disabled={updatingStockId === item.id}
                            onClick={() => onAdjustStock(item, 5)}
                            aria-label={`Add 5 ${item.name} to stock`}
                            className="flex h-6 items-center justify-center border border-[#5A4733] bg-[#211B15] px-1.5 text-[10px] font-semibold text-[#C9AB7A] transition-colors hover:border-[#C9AB7A] hover:bg-[#2B231B] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            +5
                          </button>
                        </div>
                      </div>

                      {ownerSourcing?.[item.id] && (
                        <OwnerSourcingCard
                          sourcing={ownerSourcing[item.id]}
                          sellPrice={item.price}
                        />
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-2.5">
                    <div className="flex items-center justify-between gap-2 border-t border-[#2A221B] pt-2">
                      <button
                        type="button"
                        onClick={() => onExplore(item)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#D8CEC0] transition-colors hover:text-[#C9AB7A]"
                      >
                        <span>Notes</span>
                        <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                      </button>
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => onBuyNow(item)}
                        className="shrink-0 whitespace-nowrap bg-[#F5EFE6] px-3 py-1 text-[11px] font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A] disabled:cursor-not-allowed disabled:bg-[#3A3129] disabled:text-[#8E8275]"
                      >
                        {isOutOfStock ? 'Sold out' : 'Buy'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
