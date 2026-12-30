import { useEffect, useMemo, useState } from 'react';
import {
  FRAGRANCES,
  type FragranceItem,
  type ScentFamily,
} from './data/catalog';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CatalogSection } from './components/CatalogSection';
import { ScentDetailDrawer } from './components/ScentDetailDrawer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import type {
  CartItem,
  CheckoutTarget,
  NavTab,
  OrderConfirmation,
  SortOption,
} from './types';

const BAG_STORAGE_KEY = 'scent-vault-bag-v2';

function loadInitialBag(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(FRAGRANCES.map((f) => f.id));
    return parsed.filter(
      (entry): entry is CartItem =>
        entry &&
        typeof entry.id === 'string' &&
        validIds.has(entry.id) &&
        typeof entry.sizeMl === 'number' &&
        typeof entry.quantity === 'number' &&
        entry.quantity > 0,
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [catalog, setCatalog] = useState<FragranceItem[]>(FRAGRANCES);
  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [selectedFamily, setSelectedFamily] = useState<'All scents' | ScentFamily>('All scents');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [bag, setBag] = useState<CartItem[]>(loadInitialBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [activeScentId, setActiveScentId] = useState<string | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeScent = useMemo(
    () => (activeScentId ? catalog.find((item) => item.id === activeScentId) ?? null : null),
    [activeScentId, catalog],
  );

  // Sync live stock counts on mount
  useEffect(() => {
    let cancelled = false;
    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { fragrances?: FragranceItem[] } | null) => {
        if (!cancelled && data?.fragrances && Array.isArray(data.fragrances)) {
          setCatalog(data.fragrances);
        }
      })
      .catch(() => {
        // Fallback to bundled catalog if offline
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota issues
    }
  }, [bag]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag],
  );

  const filteredFragrances = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = catalog.filter((item) => {
      if (activeTab === 'men' && item.gender !== 'men') return false;
      if (activeTab === 'women' && item.gender !== 'women') return false;
      if (selectedFamily !== 'All scents' && item.family !== selectedFamily) return false;
      if (!query) return true;
      const haystack = [
        item.name,
        item.fullName,
        item.house,
        item.family,
        item.gender,
        item.concentration,
        ...item.featuredNotes,
        ...item.notes.top,
        ...item.notes.heart,
        ...item.notes.base,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [catalog, activeTab, selectedFamily, searchQuery, sortBy]);

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setSelectedFamily('All scents');
    scrollToCatalog();
  };

  const handleToggleSearch = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => scrollToCatalog(), 60);
      }
      return next;
    });
  };

  const addToBag = (item: FragranceItem, sizeMl = item.sizeMl) => {
    const liveItem = catalog.find((f) => f.id === item.id) ?? item;
    if (liveItem.stock <= 0) {
      setToastMessage(`${liveItem.name} is currently out of stock`);
      return;
    }

    const totalInBag = bag
      .filter((entry) => entry.id === liveItem.id)
      .reduce((sum, entry) => sum + entry.quantity, 0);
    if (totalInBag >= liveItem.stock) {
      setToastMessage(`Only ${liveItem.stock} left of ${liveItem.name}`);
      return;
    }

    setBag((prev) => {
      const idx = prev.findIndex((entry) => entry.id === item.id && entry.sizeMl === sizeMl);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [...prev, { id: item.id, sizeMl, quantity: 1 }];
    });
    const variantLabel =
      liveItem.variants.find((v) => v.sizeMl === sizeMl)?.sizeLabel ?? liveItem.sizeLabel;
    setToastMessage(`Added ${liveItem.name} (${variantLabel}) to your bag`);
  };

  const updateQty = (id: string, sizeMl: number, delta: number) => {
    const liveItem = catalog.find((f) => f.id === id);
    const maxStock = liveItem?.stock ?? 99;
    setBag((prev) =>
      prev
        .map((entry) => {
          if (entry.id !== id || entry.sizeMl !== sizeMl) return entry;
          const next = delta > 0 ? Math.min(entry.quantity + delta, maxStock) : entry.quantity + delta;
          return { ...entry, quantity: next };
        })
        .filter((entry) => entry.quantity > 0),
    );
  };

  const removeItem = (id: string, sizeMl: number) => {
    setBag((prev) =>
      prev.filter((entry) => !(entry.id === id && entry.sizeMl === sizeMl)),
    );
  };

  const handleBuyNow = (item: FragranceItem, sizeMl = item.sizeMl) => {
    const liveItem = catalog.find((f) => f.id === item.id) ?? item;
    if (liveItem.stock <= 0) {
      setToastMessage(`${liveItem.name} is currently out of stock`);
      return;
    }
    setActiveScentId(null);
    setBagOpen(false);
    setCheckoutTarget({
      mode: 'single',
      items: [{ id: item.id, sizeMl, quantity: 1 }],
    });
  };

  const handleOpenBagCheckout = () => {
    if (bag.length === 0) {
      setBagOpen(true);
      return;
    }
    setBagOpen(false);
    setCheckoutTarget({ mode: 'bag', items: bag });
  };

  const handleOrderConfirmed = (
    _order: OrderConfirmation,
    mode: 'bag' | 'single',
    stockUpdates?: Record<string, number>,
  ) => {
    if (mode === 'bag') {
      setBag([]);
    }
    if (stockUpdates) {
      setCatalog((prev) =>
        prev.map((item) =>
          typeof stockUpdates[item.id] === 'number'
            ? { ...item, stock: stockUpdates[item.id] }
            : item,
        ),
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0C0A] text-[#F5EFE6]">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        searchOpen={searchOpen}
        onToggleSearch={handleToggleSearch}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main>
        <Hero onDiscoverClick={scrollToCatalog} />

        <CatalogSection
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          selectedFamily={selectedFamily}
          onSelectFamily={setSelectedFamily}
          sortBy={sortBy}
          onChangeSort={setSortBy}
          searchOpen={searchOpen}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCloseSearch={() => {
            setSearchOpen(false);
            setSearchQuery('');
          }}
          items={filteredFragrances}
          onQuickAdd={(item) => addToBag(item, item.sizeMl)}
          onExplore={(item) => setActiveScentId(item.id)}
          onBuyNow={(item) => handleBuyNow(item, item.sizeMl)}
        />
      </main>

      <Footer
        onSelectTab={handleSelectTab}
        onOpenCheckout={handleOpenBagCheckout}
      />

      <ScentDetailDrawer
        item={activeScent}
        onClose={() => setActiveScentId(null)}
        onAddToBag={(item, sizeMl) => {
          addToBag(item, sizeMl);
          setActiveScentId(null);
          setBagOpen(true);
        }}
        onBuyNow={handleBuyNow}
      />

      <CartDrawer
        open={bagOpen}
        items={bag}
        catalog={catalog}
        onClose={() => setBagOpen(false)}
        onUpdateQty={updateQty}
        onRemoveItem={removeItem}
        onCheckout={handleOpenBagCheckout}
      />

      <CheckoutModal
        target={checkoutTarget}
        onClose={() => setCheckoutTarget(null)}
        onOrderConfirmed={handleOrderConfirmed}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-[#4E3F2E] bg-[#1C1713] px-5 py-3 text-xs font-medium text-[#F5EFE6] shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
