'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import ProductCard from './ProductCard';
import { OB_OS } from '@/lib/onlineBarOS';
import {
  LayoutGrid,
  Search,
  ArrowUpDown,
  Filter,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Product as CatalogProduct } from '@/types/product';
import { getStartingPrice, getStoredVariantPrices } from '@/lib/productPricing';
import { isElectronicsProduct, isStorefrontProductVisible } from '@/lib/productVisibility';
import { isElectronicsProductCategory } from '@/lib/productCategories';
import { isAllowed } from '@/lib/consentService';
import { useSettings, type StoreSettings } from '@/lib/useSettings';
import type { HomepageCatalogState } from '@/components/home/catalogState';

type Product = CatalogProduct;

export default function ProductList({
  initialProducts,
  kicker,
  title,
  subtitle,
  categoryFilters,
  initialCatalogState
}: {
  initialProducts?: Product[];
  kicker?: string;
  title?: string;
  subtitle?: string;
  categoryFilters?: StoreSettings['catalog']['categories'];
  initialCatalogState?: HomepageCatalogState;
}) {
  const { settings } = useSettings();
  const categories = useMemo(() => [
    { id: 'all', label: 'All electronics' },
    ...(categoryFilters || settings.catalog.categories)
      .filter(category =>
        category.id.trim()
        && category.label.trim()
        && isElectronicsProductCategory(category.id)
      )
      .map(category => ({
        id: category.id.toLowerCase(),
        label: category.label
      }))
  ], [categoryFilters, settings.catalog.categories]);
  const [products, setProducts] = useState<Product[]>((initialProducts || []).filter(isElectronicsProduct));
  const [loading, setLoading] = useState(!initialCatalogState && !initialProducts?.length);
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [userTier, setUserTier] = useState('Explorer');

  // New Pro Filters
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState('all');

  const [error, setError] = useState<string | null>(() => {
    if (initialCatalogState?.status === 'unconfigured') {
      return 'Catalog unavailable: Supabase is not configured for this deployment. Product listings will appear once the catalog connection is configured.';
    }
    return initialCatalogState?.status === 'error' ? initialCatalogState.message : null;
  });
  const [configurationUnavailable, setConfigurationUnavailable] = useState(
    initialCatalogState?.status === 'unconfigured'
  );
  const [visibleCount, setVisibleCount] = useState(24);
  const lastTrackedSearchRef = useRef<string | null>(null);
  const categoryTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasInitialCatalog = Boolean(initialCatalogState) || Boolean(initialProducts?.length);

  const categoryCounts = useMemo(() => {
    const visibleProducts = products.filter(isStorefrontProductVisible);
    return new Map(categories.map(category => [
      category.id,
      category.id === 'all'
        ? visibleProducts.length
        : visibleProducts.filter(product => (product.category || '').toLowerCase() === category.id).length
    ]));
  }, [categories, products]);

  useEffect(() => {
    if (hasInitialCatalog && catalogRetry === 0) return;

    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);

    async function fetchInitialData() {
      setLoading(true);
      setError(null);
      setConfigurationUnavailable(false);
      try {
        const response = await fetch('/api/catalog/products?limit=100', {
          cache: 'no-store',
          signal: controller.signal
        });
        const result = await response.json() as { products?: Product[]; error?: string };
        if (!response.ok) {
          const isConfigurationError = response.status === 503 && /not configured/i.test(result.error || '');
          if (!isConfigurationError) console.error('Catalog API error:', result.error);
          if (active) {
            setError(result.error || 'The product catalog could not be loaded.');
            setProducts([]);
            setConfigurationUnavailable(isConfigurationError);
          }
        } else if (active) {
          setProducts((result.products || []).filter(isStorefrontProductVisible).filter(isElectronicsProduct));
        }

        // Loyalty tier is supplementary and must never delay the catalog first paint.
        const client = supabase;
        if (client) {
          void client.auth.getSession().then(async ({ data: { session } }) => {
            if (!session || !active) return;
            const { data } = await client.from('profiles').select('loyalty_points').eq('id', session.user.id).maybeSingle();
            if (!active) return;
            const pts = Number((data as { loyalty_points?: number } | null)?.loyalty_points || 0);
            if (pts >= 5000) setUserTier('Legend');
            else if (pts >= 2000) setUserTier('Diamond');
            else if (pts >= 1000) setUserTier('Gold');
            else if (pts >= 500) setUserTier('Silver');
          }).catch(() => undefined);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        if (active) {
          setError(controller.signal.aborted
            ? 'The catalog is taking longer than expected. Please try again.'
            : 'The product catalog could not be loaded. Please try again.');
          setProducts([]);
        }
      } finally {
        clearTimeout(timeout);
        if (active) setLoading(false);
      }
    }

    void fetchInitialData();

    // The catalog API is cached and bounded. Avoid opening a realtime socket on
    // the home page and refetching the entire catalog after every inventory edit.
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [catalogRetry, hasInitialCatalog]);

  // Listen for Global Search Event & URL Params
  useEffect(() => {
    // 1. Check URL Params on load
    if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const term = params.get('search');
        if (term) {
            setSearchQuery(term);
            setActiveCategory('all');
            setSelectedBrand('all');
        }
    }

    // 2. Listen for custom events (TOTAL FILTER RESET)
    const handleProductSearch = (e: Event) => {
        const customEvent = e as CustomEvent<{ query?: string }>;
        const query = customEvent.detail?.query || '';
        setSearchQuery(query);
        setActiveCategory('all');
        setSelectedBrand('all');
        setMinPrice('');
        setMaxPrice('');
        setInStockOnly(false);
    };

    window.addEventListener('ob-search', handleProductSearch);
    return () => window.removeEventListener('ob-search', handleProductSearch);
  }, []);

  const filteredProducts = useMemo(() => {
      let filtered = products.filter(isStorefrontProductVisible).filter(isElectronicsProduct);

      // 1. Category Filter
      if (activeCategory !== 'all') {
          filtered = filtered.filter(p => (p.category || '').toLowerCase() === (activeCategory || '').toLowerCase());
      }

      // 2. Search Filter
      if ((searchQuery || '').trim()) {
          const query = (searchQuery || '').toLowerCase();
          filtered = filtered.filter(p =>
            (p.name || '').toLowerCase().includes(query) ||
            (p.brand || '').toLowerCase().includes(query) ||
            (p.description || '').toLowerCase().includes(query) ||
            (p.category || '').toLowerCase().includes(query) ||
            (p.sub_category || '').toLowerCase().includes(query)
          );
      }

      // 3. Price Range Filter
      if (minPrice) {
          filtered = filtered.filter(p => getStartingPrice(p.price, getStoredVariantPrices(p.variant_prices), p.sizes) >= Number(minPrice));
      }
      if (maxPrice) {
          filtered = filtered.filter(p => getStartingPrice(p.price, getStoredVariantPrices(p.variant_prices), p.sizes) <= Number(maxPrice));
      }

      // 4. Stock Filter
      if (inStockOnly) {
          filtered = filtered.filter(p => (p.stock || 0) > 0);
      }

      // 5. Brand Filter
      if (selectedBrand !== 'all') {
          filtered = filtered.filter(p =>
            (p.brand?.trim() || (p.name || '').trim().split(' ')[0]).toLowerCase() === selectedBrand.toLowerCase()
          );
      }

      // 6. Sorting
      filtered.sort((a, b) => {
          const aPrice = getStartingPrice(a.price, getStoredVariantPrices(a.variant_prices), a.sizes);
          const bPrice = getStartingPrice(b.price, getStoredVariantPrices(b.variant_prices), b.sizes);
          if (sortBy === 'low-to-high') return aPrice - bPrice;
          if (sortBy === 'high-to-low') return bPrice - aPrice;
          return (b.created_at ? new Date(b.created_at).getTime() : b.id)
            - (a.created_at ? new Date(a.created_at).getTime() : a.id);
      });

      return filtered;
  }, [products, activeCategory, searchQuery, sortBy, minPrice, maxPrice, inStockOnly, selectedBrand]);

  // Extract unique brands (first word of product name)
  const brands = useMemo(() => {
      // Logic: Only show brands that exist in the active category
      const storefrontProducts = products.filter(isStorefrontProductVisible);
      const currentCategoryProds = activeCategory === 'all'
        ? storefrontProducts
        : storefrontProducts.filter(p => (p.category || '').toLowerCase() === activeCategory.toLowerCase());

      const allBrands = currentCategoryProds
        .map(p => p.brand?.trim() || (p.name || '').trim().split(' ')[0])
        .filter(Boolean);
      return ['all', ...Array.from(new Set(allBrands)).sort((a, b) => a.localeCompare(b))];
  }, [products, activeCategory]);

  useEffect(() => {
    setVisibleCount(24);
  }, [activeCategory, searchQuery, sortBy, minPrice, maxPrice, inStockOnly, selectedBrand]);

  // 3. 🚀 [MASTER_OS] Track Search & Discovery
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
        const query = searchQuery.trim().replace(/\s+/g, ' ').slice(0, 80);
        if (!supabase || !isAllowed('analytics')) return;
        if (query.length < 2 || query.includes('@') || /^[+0-9() .-]{7,}$/.test(query)) {
          lastTrackedSearchRef.current = null;
          return;
        }
        if (lastTrackedSearchRef.current === query) return;
        const { data: { session } } = await supabase.auth.getSession();
        let anonId: string | null = null;
        try {
            anonId = localStorage.getItem('ob_anonymous_id');
        } catch (error) {
            console.warn('[SearchAnalytics] Could not read anonymous analytics ID:', error);
        }

        const resultsCount = filteredProducts.length;
        lastTrackedSearchRef.current = query;

        await OB_OS.track('SEARCH_SUBMITTED', {
            userId: session?.user?.id,
            anonymousId: anonId || undefined,
            details: {
                query,
                analytics_consent: true,
                category: activeCategory,
                brand: selectedBrand,
                results_count: resultsCount
            }
        });

        if (resultsCount === 0 && query.length >= 3) {
            await OB_OS.track('ZERO_RESULTS', {
                userId: session?.user?.id,
                anonymousId: anonId || undefined,
                details: { query, path: window.location.pathname, analytics_consent: true }
            });
        }
    }, 1000); // 1s debounce to avoid spamming the log

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, activeCategory, selectedBrand, filteredProducts.length]);

  if (loading) {
    return (
      <div className="mx-auto max-w-screen-2xl space-y-8 px-4 py-10 sm:px-6" aria-busy="true">
        <div role="status" className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-500" />
          Loading the electronics catalog
        </div>
        <div className="flex items-center gap-3 overflow-hidden border-y border-slate-100 py-5">
          <div className="h-3 w-16 shrink-0 animate-pulse rounded bg-slate-100" />
          {[72, 112, 90, 124, 76, 108, 88].map((width, index) => (
            <div key={index} style={{ width }} className="h-11 shrink-0 animate-pulse rounded-full bg-slate-50" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-3">
              <div className="aspect-square animate-pulse rounded-xl bg-slate-50" />
              <div className="mt-4 h-3 w-4/5 animate-pulse rounded bg-slate-100" />
              <div className="mt-2 h-3 w-2/5 animate-pulse rounded bg-slate-50" />
              <div className="mt-4 h-9 animate-pulse rounded-lg bg-slate-50" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-screen-2xl px-3 pb-24 pt-6 text-left scroll-mt-32 sm:px-6" id="catalog-start">

    <header className="mb-8 space-y-2 px-2 sm:mb-10">
      <p className="text-xs font-black uppercase tracking-[0.22em] text-primary">{kicker || 'Apex Markets catalog'}</p>
      <h2 className="break-words text-3xl font-black uppercase leading-tight tracking-tight text-slate-950 sm:text-4xl">{title || 'Shop tech for every day'}</h2>
      <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">{subtitle || 'Compare electronics, check availability, and find the right device at the right price.'}</p>
    </header>

      {/* 1. Category Tabs */}
      <nav
        aria-label="Product categories"
        className="sticky top-[68px] z-40 -mx-3 mb-8 border-y border-slate-800 bg-[#091521]/95 px-3 text-white shadow-lg shadow-slate-950/10 backdrop-blur-xl sm:-mx-6 sm:top-[76px] sm:px-6 lg:-mx-8 lg:px-8"
      >
        <div className="scrollbar-hide no-scrollbar flex overflow-x-auto">
          {categories.map(category => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                ref={node => { categoryTabRefs.current[category.id] = node; }}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setActiveCategory(category.id);
                  setSearchQuery('');
                  setSelectedBrand('all');
                  categoryTabRefs.current[category.id]?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'center'
                  });
                }}
                className={cn(
                  'mb-[-1px] shrink-0 border-b-[3px] border-transparent px-3 py-4 text-sm font-semibold capitalize whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-300 sm:px-4 sm:text-base',
                  isActive
                    ? 'border-b-cyan-300 font-extrabold text-cyan-100'
                    : 'text-slate-300 hover:text-white'
                )}
              >
                {category.label}
                <span className={cn('ml-1 text-xs font-medium', isActive ? 'text-cyan-200' : 'text-slate-500')}>
                  {categoryCounts.get(category.id) ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 2. Pro Filters Bar */}
      <div className="mb-10 space-y-5 rounded-3xl border border-[#dce7ef] bg-gradient-to-br from-white to-[#f5f9fc] p-4 shadow-[0_16px_40px_-32px_rgba(15,35,55,.35)] animate-in fade-in slide-in-from-top-4 duration-700 sm:p-5">

          <div className="flex flex-col gap-3 lg:flex-row">
              {/* Search */}
              <div className="relative min-w-0 flex-1">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search phones, laptops, TVs, audio..."
                    aria-label="Search electronics"
                    className="h-12 rounded-xl border-slate-200 bg-white pl-11 text-sm font-medium placeholder:text-slate-400 focus-visible:ring-cyan-300"
                  />
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
              </div>

              {/* Price Range */}
              <div className="flex min-w-0 items-center gap-2">
                  <div className="relative w-full sm:w-32">
                      <Input
                        type="number"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        aria-label="Minimum price in Kenyan shillings"
                        placeholder="Min KSh"
                        className="h-12 rounded-xl border-slate-200 bg-white text-xs font-bold placeholder:text-slate-400 focus-visible:ring-cyan-300"
                      />
                  </div>
                  <span aria-hidden="true" className="text-slate-400">—</span>
                  <div className="relative w-full sm:w-32">
                      <Input
                        type="number"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        aria-label="Maximum price in Kenyan shillings"
                        placeholder="Max KSh"
                        className="h-12 rounded-xl border-slate-200 bg-white text-xs font-bold placeholder:text-slate-400 focus-visible:ring-cyan-300"
                      />
                  </div>
              </div>

              {/* Sort */}
              <div className="relative w-full lg:w-56">
                  <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                      <ArrowUpDown className="h-4 w-4 text-primary" />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort products"
                    className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-xs font-bold text-slate-700 outline-none transition focus:ring-2 focus:ring-cyan-300"
                  >
                      <option value="newest">Sort: Newest First</option>
                      <option value="low-to-high">Price: Low to High</option>
                      <option value="high-to-low">Price: High to Low</option>
                  </select>
              </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
              <label className="flex min-w-0 items-center gap-2 text-xs font-bold text-slate-600">
                  <Filter aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                  <span className="shrink-0">Brand</span>
                  <select
                    value={selectedBrand}
                    onChange={(event) => setSelectedBrand(event.target.value)}
                    aria-label="Filter by brand"
                    className="h-10 min-w-0 max-w-[14rem] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-cyan-300"
                  >
                    {brands.map(brand => <option key={brand} value={brand}>{brand === 'all' ? 'All brands' : brand}</option>)}
                  </select>
              </label>

              <button
                onClick={() => setInStockOnly(!inStockOnly)}
                type="button"
                aria-pressed={inStockOnly}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-slate-600 transition hover:bg-cyan-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                  <span className={cn("relative h-5 w-9 rounded-full transition-colors", inStockOnly ? "bg-primary" : "bg-slate-300")}>
                    <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform", inStockOnly ? "translate-x-4" : "translate-x-0.5")} />
                  </span>
                  <span>In stock only</span>
              </button>
              <p className="w-full text-[11px] font-medium text-slate-500 sm:w-auto">{filteredProducts.length} products</p>
          </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="space-y-12">
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {filteredProducts.slice(0, visibleCount).map((product) => (
              <ProductCard key={product.id} product={product} userTier={userTier} />
            ))}
          </div>

          {filteredProducts.length > visibleCount && (
            <div className="flex justify-center pt-8">
              <button
                onClick={() => setVisibleCount(v => v + 24)}
                className="px-10 py-4 rounded-2xl bg-white border border-slate-200/80 text-foreground font-black uppercase tracking-widest text-[10px] hover:bg-primary hover:text-white transition-all shadow-md active:scale-95 flex items-center gap-2"
              >
                Load More Products ({filteredProducts.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-40 text-center bg-white rounded-[4rem] border-4 border-dashed border-slate-100 shadow-inner relative overflow-hidden group">
          <div className="relative z-10 space-y-6">
              <div className="h-32 w-32 rounded-full bg-slate-50 flex items-center justify-center mx-auto shadow-sm group-hover:scale-110 transition-transform duration-700">
                <LayoutGrid className="h-12 w-12 text-slate-200" />
              </div>
              <div className="space-y-2 text-left sm:text-center px-6">
                  <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter">
                    {error ? 'Catalog unavailable' : searchQuery || activeCategory !== 'all' ? 'No matching products' : 'No products listed yet'}
                  </h3>
                  <p className="text-slate-400 text-sm font-medium italic max-w-xs mx-auto">
                    {error
                      ? 'The catalog could not be loaded. Please try again later.'
                      : searchQuery || activeCategory !== 'all'
                        ? 'Try changing your search or clearing the filters.'
                        : 'There are currently no products available to display.'}
                  </p>
              </div>
              {!error && (searchQuery || activeCategory !== 'all' || minPrice || maxPrice || inStockOnly || selectedBrand !== 'all') && <button
                onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                    setMinPrice('');
                    setMaxPrice('');
                    setInStockOnly(false);
                    setSelectedBrand('all');
                }}
                className="mt-8 px-10 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95"
              >
                  Clear All Filters
              </button>}
          </div>
          {/* Background Decorative Zap */}
          <Zap className="absolute -bottom-10 -right-10 h-64 w-64 text-slate-50/50 rotate-12 -z-0" />
        </div>
      )}

      {error && (
        <div className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-rose-100 bg-rose-50 p-5 text-center text-sm font-semibold text-rose-800">
          <p role="alert">{error}</p>
          {!configurationUnavailable && (
            <button
              type="button"
              onClick={() => setCatalogRetry(value => value + 1)}
              className="min-h-11 rounded-xl bg-primary px-6 text-xs font-black uppercase tracking-widest text-white transition-colors hover:bg-primary/90"
            >
              Try loading again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
