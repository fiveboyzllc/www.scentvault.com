import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FRAGRANCES,
  type FragranceItem,
  type ScentFamily,
} from './data/catalog';
import { Header, type AppSectionView } from './components/Header';
import { Hero } from './components/Hero';
import { EntranceIntro } from './components/EntranceIntro';
import { NewArrivalsSection } from './components/NewArrivalsSection';
import { BuildSection } from './components/BuildSection';
import { LayeringLabSection } from './components/LayeringLabSection';
import { ClimateSection } from './components/ClimateSection';
import { PreLaunchRequestSection } from './components/PreLaunchRequestSection';
import { CatalogSection } from './components/CatalogSection';
import { ScentDetailDrawer } from './components/ScentDetailDrawer';
import { AtomizerModal } from './components/AtomizerModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OwnerStockModal } from './components/OwnerStockModal';
import { PolicyPages, type PolicySlug } from './components/PolicyPages';
import { Footer } from './components/Footer';
import type {
  CartItem,
  CheckoutTarget,
  FragranceReview,
  NavTab,
  OrderConfirmation,
  OwnerSourcingEntry,
  SortOption,
} from './types';
import {
  getFragrancePath,
  getFragranceSeo,
  getStorefrontSeo,
  parseFragranceSlugFromPath,
  parseSizePreference,
} from './lib/seo';

const BAG_STORAGE_KEY = 'scent-vault-bag-v2';

function getPackKey(ids?: string[]): string {
  return ids && ids.length > 0 ? [...ids].sort().join(',') : '';
}

function parsePolicyFromPath(pathname: string): PolicySlug | null {
  const clean = pathname.replace(/\/+$/, '');
  if (clean === '/refund-policy') return 'refund-policy';
  if (clean === '/terms') return 'terms';
  if (clean === '/privacy') return 'privacy';
  return null;
}

function loadInitialBag(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(FRAGRANCES.map((f) => f.id));
    return parsed
      .filter(
        (entry): entry is CartItem =>
          entry &&
          typeof entry.id === 'string' &&
          validIds.has(entry.id) &&
          typeof entry.sizeMl === 'number' &&
          typeof entry.quantity === 'number' &&
          entry.quantity > 0,
      )
      .map((entry) =>
        Array.isArray(entry.pickedSampleIds)
          ? {
              ...entry,
              pickedSampleIds: entry.pickedSampleIds.filter(
                (id): id is string => typeof id === 'string' && validIds.has(id),
              ),
            }
          : entry,
      );
  } catch {
    return [];
  }
}

