import { ArrowUpRight, ChevronDown, Lock, Minus, Plus, Search, X } from 'lucide-react';
import {
  LOW_STOCK_THRESHOLD,
  SCENT_FAMILIES,
  type FragranceItem,
  type ScentFamily,
} from '../data/catalog';
import type { NavTab, OwnerSourcingEntry, SortOption } from '../types';
import { BottleArtwork } from './BottleArtwork';
import { OwnerSourcingCard } from './OwnerSourcingCard';

interface CatalogSectionProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  selectedFamily: 'All scents' | ScentFamily;
  onSelectFamily: (family: 'All scents' | ScentFamily) => void;
  sortBy: SortOption;
  onChangeSort: (sort: SortOption) => void;
  searchOpen: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCloseSearch: () => void;
  items: FragranceItem[];
  onQuickAdd: (item: FragranceItem) => void;
  onExplore: (item: FragranceItem) => void;
  onBuyNow: (item: FragranceItem) => void;
  ownerMode?: boolean;
  ownerSourcing?: Record<string, OwnerSourcingEntry>;
  totalCatalogUnits?: number;
  updatingStockId?: string | null;
  onAdjustStock?: (item: FragranceItem, delta: number) => void;
  onLockOwner?: () => void;
}

export function CatalogSection({
  activeTab,
  onSelectTab,
  selectedFamily,
  onSelectFamily,
  sortBy,
  onChangeSort,
  searchOpen,
  searchQuery,
  onSearchChange,
  onCloseSearch,
  items,
  onQuickAdd,
  onExplore,
  onBuyNow,
  ownerMode = false,
  ownerSourcing,
  totalCatalogUnits = 0,
  updatingStockId = null,
  onAdjustStock,
  onLockOwner,
}: CatalogSectionProps) {
  const sectionHeading =
    activeTab === 'new'
      ? 'New Arrivals'
      : activeTab === 'men'
        ? "Men's Vault"
        : activeTab === 'women'
          ? "Women's Vault"
          : 'The Collection';

  const sectionSub =
    activeTab === 'new'
      ? 'Every recently added fragrance — designer icons and Middle Eastern hits together in one place.'
      : activeTab === 'women'
        ? 'Velvety vanillas, airy florals, spun berries, and modern designer icons — authentic bottles priced fairly.'
        : activeTab === 'men'
          ? 'Warm vanillas, tropical extraits, clean aromatics, and evening signatures — authentic bottles priced fairly.'
          : 'Authentic men’s and women’s fragrances — Middle Eastern hits and designer icons priced fairly.';

  return (
    <section
      id="catalog"
      className="mx-auto max-w-[1360px] px-5 pt-10 pb-20 sm:px-8 sm:pt-12"
    >
      {/* Slim owner-only toolbar — rendered strictly when unlocked via /owner */}
      {ownerMode && (
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border border-[#6E563B] bg-[#181410] px-4 py-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium tracking-[0.08em] text-[#C9AB7A] uppercase">
              <Lock className="h-3.5 w-3.5" strokeWidth={1.7} />
              Owner Stock Mode
            </span>
            <span className="text-[#8E8275]">·</span>
            <span className="tabular-nums text-[#E7DDD0]">
              {totalCatalogUnits} total {totalCatalogUnits === 1 ? 'bottle' : 'bottles'} in stock
            </span>
          </div>
          {onLockOwner && (
            <button
              type="button"
              onClick={onLockOwner}
              className="shrink-0 border border-[#5A4733] bg-[#0E0C0A] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.08em] text-[#F5EFE6] uppercase transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
            >
              Done &amp; Lock
            </button>
          )}
        </div>
      )}

      {/* Inline search panel when opened from header */}
      {searchOpen && (
        <div className="mb-8 border-b border-[#4A3D2E] pb-4">
          <div className="flex items-center gap-3">
            <Search className="h-5 w-5 shrink-0 text-[#C9AB7A]" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by bottle, house, or note (e.g. Yara, vanilla, Libre, Island)..."
              autoFocus
              className="w-full bg-transparent text-base text-[#F5EFE6] placeholder-[#7B7064] focus:outline-none sm:text-lg"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="shrink-0 whitespace-nowrap text-xs text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onCloseSearch}
              aria-label="Close search"
              className="shrink-0 p-1 text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Editorial section intro */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-serif text-3xl font-normal tracking-[-0.01em] text-[#F5EFE6] sm:text-4xl">
            {sectionHeading}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#A69A8C]">
            {sectionSub}
          </p>
        </div>

        <p className="shrink-0 text-xs tabular-nums text-[#A69A8C]">
          {items.length} {items.length === 1 ? 'fragrance' : 'fragrances'}
        </p>
      </div>

      {/* Category filter bar & sort control */}
      <div className="flex flex-col gap-4 border-b border-[#2A221B] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter by scent family"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {SCENT_FAMILIES.map((family) => {
            const isSelected = selectedFamily === family;
            return (
              <button
                key={family}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectFamily(family)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 text-[12.5px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                  isSelected
                    ? 'bg-[#F5EFE6] font-medium text-[#120F0C]'
                    : 'bg-transparent text-[#A69A8C] hover:bg-[#1C1713] hover:text-[#F5EFE6]'
                }`}
              >
                {family}
              </button>
            );
          })}
        </div>

        <div className="relative inline-flex shrink-0 items-center self-start lg:self-auto">
          <label htmlFor="vault-sort" className="mr-2 text-[12.5px] text-[#A69A8C]">
            Sort:
          </label>
          <select
            id="vault-sort"
            value={sortBy}
            onChange={(e) => onChangeSort(e.target.value as SortOption)}
            className="cursor-pointer appearance-none bg-[#0E0C0A] pr-6 text-[12.5px] font-medium text-[#F5EFE6] focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-[#C9AB7A]"
            strokeWidth={1.7}
          />
        </div>
      </div>

      {/* Product grid — compact smaller cards */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="font-serif text-2xl text-[#F5EFE6]">
            No fragrances matched your filter.
          </p>
          <p className="mt-2 text-sm text-[#A69A8C]">
            Try clearing your search or viewing the full collection.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectFamily('All scents');
              onSearchChange('');
              onSelectTab('discover');
            }}
            className="mt-6 bg-[#F5EFE6] px-6 py-2.5 text-xs font-medium text-[#120F0C] transition-colors hover:bg-[#E7DDD0]"
          >
            Show all fragrances
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => {
            const isOutOfStock = item.stock <= 0;
            const isLowStock = item.stock > 0 && item.stock <= LOW_STOCK_THRESHOLD;

            return (
              <article key={item.id} className="group flex flex-col">
                {/* Studio product frame */}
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

                  <span className="pointer-events-none absolute top-2.5 left-2.5 text-[8.5px] font-medium tracking-[0.14em] text-[#5C5147] uppercase">
                    {item.isNew ? 'New' : item.kicker}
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

                {/* Card metadata */}
                <div className="mt-2.5 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[9.5px] font-medium tracking-[0.1em] text-[#C9AB7A] uppercase">
                      {item.house}
                    </p>
                    {(activeTab === 'discover' || activeTab === 'new') && (
                      <span className="shrink-0 text-[9px] tracking-[0.08em] text-[#7F7468] uppercase">
                        {item.gender === 'women' ? 'Women' : 'Men'}
                      </span>
                    )}
                  </div>

                  <div className="mt-0.5 flex items-baseline justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onExplore(item)}
                      className="text-left font-serif text-[18px] leading-snug font-normal text-[#F5EFE6] transition-opacity hover:opacity-80"
                    >
                      {item.name}
                    </button>
                    <span className="shrink-0 text-[13.5px] font-medium tabular-nums text-[#F5EFE6]">
                      ${item.price}
                    </span>
                  </div>

                  <p className="mt-0.5 text-[11px] text-[#B8AC9E]">{item.family}</p>
                  <p className="mt-0.5 text-[10.5px] text-[#8A7F73]">
                    {item.concentration} · {item.sizeLabel}
                  </p>

                  {/* Clean unboxed fragrance notes list */}
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#DCD3C7]">
                    {item.featuredNotes.join(' · ')}
                  </p>

                  {/* Low stock / Out of stock red alert */}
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

                  {/* Owner-only inline stock & sourcing controls (never rendered for shoppers) */}
                  {ownerMode && onAdjustStock && (
                    <div className="mt-2.5">
                      <div className="flex items-center justify-between gap-1.5 border border-[#4E3E2E] bg-[#16120E] px-2 py-1.5">
                        <button
                          type="button"
                          disabled={updatingStockId === item.id || item.stock <= 0}
                          onClick={() => onAdjustStock(item, -1)}
                          aria-label={`Remove 1 ${item.name} from stock`}
                          className="flex h-6 w-6 items-center justify-center border border-[#3E3226] bg-[#0E0C0A] text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Minus className="h-3 w-3" strokeWidth={1.8} />
                        </button>

                        <span className="min-w-[2.2rem] text-center text-[11.5px] font-semibold tabular-nums text-[#F5EFE6]">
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

                  {/* Bottom actions aligned evenly across columns */}
                  <div className="mt-auto pt-2.5">
                    <div className="flex items-center justify-between gap-2 border-t border-[#2A221B] pt-2">
                      <button
                        type="button"
                        onClick={() => onExplore(item)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#D8CEC0] transition-colors hover:text-[#C9AB7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/40"
                      >
                        <span>Notes</span>
                        <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                      </button>

                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => onBuyNow(item)}
                        className="shrink-0 whitespace-nowrap bg-[#F5EFE6] px-3 py-1 text-[11px] font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A] disabled:cursor-not-allowed disabled:bg-[#3A3129] disabled:text-[#8E8275] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]"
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
      )}
    </section>
  );
}
