import { Search, ShoppingBag } from 'lucide-react';
import { STORE_TEST_MODE } from '../data/catalog';
import type { NavTab } from '../types';

export type AppSectionView =
  | 'shop'
  | 'build'
  | 'layer'
  | 'climate'
  | 'request'
  | 'refund-policy'
  | 'terms'
  | 'privacy';

interface HeaderProps {
  activeTab: NavTab;
  activeView: AppSectionView;
  onSelectTab: (tab: NavTab) => void;
  onBuildClick: () => void;
  onLayerClick: () => void;
  onClimateClick: () => void;
  onRequestClick: () => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  bagCount: number;
  onOpenBag: () => void;
}

export function Header({
  activeTab,
  activeView,
  onSelectTab,
  onBuildClick,
  onLayerClick,
  onClimateClick,
  onRequestClick,
  searchOpen,
  onToggleSearch,
  bagCount,
  onOpenBag,
}: HeaderProps) {
  const navItems: Array<{ id: NavTab; label: string }> = [
    { id: 'discover', label: 'Discover' },
    { id: 'new', label: 'New' },
    { id: 'men', label: 'Men' },
    { id: 'women', label: 'Women' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A221B] bg-[#0E0C0A]/92 backdrop-blur-md">
      <div className="border-b border-[#261F18] bg-[#18130E] px-4 py-1.5 text-center text-[11px] tracking-[0.06em] text-[#E6DDD0]">
        {STORE_TEST_MODE && (
          <>
            <span className="font-semibold text-[#C9AB7A] uppercase">Test Mode</span>
            <span className="mx-2 text-[#5D4F3E]">·</span>
            <span>Ordering disabled until launch</span>
            <span className="mx-2 text-[#5D4F3E]">·</span>
          </>
        )}
        <span>Free shipping on orders </span>
        <span className="font-semibold text-[#C9AB7A]">$100+</span>
        <span className="mx-2 text-[#5D4F3E]">·</span>
        <span>$6.00 standard shipping</span>
        <span className="mx-2 text-[#5D4F3E]">·</span>
        <span>Order 3 times and get a </span>
        <span className="font-semibold text-[#C9AB7A]">free 1 ml sample</span>
      </div>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:gap-8 sm:px-10">
        {/* Zone 1: Brand logo & wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap border border-[#4E3F2E] px-3 py-1.5 text-left transition-colors hover:border-[#C9AB7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
          aria-label="Cologne Row home"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden">
            <img
              src="/logo.jpg"
              alt="Cologne Row logo"
              className="h-full w-full scale-[1.85] object-contain mix-blend-lighten"
            />
          </span>
          <span className="font-serif text-lg font-medium tracking-[0.14em] text-[#F5EFE6] sm:text-xl">
            COLOGNE ROW
          </span>
        </button>

        {/* Zone 2: Clean typography navigation */}
        <nav
          aria-label="Primary navigation"
          className="no-scrollbar flex min-w-0 items-center gap-4 overflow-x-auto sm:gap-8 md:gap-10"
        >
          {navItems.map((item) => {
            const isActive = activeView === 'shop' && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
                  isActive
                    ? 'font-medium text-[#F5EFE6]'
                    : 'font-normal text-[#A69A8C] hover:text-[#F5EFE6]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute right-0 -bottom-[2px] left-0 h-[1.5px] bg-[#C9AB7A]" />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onBuildClick}
            className={`relative shrink-0 whitespace-nowrap py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
              activeView === 'build'
                ? 'font-medium text-[#F5EFE6]'
                : 'font-normal text-[#D8BC8E] hover:text-[#F5EFE6]'
            }`}
          >
            Build
            {activeView === 'build' && (
              <span className="absolute right-0 -bottom-[2px] left-0 h-[1.5px] bg-[#C9AB7A]" />
            )}
          </button>
          <button
            type="button"
            onClick={onLayerClick}
            className={`relative shrink-0 whitespace-nowrap py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
              activeView === 'layer'
                ? 'font-medium text-[#F5EFE6]'
                : 'font-normal text-[#D8BC8E] hover:text-[#F5EFE6]'
            }`}
          >
            Layer Lab
            {activeView === 'layer' && (
              <span className="absolute right-0 -bottom-[2px] left-0 h-[1.5px] bg-[#C9AB7A]" />
            )}
          </button>
          <button
            type="button"
            onClick={onClimateClick}
            className={`relative shrink-0 whitespace-nowrap py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
              activeView === 'climate'
                ? 'font-medium text-[#F5EFE6]'
                : 'font-normal text-[#D8BC8E] hover:text-[#F5EFE6]'
            }`}
          >
            Climate
            {activeView === 'climate' && (
              <span className="absolute right-0 -bottom-[2px] left-0 h-[1.5px] bg-[#C9AB7A]" />
            )}
          </button>
          <button
            type="button"
            onClick={onRequestClick}
            className={`relative shrink-0 whitespace-nowrap py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
              activeView === 'request'
                ? 'font-medium text-[#F5EFE6]'
                : 'font-normal text-[#D8BC8E] hover:text-[#F5EFE6]'
            }`}
          >
            Request
            {activeView === 'request' && (
              <span className="absolute right-0 -bottom-[2px] left-0 h-[1.5px] bg-[#C9AB7A]" />
            )}
          </button>
        </nav>

        {/* Zone 3: Search & Bag controls */}
        <div className="flex shrink-0 items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={onToggleSearch}
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50 ${
              searchOpen
                ? 'font-medium text-[#C9AB7A]'
                : 'text-[#C8BEB0] hover:text-[#F5EFE6]'
            }`}
            aria-expanded={searchOpen}
            aria-label="Search fragrances"
          >
            <Search className="h-4 w-4" strokeWidth={1.6} />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-1 text-sm text-[#F5EFE6] transition-colors hover:text-[#C9AB7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
            aria-label={`Shopping bag with ${bagCount} items`}
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
            <span className="tabular-nums text-xs font-medium">{bagCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
