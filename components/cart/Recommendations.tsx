"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { formatPrice, normalizeImage } from '@/lib/utils';
import { ShoppingCart, ArrowRight, Loader2, Zap, Gift } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { useCart, CartItem } from '@/context/CartContext';
import { isElectronicsProduct, isStorefrontProductVisible } from '@/lib/productVisibility';

interface RecommendedProduct {
  id: number | string;
  name: string;
  price: number;
  image_url: string;
  category: string;
  sub_category?: string | null;
  brand?: string | null;
  stock?: number | null;
  status?: string | null;
  hide_product?: boolean | null;
  is_available_now?: boolean | null;
}

export default function Recommendations() {
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { cart, addToCart } = useCart();

  useEffect(() => {
    async function fetchRecommended() {
      if (!supabase) {
        setProducts([]);
        setError('Product recommendations are unavailable because the catalog is not connected.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const { data, error: queryError } = await supabase
          .from('products')
          .select('id,name,price,image_url,category,sub_category,brand,stock,status,hide_product,is_available_now')
          .gt('stock', 0)
          .order('created_at', { ascending: false })
          .limit(100);

        if (queryError) throw queryError;
        const inCart = new Set(cart.map(item => String(item.id)));
        const recommendations = ((data || []) as unknown as RecommendedProduct[])
          .filter(product =>
            isStorefrontProductVisible(product)
            && isElectronicsProduct(product)
            && Number(product.stock) > 0
            && !inCart.has(String(product.id))
          )
          .slice(0, 4);
        setProducts(recommendations);
      } catch (err) {
        console.error("Recommendations query failed:", err);
        setProducts([]);
        setError('Unable to load recommendations from the product catalog.');
      } finally {
        setLoading(false);
      }
    }

    fetchRecommended();
  }, [cart]);

  if (loading) {
    return (
      <div className="mt-16 flex justify-center py-20 bg-slate-50 rounded-[3rem] border border-dashed border-slate-200">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  if (error) {
    return <p role="status" className="mt-8 text-center text-sm text-slate-500">{error}</p>;
  }

  if (products.length === 0) {
    return <p role="status" className="mt-8 text-center text-sm text-slate-500">No in-stock electronics recommendations are available.</p>;
  }

  return (
    <div className="mt-20 space-y-10">
      <div className="flex items-center justify-between px-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.3em]">
            <Gift size={14} /> ELECTRONICS THAT WORK WELL TOGETHER
          </div>
          <h2 className="text-3xl font-black text-foreground uppercase tracking-tighter">Recommended Electronics</h2>
        </div>
        <Link href="/shop/category/accessories" className="group flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 hover:text-primary transition-colors">
          Browse Accessories <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <Card key={String(product.id)} className="group rounded-[2.5rem] bg-white border border-slate-100 shadow-sm hover:shadow-2xl hover:border-primary/20 transition-all overflow-hidden flex flex-col">
            <div className="block aspect-square bg-slate-50 relative overflow-hidden">
                <Image
                    src={product.image_url ? normalizeImage(product.image_url) : '/images/NoImage.avif'}
                    alt={product.name}
                    fill
                    className="object-contain p-8 group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4 h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-sm">
                    <Zap size={14} className="fill-current" />
                </div>
            </div>
            <CardContent className="p-6 flex-1 flex flex-col text-left">
              <div className="flex-1 space-y-1 mb-4">
                <p className="text-[10px] font-black text-primary uppercase tracking-widest leading-none">{product.category}</p>
                <h3 className="text-sm font-black text-foreground uppercase truncate group-hover:text-primary transition-colors">{product.name}</h3>
                <p className="text-lg font-black text-primary">{formatPrice(product.price)}</p>
              </div>
              <Button
                onClick={() => {
                  addToCart({
                    id: Number(product.id),
                    name: product.name,
                    price: product.price,
                    base_price: product.price,
                    image: product.image_url ? normalizeImage(product.image_url) : '/images/NoImage.avif',
                    quantity: 1,
                    category: product.category || 'Accessories'
                  } as CartItem);
                }}
                className="w-full h-12 rounded-2xl bg-slate-900 text-white font-black uppercase text-[9px] tracking-widest hover:bg-primary transition-all shadow-sm active:scale-95 flex items-center justify-center gap-2"
              >
                <ShoppingCart size={14} /> Add to Cart
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
