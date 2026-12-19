'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Gift, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice, normalizeImage } from '@/lib/utils';
import { supabase } from '@/lib/supabaseClient';
import { useSettings } from '@/lib/useSettings';
import { isElectronicsProduct, isStorefrontProductVisible } from '@/lib/productVisibility';

interface FeaturedProduct {
    id: number;
    name: string;
    price: number;
    image_url: string | null;
    category: string | null;
    sub_category?: string | null;
    brand?: string | null;
    stock?: number | null;
    status?: string | null;
    hide_product?: boolean | null;
    is_available_now?: boolean | null;
}

export default function NeuralHero() {
    const [featured, setFeatured] = React.useState<FeaturedProduct | null>(null);
    const [imageFailed, setImageFailed] = React.useState(false);
    const { settings, loading: settingsLoading } = useSettings();
    const homepage = settings.homepage;

    React.useEffect(() => {
        let active = true;
        async function loadFeaturedProduct() {
            if (settingsLoading) return;
            setFeatured(null);
            setImageFailed(false);
            if (!supabase) return;
            const { data, error } = await supabase
                .from('products')
                .select('id,name,price,image_url,category,sub_category,brand,stock,status,hide_product,is_available_now')
                .gt('stock', 0)
                .order('created_at', { ascending: false })
                .limit(100);
            if (error) {
                console.error('Could not load the homepage product feature:', error);
                return;
            }
            const products = (data || []) as FeaturedProduct[];
            const eligibleProducts = products.filter(product =>
                isStorefrontProductVisible(product)
                && isElectronicsProduct(product)
                && Number(product.stock) > 0
            );
            const selectedProduct = eligibleProducts.find(product =>
                String(product.id) === String(homepage.featured_product_id)
            ) || eligibleProducts[0];
            if (active && selectedProduct) setFeatured(selectedProduct);
        }
        void loadFeaturedProduct();
        return () => { active = false; };
    }, [homepage.featured_product_id, settingsLoading]);

    const imageUrl = featured?.image_url ? normalizeImage(featured.image_url) : '';
    const categories = [
            { label: 'Phones', href: '/shop/category/phones' },
            { label: 'Laptops', href: '/shop/category/laptops' },
            { label: 'TV & Audio', href: '/shop/category/tv-audio' },
            { label: 'Accessories', href: '/shop/category/accessories' }
        ];

    return (
        <div className="overflow-hidden">
            <section className="relative isolate overflow-hidden bg-[#07111f] px-4 py-10 text-white sm:px-8 sm:py-14 lg:px-12 lg:py-16">
                <div aria-hidden="true" className="storefront-grid-overlay pointer-events-none absolute inset-0 -z-10 opacity-[0.12]" style={{ backgroundSize: '48px 48px' }} />
                <div aria-hidden="true" className="storefront-accent-glow pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full blur-3xl sm:h-[32rem] sm:w-[32rem]" />
                <div aria-hidden="true" className="storefront-accent-glow pointer-events-none absolute -bottom-40 left-0 -z-10 h-72 w-72 rounded-full blur-3xl" />

                <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
                    <div className="min-w-0 space-y-7 sm:space-y-9">
                        <div className="storefront-accent-border storefront-accent-soft inline-flex max-w-full items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-sm sm:text-xs sm:tracking-[0.22em]">
                            <Sparkles aria-hidden="true" className="storefront-accent-text h-4 w-4 shrink-0" />
                            Electronics · Kenya-wide
                        </div>

                        <div className="max-w-3xl">
                            <h1 className="text-pretty break-words text-5xl font-black uppercase leading-[0.94] tracking-[-0.055em] text-white sm:text-6xl md:text-7xl xl:text-8xl">
                                Upgrade your
                                <span className="storefront-accent-text mt-1 block">everyday tech.</span>
                            </h1>
                            <p className="mt-6 max-w-xl text-pretty text-base font-medium leading-relaxed text-slate-300 sm:text-lg md:text-xl">
                                Shop phones, laptops, TVs and accessories with checkout, delivery options and support across Kenya.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                            <Link href="/shop" className="w-full sm:w-auto">
                                <Button className="h-14 w-full rounded-2xl bg-primary px-7 text-sm font-black uppercase tracking-wider text-primary-foreground shadow-[0_0_30px_color-mix(in_srgb,var(--brand-accent)_28%,transparent)] hover:brightness-110 sm:h-16 sm:px-9">
                                    Shop electronics <ArrowRight className="ml-3 h-5 w-5" />
                                </Button>
                            </Link>
                            <Link href="/shop/category/sale" className="w-full sm:w-auto">
                                <Button variant="outline" className="storefront-accent-border h-14 w-full rounded-2xl border bg-white/5 px-7 text-sm font-black uppercase tracking-wider text-white hover:bg-white/10 sm:h-16 sm:px-8">
                                    <Gift className="mr-2 h-4 w-4" /> Shop deals
                                </Button>
                            </Link>
                        </div>

                        <a href="#home-categories" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 transition hover:text-cyan-200">
                            Shop by category <ArrowDown aria-hidden="true" className="h-4 w-4" />
                        </a>
                    </div>

                    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
                        <div className="storefront-accent-border relative min-h-[19rem] overflow-hidden rounded-[2rem] border bg-[radial-gradient(ellipse_at_55%_42%,rgba(34,211,238,.16),transparent_44%),linear-gradient(145deg,#102338,#0a1422_65%,#0d1b2b)] p-5 shadow-[0_30px_90px_-40px_rgba(34,211,238,.35)] sm:min-h-[27rem] sm:rounded-[2.75rem] sm:p-8">
                            <div aria-hidden="true" className="storefront-accent-border absolute -right-10 -top-10 h-48 w-48 rounded-full border-[28px] sm:h-64 sm:w-64" />
                            <div aria-hidden="true" className="storefront-accent-glow absolute -bottom-20 -left-16 h-56 w-56 rounded-full blur-2xl sm:h-72 sm:w-72" />

                            {imageUrl && !imageFailed ? (
                                <Image
                                    src={imageUrl}
                                    alt={featured?.name || 'Featured electronics'}
                                    fill
                                    unoptimized
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                    onError={() => setImageFailed(true)}
                                    className="object-contain px-8 pt-7 pb-28 drop-shadow-[0_24px_36px_rgba(0,0,0,.24)] sm:px-12 sm:pt-10 sm:pb-32"
                                    priority
                                />
                            ) : (
                                <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                                    <div className="storefront-accent-border storefront-accent-soft h-40 w-40 rounded-full border shadow-[0_0_70px_rgba(0,0,0,.15)] backdrop-blur-sm sm:h-60 sm:w-60" />
                                    <div className="storefront-accent-border absolute h-28 w-20 rounded-[1.25rem] border bg-gradient-to-br from-slate-200/30 to-white/5 shadow-xl rotate-[-8deg] sm:h-40 sm:w-28 sm:rounded-[1.75rem]" />
                                    <Sparkles aria-hidden="true" className="storefront-accent-text absolute right-[17%] top-[17%] h-8 w-8 sm:h-12 sm:w-12" />
                                </div>
                            )}

                            <div className="absolute inset-x-4 bottom-4 z-10 flex min-w-0 items-end justify-between gap-3 rounded-2xl border border-white/10 bg-[#07111f]/85 p-4 shadow-xl backdrop-blur-xl sm:inset-x-6 sm:bottom-6 sm:p-5">
                                <div className="min-w-0">
                                    <p className="storefront-accent-text text-[9px] font-black uppercase tracking-[0.18em] sm:text-[10px] sm:tracking-[0.22em]">
                                        {featured?.category || 'Electronics'}
                                    </p>
                                    <h2 className="mt-1 truncate text-base font-black leading-tight text-white sm:text-xl">
                                        {featured?.name || 'Explore electronics'}
                                    </h2>
                                    {featured && <p className="mt-1 text-sm font-bold text-slate-300">{formatPrice(featured.price)}</p>}
                                </div>
                                <Link href={featured ? `/shop/${featured.id}` : '/shop'} aria-label={featured ? `View ${featured.name}` : 'Browse electronics'} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground transition hover:brightness-110">
                                    <ArrowRight aria-hidden="true" className="h-5 w-5" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <nav id="home-categories" aria-label="Shop by category" className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-7 sm:gap-4 sm:px-8 sm:py-10 lg:grid-cols-4 lg:px-12">
                {categories.map(category => (
                    <Link key={category.label} href={category.href} className="group flex min-h-24 min-w-0 items-center justify-between gap-2 rounded-2xl border border-slate-700 bg-[#0d1b2a] p-3 shadow-sm transition lg:hover:-translate-y-1 lg:hover:border-cyan-300/60 lg:hover:shadow-[0_12px_30px_-18px_rgba(34,211,238,.45)] sm:min-h-28 sm:gap-3 sm:rounded-3xl sm:p-6">
                        <span className="break-words text-lg font-black uppercase leading-tight tracking-tight text-slate-100 sm:text-xl">{category.label}</span>
                        <span aria-hidden="true" className="storefront-accent-border storefront-accent-soft storefront-accent-text grid h-8 w-8 shrink-0 place-items-center rounded-full border transition sm:h-9 sm:w-9 lg:group-hover:bg-primary lg:group-hover:text-primary-foreground">
                            <ArrowRight className="h-4 w-4" />
                        </span>
                    </Link>
                ))}
            </nav>
        </div>
    );
}
