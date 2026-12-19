'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight, Cpu, SlidersHorizontal, Sparkles } from 'lucide-react';
import ProductCard from '@/components/home/ProductCard';
import { Product } from '@/types/product';
import { isStorefrontProductVisible } from '@/lib/productVisibility';
import { getStartingPrice, getStoredVariantPrices } from '@/lib/productPricing';

type SortOrder = 'recommended' | 'price-ascending' | 'price-descending';

export default function CategoryCatalog({
  title,
  products,
  error
}: {
  title: string;
  products: Product[];
  error: string | null;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [typesOpen, setTypesOpen] = useState(true);
  const [selectedType, setSelectedType] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('recommended');

  const types = useMemo(
    () => Array.from(new Set(products
      .filter(isStorefrontProductVisible)
      .map(product => product.sub_category?.trim())
      .filter((type): type is string => Boolean(type))))
      .sort((a, b) => a.localeCompare(b)),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const availableProducts = products.filter(isStorefrontProductVisible);
    const filtered = selectedType
      ? availableProducts.filter(product => product.sub_category?.trim() === selectedType)
      : [...availableProducts];

    if (sortOrder === 'price-ascending') {
      filtered.sort((a, b) => getStartingPrice(a.price, getStoredVariantPrices(a.variant_prices), a.sizes) - getStartingPrice(b.price, getStoredVariantPrices(b.variant_prices), b.sizes));
    } else if (sortOrder === 'price-descending') {
      filtered.sort((a, b) => getStartingPrice(b.price, getStoredVariantPrices(b.variant_prices), b.sizes) - getStartingPrice(a.price, getStoredVariantPrices(a.variant_prices), a.sizes));
    }
    return filtered;
  }, [products, selectedType, sortOrder]);
  const catalogNotConfigured = Boolean(error?.toLowerCase().includes('not configured'));

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-950">
      <nav aria-label="Breadcrumb" className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-4 text-sm text-slate-500 sm:px-6 lg:px-8">
        <Link href="/" className="transition-colors hover:text-primary">Home</Link>
        <ChevronRight aria-hidden="true" size={15} />
        <span aria-current="page" className="capitalize">{title}</span>
      </nav>

      <section className="mx-auto max-w-7xl px-4 pt-2 sm:px-6 lg:px-8">
        <header className="relative isolate overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50 to-cyan-50 px-6 py-8 text-slate-950 shadow-xl shadow-violet-100/80 sm:px-9 sm:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-1/3 -z-10 h-56 w-56 rounded-full bg-cyan-400/25 blur-3xl" />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-violet-700">
                <Sparkles aria-hidden="true" size={14} />
                Apex Markets <span className="text-slate-400">/</span> Electronics
              </p>
              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                Find the right tech for how you work, create and connect.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-3 rounded-2xl border border-white/80 bg-white/70 px-4 py-3 text-sm text-slate-700 shadow-sm shadow-violet-100/70 backdrop-blur">
              <Cpu aria-hidden="true" size={19} className="text-violet-600" />
              <span>Electronics for everyday life</span>
            </div>
          </div>
        </header>

        {!error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm shadow-slate-200/60">
            {types.length > 0 ? (
              <button
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen(open => !open)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
              >
                <SlidersHorizontal aria-hidden="true" size={17} className="text-cyan-200" />
                Filters
                <ChevronDown aria-hidden="true" size={15} className={filtersOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
              </button>
            ) : <span />}
            <div className="ml-auto flex items-center gap-3">
              <span aria-live="polite" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'}
              </span>
              {visibleProducts.length > 0 && (
                <>
                  <label className="sr-only" htmlFor="category-sort">Sort products</label>
                  <select
                    id="category-sort"
                    value={sortOrder}
                    onChange={event => setSortOrder(event.target.value as SortOrder)}
                    className="min-h-11 max-w-[190px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price-ascending">Price: low to high</option>
                    <option value="price-descending">Price: high to low</option>
                  </select>
                </>
              )}
            </div>
          </div>
        )}

        {filtersOpen && types.length > 0 && !error && (
          <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <button
              type="button"
              aria-expanded={typesOpen}
              onClick={() => setTypesOpen(open => !open)}
              className="flex min-h-10 items-center gap-2 text-sm font-bold text-slate-800"
            >
              Filter by type
              <ChevronDown aria-hidden="true" size={16} className={typesOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
            </button>
            {typesOpen && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  aria-pressed={!selectedType}
                  onClick={() => setSelectedType('')}
                  className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${!selectedType ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-violet-400 hover:text-slate-950'}`}
                >
                  All types
                </button>
                {types.map(type => (
                  <button
                    type="button"
                    key={type}
                    aria-pressed={selectedType === type}
                    onClick={() => setSelectedType(current => current === type ? '' : type)}
                    className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${selectedType === type ? 'border-cyan-300 bg-cyan-50 text-indigo-950' : 'border-slate-200 bg-white text-slate-700 hover:border-violet-400 hover:text-slate-950'}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {error ? (
          <div role="alert" className="my-8 rounded-3xl border border-violet-200 bg-white p-7 shadow-sm sm:p-9">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                <Cpu aria-hidden="true" size={22} />
              </div>
              <h2 className="mt-4 text-xl font-black text-slate-950">
                {catalogNotConfigured ? 'Connect the electronics catalog' : 'The catalog is temporarily unavailable'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {catalogNotConfigured
                  ? 'Product listings will appear here after the store catalog is connected.'
                  : 'We could not load products right now. Please try again shortly.'}
              </p>
              {catalogNotConfigured && process.env.NODE_ENV === 'development' && (
                <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-left text-xs leading-5 text-slate-600">
                  Developer setup: add <code className="font-bold text-slate-900">NEXT_PUBLIC_SUPABASE_URL</code> and a public Supabase key to <code className="font-bold text-slate-900">.env.local</code>, then restart the dev server. Never put the service-role key in browser code.
                </p>
              )}
            </div>
          </div>
        ) : visibleProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {visibleProducts.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="my-8 rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <p className="text-lg font-bold text-slate-900">
              {selectedType ? `No products found for ${selectedType}.` : `No ${title.toLowerCase()} products are currently available.`}
            </p>
            {selectedType && (
              <button type="button" onClick={() => setSelectedType('')} className="mt-4 font-semibold text-violet-700 underline underline-offset-4">
                Clear type filter
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