export default function App() {
  const [catalog, setCatalog] = useState<FragranceItem[]>(FRAGRANCES);
  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [activeView, setActiveView] = useState<AppSectionView>(() => {
    if (typeof window === 'undefined') return 'shop';
    return parsePolicyFromPath(window.location.pathname) ?? 'shop';
  });
  const [selectedFamily, setSelectedFamily] = useState<'All scents' | ScentFamily>('All scents');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchOpen, setSearchOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(new URLSearchParams(window.location.search).get('q')?.trim());
  });
  const [searchQuery, setSearchQuery] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
  });

  const [bag, setBag] = useState<CartItem[]>(loadInitialBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [activeScentId, setActiveScentId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const slug = parseFragranceSlugFromPath(window.location.pathname);
    if (!slug) return null;
    return FRAGRANCES.find((item) => item.id.toLowerCase() === slug)?.id ?? null;
  });
  const [initialScentSizeMl, setInitialScentSizeMl] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null;
    const slug = parseFragranceSlugFromPath(window.location.pathname);
    if (!slug) return null;
    const found = FRAGRANCES.find((item) => item.id.toLowerCase() === slug);
    return found ? parseSizePreference(found, window.location.pathname, window.location.search) : null;
  });
  const [atomizerScentId, setAtomizerScentId] = useState<string | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const isPoppingHistoryRef = useRef(false);
  const isInitialRouteSyncRef = useRef(true);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isOwnerRoute =
      window.location.pathname === '/owner' || window.location.hash === '#owner';
    const isFragranceRoute = Boolean(parseFragranceSlugFromPath(window.location.pathname));
    const isPolicyRoute = Boolean(parsePolicyFromPath(window.location.pathname));
    return !reduced && !isOwnerRoute && !isFragranceRoute && !isPolicyRoute;
  });
  const [heroRevealed, setHeroRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isOwnerRoute =
      window.location.pathname === '/owner' || window.location.hash === '#owner';
    const isFragranceRoute = Boolean(parseFragranceSlugFromPath(window.location.pathname));
    const isPolicyRoute = Boolean(parsePolicyFromPath(window.location.pathname));
    return reduced || isOwnerRoute || isFragranceRoute || isPolicyRoute;
  });
  const [ownerModalOpen, setOwnerModalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/owner' || window.location.hash === '#owner';
  });
  // Held strictly in React memory so refreshing re-locks owner stock editing & sourcing
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerSourcing, setOwnerSourcing] = useState<Record<string, OwnerSourcingEntry>>({});
  const [reviews, setReviews] = useState<FragranceReview[]>([]);
  const [updatingStockId, setUpdatingStockId] = useState<string | null>(null);

  const activeScent = useMemo(
    () => (activeScentId ? catalog.find((item) => item.id === activeScentId) ?? null : null),
    [activeScentId, catalog],
  );

  const atomizerScent = useMemo(
    () => (atomizerScentId ? catalog.find((item) => item.id === atomizerScentId) ?? null : null),
    [atomizerScentId, catalog],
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

    fetch('/api/reviews')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { reviews?: FragranceReview[] } | null) => {
        if (!cancelled && Array.isArray(data?.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {
        // Ignore offline review load failure
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stripeResult = params.get('stripe');
    if (stripeResult === 'success') {
      setBag([]);
      setToastMessage('Payment completed via Stripe. Thank you for your order!');
      params.delete('stripe');
      params.delete('session_id');
      const next = params.toString();
      window.history.replaceState(null, '', next ? `${window.location.pathname}?${next}` : window.location.pathname);
    } else if (stripeResult === 'cancelled') {
      setToastMessage('Stripe checkout was cancelled. Your bag is still saved.');
      params.delete('stripe');
      const next = params.toString();
      window.history.replaceState(null, '', next ? `${window.location.pathname}?${next}` : window.location.pathname);
    }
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

  useEffect(() => {
    const syncRoute = () => {
      const wantsOwner =
        window.location.pathname === '/owner' || window.location.hash === '#owner';
      if (wantsOwner && !ownerToken) {
        setOwnerModalOpen(true);
      }
      const policySlug = parsePolicyFromPath(window.location.pathname);
      const slug = parseFragranceSlugFromPath(window.location.pathname);
      const found = slug ? FRAGRANCES.find((item) => item.id.toLowerCase() === slug) ?? null : null;
      isPoppingHistoryRef.current = true;
      if (policySlug) {
        setActiveView(policySlug);
        setActiveScentId(null);
      } else {
        setActiveView((prev) =>
          prev === 'refund-policy' || prev === 'terms' || prev === 'privacy' ? 'shop' : prev,
        );
        setActiveScentId(found ? found.id : null);
      }
      setInitialScentSizeMl(
        found ? parseSizePreference(found, window.location.pathname, window.location.search) : null,
      );
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, [ownerToken]);

  // Keep URL bar in sync so every fragrance has its own shareable & indexable URL
  useEffect(() => {
    if (isInitialRouteSyncRef.current) {
      isInitialRouteSyncRef.current = false;
      return;
    }
    if (isPoppingHistoryRef.current) {
      isPoppingHistoryRef.current = false;
      return;
    }
    const currentPath = window.location.pathname;
    if (currentPath === '/owner') return;
    if (parsePolicyFromPath(currentPath) && !activeScentId) return;

    if (activeScentId) {
      const targetPath = getFragrancePath(activeScentId);
      if (currentPath !== targetPath) {
        setInitialScentSizeMl(null);
        window.history.pushState(null, '', targetPath);
      }
    } else if (parseFragranceSlugFromPath(currentPath)) {
      setInitialScentSizeMl(null);
      window.history.pushState(null, '', '/');
    }
  }, [activeScentId]);

  // Dynamically update document title, meta description, OpenGraph, canonical, and JSON-LD
  useEffect(() => {
    const origin = window.location.origin;
    const productReviews = activeScent
      ? reviews.filter((r) => r.productId === activeScent.id)
      : [];
    const reviewStats =
      productReviews.length > 0
        ? {
            count: productReviews.length,
            avg: productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length,
          }
        : undefined;
    if (activeView === 'refund-policy' || activeView === 'terms' || activeView === 'privacy') {
      const policyTitle =
        activeView === 'refund-policy'
          ? 'Refund & Return Policy — Cologne Row'
          : activeView === 'terms'
            ? 'Terms of Service — Cologne Row'
            : 'Privacy Policy — Cologne Row';
      document.title = policyTitle;
      return;
    }
    const seo = activeScent
      ? getFragranceSeo(activeScent, origin, activeScent.stock, reviewStats)
      : getStorefrontSeo(origin, catalog.length);

    document.title = seo.title;

    const upsertMeta = (selector: string, attrs: Record<string, string>) => {
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        document.head.appendChild(el);
      }
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, v);
      }
    };

    upsertMeta('meta[name="description"]', { name: 'description', content: seo.description });
    upsertMeta('meta[name="keywords"]', { name: 'keywords', content: seo.keywords });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: seo.ogType });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: seo.title });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: seo.description,
    });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: seo.canonicalUrl });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: seo.imageUrl });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: seo.title });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: seo.description,
    });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: seo.imageUrl });

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seo.canonicalUrl);

    if (seo.jsonLd.length > 0) {
      let script = document.getElementById('cr-jsonld');
      if (!script) {
        script = document.createElement('script');
        script.id = 'cr-jsonld';
        script.setAttribute('type', 'application/ld+json');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(seo.jsonLd.length === 1 ? seo.jsonLd[0] : seo.jsonLd);
    }
  }, [activeScent, activeView, catalog.length, reviews]);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        if (!ownerToken) {
          setOwnerModalOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [ownerToken]);

  useEffect(() => {
    if (!ownerToken) {
      setOwnerSourcing({});
      return;
    }
    let cancelled = false;
    fetch('/api/owner/sourcing', {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${ownerToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { sourcing?: Record<string, OwnerSourcingEntry> } | null) => {
        if (!cancelled && data?.sourcing && typeof data.sourcing === 'object') {
          setOwnerSourcing(data.sourcing);
        }
      })
      .catch(() => {
        if (!cancelled) setOwnerSourcing({});
      });
    return () => {
      cancelled = true;
    };
  }, [ownerToken]);

  const totalCatalogUnits = useMemo(
    () => catalog.reduce((sum, item) => sum + Math.max(0, item.stock), 0),
    [catalog],
  );

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag],
  );

  const newArrivals = useMemo(
    () => catalog.filter((item) => item.isNew).reverse(),
    [catalog],
  );

  const filteredFragrances = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const baseList = activeTab === 'new' ? newArrivals : catalog;
    const list = baseList.filter((item) => {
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
  }, [catalog, newArrivals, activeTab, selectedFamily, searchQuery, sortBy]);

  const scrollToTopInstant = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearPolicyUrl = () => {
    if (parsePolicyFromPath(window.location.pathname)) {
      window.history.pushState(null, '', '/');
    }
  };

  const scrollToCatalog = () => {
    clearPolicyUrl();
    setActiveView('shop');
    window.setTimeout(() => {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const openBuildView = () => {
    clearPolicyUrl();
    setActiveView('build');
    setSearchOpen(false);
    scrollToTopInstant();
  };

  const openLayerView = () => {
    clearPolicyUrl();
    setActiveView('layer');
    setSearchOpen(false);
    scrollToTopInstant();
  };

  const openClimateView = () => {
    clearPolicyUrl();
    setActiveView('climate');
    setSearchOpen(false);
    scrollToTopInstant();
  };

  const openRequestView = () => {
    clearPolicyUrl();
    setActiveView('request');
    setSearchOpen(false);
    scrollToTopInstant();
  };

  const openPolicyView = (policy: PolicySlug) => {
    setActiveScentId(null);
    setActiveView(policy);
    setSearchOpen(false);
    const targetPath = `/${policy}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    scrollToTopInstant();
  };

  const handleSelectTab = (tab: NavTab) => {
    clearPolicyUrl();
    const wasAway = activeView !== 'shop';
    setActiveView('shop');
    setActiveTab(tab);
    setSelectedFamily('All scents');
    if (tab === 'discover') {
      scrollToTopInstant();
    } else if (wasAway) {
      window.setTimeout(() => {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleSearch = () => {
    if (activeView !== 'shop') {
      setActiveView('shop');
      setSearchOpen(true);
      window.setTimeout(() => {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => {
          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
      return next;
    });
  };

  const addToBag = (
    item: FragranceItem,
    sizeMl = item.sizeMl,
    pickedSampleIds?: string[],
  ) => {
    const liveItem = catalog.find((f) => f.id === item.id) ?? item;
    if (liveItem.stock <= 0) {
      setToastMessage(`${liveItem.name} is currently out of stock`);
      return;
    }

    const variant =
      liveItem.variants.find((v) => v.sizeMl === sizeMl) ?? liveItem.variants[0];
    const extraNeeded = variant?.packCount ? variant.packCount - 1 : 0;
    if (extraNeeded > 0 && (!pickedSampleIds || pickedSampleIds.length !== extraNeeded)) {
      setActiveScentId(liveItem.id);
      setToastMessage(`Choose ${extraNeeded} more samples to build your ${liveItem.name} pack`);
      return;
    }

    const totalInBag = bag
      .filter((entry) => entry.id === liveItem.id)
      .reduce((sum, entry) => sum + entry.quantity, 0);
    if (totalInBag >= liveItem.stock) {
      setToastMessage(`Only ${liveItem.stock} left of ${liveItem.name}`);
      return;
    }

    const cleanPicks = extraNeeded > 0 ? [...pickedSampleIds!].sort() : undefined;
    const incomingKey = getPackKey(cleanPicks);

    setBag((prev) => {
      const idx = prev.findIndex(
        (entry) =>
          entry.id === item.id &&
          entry.sizeMl === variant.sizeMl &&
          getPackKey(entry.pickedSampleIds) === incomingKey,
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [
        ...prev,
        cleanPicks
          ? { id: item.id, sizeMl: variant.sizeMl, quantity: 1, pickedSampleIds: cleanPicks }
          : { id: item.id, sizeMl: variant.sizeMl, quantity: 1 },
      ];
    });
    setToastMessage(`Added ${liveItem.name} (${variant.sizeLabel}) to your bag`);
  };

  const updateQty = (id: string, sizeMl: number, delta: number, packKey = '') => {
    const liveItem = catalog.find((f) => f.id === id);
    const maxStock = liveItem?.stock ?? 99;
    setBag((prev) =>
      prev
        .map((entry) => {
          if (
            entry.id !== id ||
            entry.sizeMl !== sizeMl ||
            getPackKey(entry.pickedSampleIds) !== packKey
          ) {
            return entry;
          }
          const next = delta > 0 ? Math.min(entry.quantity + delta, maxStock) : entry.quantity + delta;
          return { ...entry, quantity: next };
        })
        .filter((entry) => entry.quantity > 0),
    );
  };

  const removeItem = (id: string, sizeMl: number, packKey = '') => {
    setBag((prev) =>
      prev.filter(
        (entry) =>
          !(
            entry.id === id &&
            entry.sizeMl === sizeMl &&
            getPackKey(entry.pickedSampleIds) === packKey
          ),
      ),
    );
  };

  const handleBuyNow = (
    item: FragranceItem,
    sizeMl = item.sizeMl,
    pickedSampleIds?: string[],
  ) => {
    const liveItem = catalog.find((f) => f.id === item.id) ?? item;
    if (liveItem.stock <= 0) {
      setToastMessage(`${liveItem.name} is currently out of stock`);
      return;
    }
    const variant =
      liveItem.variants.find((v) => v.sizeMl === sizeMl) ?? liveItem.variants[0];
    const extraNeeded = variant?.packCount ? variant.packCount - 1 : 0;
    if (extraNeeded > 0 && (!pickedSampleIds || pickedSampleIds.length !== extraNeeded)) {
      setActiveScentId(liveItem.id);
      setToastMessage(`Choose ${extraNeeded} more samples to build your ${liveItem.name} pack`);
      return;
    }

    setActiveScentId(null);
    setBagOpen(false);
    setCheckoutTarget({
      mode: 'single',
      items: [
        extraNeeded > 0 && pickedSampleIds
          ? {
              id: item.id,
              sizeMl: variant.sizeMl,
              quantity: 1,
              pickedSampleIds: [...pickedSampleIds].sort(),
            }
          : { id: item.id, sizeMl: variant.sizeMl, quantity: 1 },
      ],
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

  const clearOwnerUrl = () => {
    if (window.location.pathname === '/owner' || window.location.hash === '#owner') {
      window.history.replaceState(null, '', '/');
    }
  };

  const handleCloseOwnerModal = () => {
    setOwnerModalOpen(false);
    clearOwnerUrl();
  };

  const handleOwnerUnlocked = (token: string) => {
    setOwnerToken(token);
    setOwnerModalOpen(false);
    clearOwnerUrl();
    setToastMessage('Owner stock controls unlocked for this session.');
    window.setTimeout(() => scrollToCatalog(), 80);
  };

  const handleLockOwner = () => {
    setOwnerToken(null);
    setOwnerSourcing({});
    setToastMessage('Stock controls locked.');
  };

  const handleAdjustStock = async (item: FragranceItem, delta: number) => {
    if (!ownerToken || updatingStockId === item.id) return;
    setUpdatingStockId(item.id);
    try {
      const response = await fetch('/api/owner/stock', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ id: item.id, delta }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
        stock?: number;
        error?: string;
      };
      if (response.status === 401) {
        setOwnerToken(null);
        setOwnerSourcing({});
        setOwnerModalOpen(true);
        setToastMessage('Owner session expired. Please sign in again.');
        return;
      }
      if (!response.ok || typeof data.stock !== 'number') {
        setToastMessage(data.error || 'Could not update stock.');
        return;
      }
      setCatalog((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, stock: data.stock! } : entry,
        ),
      );
      setToastMessage(`${item.name} stock updated to ${data.stock}`);
    } catch {
      setToastMessage('Network error while updating stock.');
    } finally {
      setUpdatingStockId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0C0A] text-[#F5EFE6]">
      {showIntro && (
        <EntranceIntro
          onRevealStart={() => setHeroRevealed(true)}
          onComplete={() => {
            setHeroRevealed(true);
            setShowIntro(false);
          }}
        />
      )}
      <Header
        activeTab={activeTab}
        activeView={activeView}
        onSelectTab={handleSelectTab}
        onBuildClick={openBuildView}
        onLayerClick={openLayerView}
        onClimateClick={openClimateView}
        onRequestClick={openRequestView}
        searchOpen={searchOpen}
        onToggleSearch={handleToggleSearch}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="min-h-[calc(100vh-11rem)]">
        {activeView === 'build' ? (
          <BuildSection
            catalog={catalog}
            onQuickAdd={(item) => addToBag(item, item.sizeMl)}
            onExplore={(item) => setActiveScentId(item.id)}
          />
        ) : activeView === 'layer' ? (
          <LayeringLabSection
            catalog={catalog}
            onQuickAdd={(item) => addToBag(item, item.sizeMl)}
            onExplore={(item) => setActiveScentId(item.id)}
          />
        ) : activeView === 'climate' ? (
          <ClimateSection
            catalog={catalog}
            onQuickAdd={(item) => addToBag(item, item.sizeMl)}
            onExplore={(item) => setActiveScentId(item.id)}
          />
        ) : activeView === 'request' ? (
          <PreLaunchRequestSection catalog={catalog} ownerToken={ownerToken} />
        ) : activeView === 'refund-policy' ||
          activeView === 'terms' ||
          activeView === 'privacy' ? (
          <PolicyPages
            activePolicy={activeView}
            onSelectPolicy={openPolicyView}
            onBackToShop={() => {
              clearPolicyUrl();
              setActiveView('shop');
              scrollToTopInstant();
            }}
          />
        ) : (
          <>
            <Hero
              onDiscoverClick={scrollToCatalog}
              onBuildClick={openBuildView}
              revealReady={heroRevealed}
            />

            {activeTab === 'discover' && !searchQuery.trim() && (
              <NewArrivalsSection
                items={newArrivals}
                onViewAll={() => handleSelectTab('new')}
                onQuickAdd={(item) => addToBag(item, item.sizeMl)}
                onExplore={(item) => setActiveScentId(item.id)}
                onBuyNow={(item) => handleBuyNow(item, item.sizeMl)}
                ownerMode={Boolean(ownerToken)}
                ownerSourcing={ownerSourcing}
                updatingStockId={updatingStockId}
                onAdjustStock={handleAdjustStock}
              />
            )}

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
              ownerMode={Boolean(ownerToken)}
              ownerSourcing={ownerSourcing}
              totalCatalogUnits={totalCatalogUnits}
              updatingStockId={updatingStockId}
              onAdjustStock={handleAdjustStock}
              onLockOwner={handleLockOwner}
            />
          </>
        )}
      </main>

      <Footer
        onSelectTab={handleSelectTab}
        onBuildClick={openBuildView}
        onLayerClick={openLayerView}
        onClimateClick={openClimateView}
        onRequestClick={openRequestView}
        onOpenCheckout={handleOpenBagCheckout}
        onOpenPolicy={openPolicyView}
        onCopyrightTripleClick={() => {
          if (!ownerToken) setOwnerModalOpen(true);
        }}
      />

      <ScentDetailDrawer
        item={activeScent}
        catalog={catalog}
        reviews={activeScent ? reviews.filter((r) => r.productId === activeScent.id) : []}
        initialSizeMl={initialScentSizeMl}
        suspended={Boolean(atomizerScent)}
        onClose={() => setActiveScentId(null)}
        onCopyLink={(item) => {
          const url = `${window.location.origin}${getFragrancePath(item.id)}`;
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(url).catch(() => {});
          }
          setToastMessage(`Copied link for ${item.name}`);
        }}
        onAddToBag={(item, sizeMl, pickedSampleIds) => {
          addToBag(item, sizeMl, pickedSampleIds);
          setActiveScentId(null);
          setBagOpen(true);
        }}
        onBuyNow={handleBuyNow}
        onCheckAtomizer={(item) => setAtomizerScentId(item.id)}
      />

      <AtomizerModal
        item={atomizerScent}
        onClose={() => setAtomizerScentId(null)}
        onAddToBag={(item, sizeMl) => {
          const v = item.variants.find((x) => x.sizeMl === sizeMl) ?? item.variants[0];
          if (v?.packCount) {
            setActiveScentId(item.id);
            setToastMessage(`Choose ${v.packCount - 1} more samples to build your ${item.name} pack`);
            return;
          }
          addToBag(item, sizeMl);
          setActiveScentId(null);
          setBagOpen(true);
        }}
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
        onReviewPosted={(rev) => setReviews((prev) => [rev, ...prev])}
      />

      <OwnerStockModal
        open={ownerModalOpen}
        onClose={handleCloseOwnerModal}
        onUnlocked={handleOwnerUnlocked}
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
