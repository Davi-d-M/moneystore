'use client';

import { useEffect, useState } from 'react';
import ProductCard from '@/components/home/ProductCard';
import { Button } from '@/components/ui/button';
import { isElectronicsProduct, isStorefrontProductVisible } from '@/lib/productVisibility';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
  image_url?: string;
  stock?: number;
  sizes?: string[];
  category?: string;
  sub_category?: string;
  brand?: string;
}

export default function AllProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [catalogNotConfigured, setCatalogNotConfigured] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadInventory() {
      setLoading(true);
      setLoadError(null);
      setCatalogNotConfigured(false);

      try {
        const response = await fetch('/api/catalog/products?limit=200', {
          cache: 'no-store',
          signal: AbortSignal.timeout(8_000)
        });
        const result = await response.json() as { products?: Product[]; error?: string };
        if (response.status === 503 && result.error === 'The product catalog is not configured.') {
          if (active) {
            setProducts([]);
            setCatalogNotConfigured(true);
          }
          return;
        }
        if (!response.ok) throw new Error(result.error || 'The product catalogue could not be loaded.');

        if (active) {
          setProducts((result.products || []).filter(isStorefrontProductVisible).filter(isElectronicsProduct));
          setLoadError(null);
          setCatalogNotConfigured(false);
        }
      } catch (err) {
        console.error('[Shop] Product catalogue request failed:', err);
        if (active) {
          setProducts([]);
          setCatalogNotConfigured(false);
          setLoadError(
            err instanceof Error && err.name === 'TimeoutError'
              ? 'The catalogue request timed out after 8 seconds. Please try again.'
              : 'The catalogue could not be loaded. Check the database connection and try again.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInventory();

    return () => {
      active = false;
    };
  }, [retryCount]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Catalog...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-16 px-4 sm:px-6 lg:px-8 text-left">
      <div className="mx-auto max-w-screen-2xl">
        {loadError && (
          <div role="alert" className="mb-8 flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 text-rose-900">
              <AlertCircle size={20} className="mt-0.5 shrink-0" />
              <p className="text-sm font-semibold">{loadError}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => setRetryCount(count => count + 1)} className="shrink-0 rounded-xl border-rose-300 bg-white text-rose-800">
              <RefreshCw size={15} className="mr-2" /> Try again
            </Button>
          </div>
        )}
        {catalogNotConfigured && (
          <div role="alert" className="mb-8 rounded-3xl border border-sky-200 bg-sky-50 p-7 sm:p-9">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-xl font-black text-slate-950">Connect the electronics catalog</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Product listings will appear here after the store catalog is connected.
              </p>
              {process.env.NODE_ENV === 'development' && (
                <p className="mt-4 rounded-xl bg-white px-4 py-3 text-left text-xs leading-5 text-slate-600">
                  Developer setup: add <code className="font-bold text-slate-900">NEXT_PUBLIC_SUPABASE_URL</code> and a public Supabase key to <code className="font-bold text-slate-900">.env.local</code>, then restart the dev server. Never put the service-role key in browser code.
                </p>
              )}
            </div>
          </div>
        )}
        <header className="mb-16 border-b border-slate-100 pb-10 flex flex-col md:flex-row justify-between items-end gap-6">
          <div>
            <h1 className="text-5xl font-black tracking-tighter text-foreground uppercase">Shop Electronics</h1>
            <p className="text-slate-500 mt-2 font-medium text-lg">Phones, laptops, TVs, audio and accessories across Kenya.</p>
          </div>
          <div className="text-right">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                  {catalogNotConfigured ? 'Catalog setup required' : loadError ? 'Catalog unavailable' : `${products.length} Items Available`}
              </span>
          </div>
        </header>

        {catalogNotConfigured || loadError ? null : products.length === 0 ? (
          <div className="text-center py-32 bg-slate-50 rounded-[3rem] border border-slate-100 shadow-inner">
            <p className="text-slate-400 font-black uppercase tracking-[0.2em]">No electronics are currently available.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {products.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
