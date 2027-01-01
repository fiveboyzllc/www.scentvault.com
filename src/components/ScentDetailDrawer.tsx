import { useEffect, useMemo, useState } from 'react';
import { Check, Link2, Plus, Search, ShieldCheck, Star, Wind, X } from 'lucide-react';
import {
  FLAT_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  LOW_STOCK_THRESHOLD,
  type FragranceItem,
} from '../data/catalog';
import { getAtomizerProfile } from '../data/atomizers';
import type { FragranceReview } from '../types';
import { BottleArtwork } from './BottleArtwork';

interface ScentDetailDrawerProps {
  item: FragranceItem | null;
  catalog: FragranceItem[];
  reviews?: FragranceReview[];
  onClose: () => void;
  onAddToBag: (item: FragranceItem, sizeMl: number, pickedSampleIds?: string[]) => void;
  onBuyNow: (item: FragranceItem, sizeMl: number, pickedSampleIds?: string[]) => void;
  onCheckAtomizer: (item: FragranceItem) => void;
  initialSizeMl?: number | null;
  onCopyLink?: (item: FragranceItem) => void;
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
  catalog,
  reviews = [],
  onClose,
  onAddToBag,
  onBuyNow,
  onCheckAtomizer,
  initialSizeMl = null,
  onCopyLink,
  suspended = false,
}: ScentDetailDrawerProps) {
  const [selectedSize, setSelectedSize] = useState<number>(item?.sizeMl ?? 100);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [pickerQuery, setPickerQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const atomizer = useMemo(() => (item ? getAtomizerProfile(item) : null), [item]);

  useEffect(() => {
    if (item) {
      const matched = initialSizeMl
        ? item.variants.find((v) => v.sizeMl === initialSizeMl)
        : undefined;
      setSelectedSize(matched ? matched.sizeMl : item.sizeMl);
      setPickedIds([]);
      setPickerQuery('');
      setCopiedLink(false);
    }
  }, [item, initialSizeMl]);

  useEffect(() => {
    if (!item || suspended) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, suspended, onClose]);

  const activeVariant = useMemo(() => {
    if (!item) return null;
    return item.variants.find((v) => v.sizeMl === selectedSize) ?? item.variants[0];
  }, [item, selectedSize]);

  const extraNeeded = activeVariant?.packCount ? activeVariant.packCount - 1 : 0;

  useEffect(() => {
    if (pickedIds.length > extraNeeded) {
      setPickedIds((prev) => prev.slice(0, extraNeeded));
    }
  }, [extraNeeded, pickedIds.length]);

  const packCandidates = useMemo(() => {
    if (!item || extraNeeded <= 0) return [];
    const q = pickerQuery.trim().toLowerCase();
    return catalog
      .filter((c) => c.id !== item.id)
      .filter((c) => {
        if (!q) return true;
        return `${c.house} ${c.name} ${c.family} ${c.featuredNotes.join(' ')}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        const aInStock = a.stock > 0 ? 1 : 0;
        const bInStock = b.stock > 0 ? 1 : 0;
        if (aInStock !== bInStock) return bInStock - aInStock;
        const aSample = a.variants.some((v) => v.packCount) ? 1 : 0;
        const bSample = b.variants.some((v) => v.packCount) ? 1 : 0;
        if (aSample !== bSample) return bSample - aSample;
        return a.fullName.localeCompare(b.fullName);
      });
  }, [catalog, item, extraNeeded, pickerQuery]);

  const inStockOtherCount = useMemo(() => {
    if (!item) return 0;
    return catalog.filter((c) => c.id !== item.id && c.stock > 0).length;
  }, [catalog, item]);

  if (!item || !activeVariant) return null;

  const togglePicked = (candidateId: string) => {
    setPickedIds((prev) => {
      if (prev.includes(candidateId)) {
        return prev.filter((id) => id !== candidateId);
      }
      if (prev.length >= extraNeeded) return prev;
      return [...prev, candidateId];
    });
  };

  const remainingPicks = Math.max(0, extraNeeded - pickedIds.length);
  const priceWithShipping =
    activeVariant.price >= FREE_SHIPPING_THRESHOLD
      ? activeVariant.price
      : Number((activeVariant.price + FLAT_SHIPPING_COST).toFixed(2));
  const needsMorePicks = extraNeeded > 0 && remainingPicks > 0;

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
          <div className="flex items-center gap-2">
            {onCopyLink && (
              <button
                type="button"
                onClick={() => {
                  onCopyLink(item);
                  setCopiedLink(true);
                  window.setTimeout(() => setCopiedLink(false), 1800);
                }}
                aria-label={`Copy direct link to ${item.fullName}`}
                className="inline-flex items-center gap-1 border border-[#2C241D] px-2.5 py-1 text-[11px] text-[#A69A8C] transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#8EC99A]" strokeWidth={1.7} />
                    <span className="text-[#8EC99A]">Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Copy link</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fragrance details"
              className="p-1.5 text-[#A69A8C] transition-colors hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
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
            {activeVariant.price < FREE_SHIPPING_THRESHOLD && (
              <span className="text-[#C9AB7A]">
                {' '}· ${priceWithShipping.toFixed(2)} w/ shipping
              </span>
            )}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#D4CBBF]">
            {item.description}
          </p>

          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#C9AB7A]">
            <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.7} />
            <span>100% Authentic Guaranteed</span>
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

          {/* Always show bottle size / pack options */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-[0.12em] text-[#A69A8C] uppercase">
                {item.variants.some((v) => v.packCount) ? 'Pack or Travel Size' : 'Bottle Size'}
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

          {/* Customizable 3- or 4-Sample Pack Builder */}
          {extraNeeded > 0 && (
            <div className="mt-5 border border-[#3B3025] bg-[#191511] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-medium tracking-[0.12em] text-[#C9AB7A] uppercase">
                  Build Your {activeVariant.packCount}-Sample Pack
                </p>
                <span className="text-[11px] tabular-nums text-[#A69A8C]">
                  {pickedIds.length + 1}/{activeVariant.packCount} chosen
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#A69A8C]">
                Includes <span className="text-[#F5EFE6]">{item.name}</span> + choose {extraNeeded} other 5 ml {extraNeeded === 1 ? 'sample' : 'samples'}.
                {inStockOtherCount < extraNeeded && ' In-stock scents appear first; additional catalog scents are shown below.'}
              </p>

              {/* Selected slots */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 border border-[#C9AB7A]/60 bg-[#C9AB7A]/15 px-2.5 py-1 text-[11px] text-[#F5EFE6]">
                  <Check className="h-3 w-3 text-[#C9AB7A]" />
                  <span>{item.name}</span>
                </span>
                {pickedIds.map((pid) => {
                  const chosen = catalog.find((c) => c.id === pid);
                  if (!chosen) return null;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => togglePicked(pid)}
                      className="inline-flex items-center gap-1 border border-[#C9AB7A]/60 bg-[#C9AB7A]/15 px-2.5 py-1 text-[11px] text-[#F5EFE6] transition-colors hover:border-[#FF6B6B]"
                      title="Remove from pack"
                    >
                      <span>{chosen.name}</span>
                      <X className="h-3 w-3 text-[#A69A8C]" />
                    </button>
                  );
                })}
                {Array.from({ length: remainingPicks }).map((_, idx) => (
                  <span
                    key={`empty-${idx}`}
                    className="inline-flex items-center border border-dashed border-[#4A3D2E] px-2.5 py-1 text-[11px] text-[#8E8275]"
                  >
                    + Pick sample {pickedIds.length + idx + 2}
                  </span>
                ))}
              </div>

              {/* Search */}
              <div className="relative mt-3">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8275]" />
                <input
                  type="text"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Search other colognes to add..."
                  className="w-full border border-[#3B3128] bg-[#120F0C] py-1.5 pr-3 pl-8 text-xs text-[#F5EFE6] placeholder-[#7D7266] focus:border-[#C9AB7A] focus:outline-none"
                />
              </div>

              {/* Scrollable choices */}
              <div className="mt-2.5 max-h-44 space-y-1 overflow-y-auto pr-1">
                {packCandidates.slice(0, 40).map((cand) => {
                  const isPicked = pickedIds.includes(cand.id);
                  const disabled = !isPicked && pickedIds.length >= extraNeeded;
                  return (
                    <button
                      key={cand.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => togglePicked(cand.id)}
                      className={`flex w-full items-center justify-between gap-2 border px-2.5 py-1.5 text-left text-xs transition-colors ${
                        isPicked
                          ? 'border-[#C9AB7A] bg-[#C9AB7A]/15 text-[#F5EFE6]'
                          : 'border-[#2B231C] bg-[#14110E] text-[#D4CBBF] hover:border-[#C9AB7A]/60 disabled:cursor-not-allowed disabled:opacity-40'
                      }`}
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-medium text-[#F5EFE6]">{cand.name}</span>
                        <span className="ml-1.5 text-[10.5px] text-[#8E8275]">{cand.house}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {cand.stock > 0 && (
                          <span className="text-[10px] font-medium text-[#8EC99A]">In stock</span>
                        )}
                        {isPicked ? (
                          <Check className="h-3.5 w-3.5 text-[#C9AB7A]" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 text-[#8E8275]" />
                        )}
                      </div>
                    </button>
                  );
                })}
                {packCandidates.length === 0 && (
                  <p className="py-3 text-center text-[11px] text-[#8E8275]">
                    No matching colognes found.
                  </p>
                )}
              </div>
            </div>
          )}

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

          {/* Public customer reviews */}
          <div className="mt-7 border-t border-[#2A221B] pt-6">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-serif text-xl text-[#F5EFE6]">Customer Reviews</h3>
              {reviews.length > 0 && (
                <div className="inline-flex items-center gap-1.5 text-xs tabular-nums text-[#D4CBBF]">
                  <Star className="h-3.5 w-3.5 fill-[#C9AB7A] text-[#C9AB7A]" />
                  <span className="font-medium text-[#F5EFE6]">
                    {(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)}
                  </span>
                  <span className="text-[#8E8275]">
                    ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="mt-3 text-xs text-[#8E8275]">
                No reviews yet. Customers can rate this fragrance right after checkout.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {reviews.map((rev) => (
                  <li
                    key={rev.id}
                    className="border border-[#2A221B] bg-[#191511] px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="flex items-center gap-0.5"
                          aria-label={`${rev.rating} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`h-3 w-3 ${
                                n <= rev.rating
                                  ? 'fill-[#C9AB7A] text-[#C9AB7A]'
                                  : 'text-[#3B3128]'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-medium text-[#F5EFE6]">
                          {rev.reviewerName}
                        </span>
                      </div>
                      <span className="text-[10.5px] text-[#7D7266]">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#D4CBBF]">
                      {rev.comment}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Actions */}
          <div className="mt-auto grid grid-cols-1 gap-3 pt-8 sm:grid-cols-2">
            <button
              type="button"
              disabled={item.stock <= 0 || needsMorePicks}
              onClick={() =>
                onAddToBag(item, activeVariant.sizeMl, extraNeeded > 0 ? pickedIds : undefined)
              }
              className="border border-[#4A3D2E] px-5 py-3.5 text-sm font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {item.stock <= 0
                ? 'Out of stock'
                : needsMorePicks
                  ? `Pick ${remainingPicks} more`
                  : 'Add to bag'}
            </button>
            <button
              type="button"
              disabled={item.stock <= 0 || needsMorePicks}
              onClick={() =>
                onBuyNow(item, activeVariant.sizeMl, extraNeeded > 0 ? pickedIds : undefined)
              }
              className="bg-[#F5EFE6] px-5 py-3.5 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A] disabled:cursor-not-allowed disabled:bg-[#3A3129] disabled:text-[#8E8275]"
            >
              {item.stock <= 0
                ? 'Sold out'
                : needsMorePicks
                  ? `Pick ${remainingPicks} more ${remainingPicks === 1 ? 'sample' : 'samples'}`
                  : `Buy now · $${activeVariant.price}`}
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
