import { Search, ShoppingBag } from 'lucide-react';
import type { NavTab } from '../types';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  bagCount: number;
  onOpenBag: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  searchOpen,
  onToggleSearch,
  bagCount,
  onOpenBag,
}: HeaderProps) {
  const navItems: Array<{ id: NavTab; label: string }> = [
    { id: 'discover', label: 'Discover' },
    { id: 'men', label: 'Men' },
    { id: 'women', label: 'Women' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A221B] bg-[#0E0C0A]/92 backdrop-blur-md">
      <div className="border-b border-[#261F18] bg-[#18130E] px-4 py-1.5 text-center text-[11px] tracking-[0.06em] text-[#E6DDD0]">
        <span>Free shipping on orders </span>
        <span className="font-semibold text-[#C9AB7A]">$100+</span>
        <span className="mx-2 text-[#5D4F3E]">·</span>
        <span>$5.99 standard shipping</span>
      </div>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:gap-8 sm:px-10">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap border border-[#4E3F2E] px-3.5 py-1.5 text-left transition-colors hover:border-[#C9AB7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]/50"
          aria-label="Scent Vault home"
        >
          <span className="font-serif text-lg font-medium tracking-[0.14em] text-[#F5EFE6] sm:text-xl">
            SCENT VAULT
          </span>
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4 text-[#C9AB7A]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            aria-hidden="true"
          >
            <line x1="10" y1="2" x2="10" y2="18" />
            <line x1="2" y1="10" x2="18" y2="10" />
            <line x1="4.4" y1="4.4" x2="15.6" y2="15.6" />
            <line x1="15.6" y1="4.4" x2="4.4" y2="15.6" />
          </svg>
        </button>

        {/* Zone 2: Clean typography navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-6 sm:gap-10"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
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
