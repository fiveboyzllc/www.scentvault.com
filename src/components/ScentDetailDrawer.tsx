import { useEffect, useMemo, useState } from 'react';
import { Wind, X } from 'lucide-react';
import { LOW_STOCK_THRESHOLD, type FragranceItem } from '../data/catalog';
import { getAtomizerProfile } from '../data/atomizers';
import { BottleArtwork } from './BottleArtwork';

interface ScentDetailDrawerProps {
  item: FragranceItem | null;
  onClose: () => void;
  onAddToBag: (item: FragranceItem, sizeMl: number) => void;
  onBuyNow: (item: FragranceItem, sizeMl: number) => void;
  onCheckAtomizer: (item: FragranceItem) => void;
  suspended?: boolean;
}

function StrengthScale({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="text-[#A69A8C]">{label}</span>
        <span className="tabular-nums font-medium text-[#F5EFE6]">
          {value >= 5 ? 'Intense' : value >= 4 ? 'Strong' : 'Moderate'}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={`h-1.5 ${step <= value ? 'bg-[#C9AB7A]' : 'bg-[#2C241D]'}`}
          />
        ))}
      </div>
    </div>
  );
}

export function ScentDetailDrawer({
  item,
  onClose,
  onAddToBag,
  onBuyNow,
  onCheckAtomizer,
  suspended = false,
}: ScentDetailDrawerProps) {
  const [selectedSize, setSelectedSize] = useState<number>(item?.sizeMl ?? 100);
  const atomizer = useMemo(() => (item ? getAtomizerProfile(item) : null), [item]);

  useEffect(() => {
    if (item) {
      setSelectedSize(item.sizeMl);
    }
  }, [item]);

  useEffect(() => {
    if (!item || suspended) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, suspended, onClose]);

  if (!item) return null;

  const activeVariant =
    item.variants.find((v) => v.sizeMl === selectedSize) ?? item.variants[0];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.fullName} details`}
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-[#2C241D] bg-[#14110E] shadow-2xl">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2A221B] bg-[#14110E]/95 px-6 py-4 backdrop-blur-sm">
          <span className="text-[11px] font-medium tracking-[0.16em] text-[#C9AB7A] uppercase">
            {item.kicker}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fragrance details"
            className="p-1.5 text-[#A69A8C] transition-colors hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Bottle showcase */}
        <div
          className="relative mx-6 mt-6 aspect-[4/3] overflow-hidden border border-[#2C241D]"
          style={{ backgroundColor: item.cardBg }}
        >
          <BottleArtwork item={item} />
        </div>

        {/* Check Atomizer trigger */}
        {atomizer && (
          <div className="mx-6 mt-3">
            <button
              type="button"
              onClick={() => onCheckAtomizer(item)}
              className="flex w-full items-center justify-between gap-3 border border-[#3B3025] bg-[#191511] px-4 py-3 text-left transition-colors hover:border-[#C9AB7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#F5EFE6]">
                  Check Atomizer
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#A69A8C]">
                  {atomizer.sprayPatternTag} · ~{atomizer.mlPerSpray.toFixed(2)} ml/push · {atomizer.pressurized ? 'Pressurized' : 'Standard'}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#C9AB7A]/15 px-3 py-1.5 text-[11px] font-medium text-[#D8BC8E]">
                <Wind className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>Test spray</span>
              </span>
            </button>
          </div>
        )}

        {/* Details */}
        <div className="flex flex-1 flex-col px-6 pt-6 pb-8">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
            {item.house}
          </p>

          <div className="mt-1.5 flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-3xl font-normal text-[#F5EFE6]">
              {item.name}
            </h2>
            <div className="flex shrink-0 items-baseline gap-2 tabular-nums">
              {item.retailCompare && (
                <span className="text-sm text-[#7D7266] line-through">
                  ${item.retailCompare}
                </span>
              )}
              <span className="text-2xl font-medium text-[#F5EFE6]">
                ${activeVariant.price}
              </span>
            </div>
          </div>

          <p className="mt-1 text-xs text-[#A69A8C]">
            {item.family} · {item.concentration} · {activeVariant.sizeLabel}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#D4CBBF]">
            {item.description}
          </p>

          {item.stock <= 0 ? (
            <p className="mt-3 text-xs font-semibold text-[#FF6B6B]">
              Out of stock — check back soon.
            </p>
          ) : item.stock <= LOW_STOCK_THRESHOLD ? (
            <p className="mt-3 text-xs font-semibold text-[#FF6B6B]">
              Low stock — buy soon! Only {item.stock} left.
            </p>
          ) : null}

          {/* Always show bottle size, even when only one size is offered */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-[0.12em] text-[#A69A8C] uppercase">
                Bottle Size
              </p>
              {item.variants.length === 1 && (
                <span className="text-[11px] text-[#8E8275]">
                  Standard bottle size
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {item.variants.map((variant) => {
                const selected = variant.sizeMl === activeVariant.sizeMl;
                return (
                  <button
                    key={variant.sizeMl}
                    type="button"
                    onClick={() => setSelectedSize(variant.sizeMl)}
                    className={`border px-4 py-2 text-xs font-medium tabular-nums transition-colors ${
                      selected
                        ? 'border-[#C9AB7A] bg-[#C9AB7A] text-[#120F0C]'
                        : 'border-[#3B3128] bg-transparent text-[#F5EFE6] hover:border-[#C9AB7A]'
                    }`}
                  >
                    {variant.sizeLabel} · ${variant.price}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fragrance notes pyramid */}
          <div className="mt-7 border-t border-[#2A221B] pt-6">
            <h3 className="font-serif text-xl text-[#F5EFE6]">Fragrance Notes</h3>

            <div className="mt-4 space-y-4">
              <div className="flex flex-col gap-1 border-b border-[#231D17] pb-3 sm:flex-row sm:items-baseline sm:gap-4">
                <span className="w-20 shrink-0 text-[11px] font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
                  Top
                </span>
                <span className="text-sm text-[#EDE6DB]">
                  {item.notes.top.join(' · ')}
                </span>
              </div>

              <div className="flex flex-col gap-1 border-b border-[#231D17] pb-3 sm:flex-row sm:items-baseline sm:gap-4">
                <span className="w-20 shrink-0 text-[11px] font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
                  Heart
                </span>
                <span className="text-sm text-[#EDE6DB]">
                  {item.notes.heart.join(' · ')}
                </span>
              </div>

              <div className="flex flex-col gap-1 pb-1 sm:flex-row sm:items-baseline sm:gap-4">
                <span className="w-20 shrink-0 text-[11px] font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
                  Base
                </span>
                <span className="text-sm text-[#EDE6DB]">
                  {item.notes.base.join(' · ')}
                </span>
              </div>
            </div>
          </div>

          {/* Performance */}
          <div className="mt-6 grid grid-cols-2 gap-6 border-t border-[#2A221B] pt-5">
            <StrengthScale label="Longevity" value={item.longevity} />
            <StrengthScale label="Projection" value={item.sillage} />
          </div>

          <p className="mt-4 text-xs text-[#A69A8C]">
            Best worn: <span className="text-[#F5EFE6]">{item.season}</span>
          </p>

          {/* Actions */}
          <div className="mt-auto grid grid-cols-1 gap-3 pt-8 sm:grid-cols-2">
            <button
              type="button"
              disabled={item.stock <= 0}
              onClick={() => onAddToBag(item, activeVariant.sizeMl)}
              className="border border-[#4A3D2E] px-5 py-3.5 text-sm font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {item.stock <= 0 ? 'Out of stock' : 'Add to bag'}
            </button>
            <button
              type="button"
              disabled={item.stock <= 0}
              onClick={() => onBuyNow(item, activeVariant.sizeMl)}
              className="bg-[#F5EFE6] px-5 py-3.5 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A] disabled:cursor-not-allowed disabled:bg-[#3A3129] disabled:text-[#8E8275]"
            >
              {item.stock <= 0 ? 'Sold out' : `Buy now · $${activeVariant.price}`}
            </button>
          </div>

          <p className="mt-3 text-center text-[11px] text-[#8E8275]">
            Card, PayPal, Venmo & Apple Cash accepted · Code verification at checkout
          </p>
        </div>
      </div>
    </div>
  );
}
