'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Heart, Minus, Plus, Share2, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import ReviewSection from '@/components/product/ReviewSection';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { getStoredVariantPrices, getVariantPrice } from '@/lib/productPricing';
import { formatPrice, normalizeImage } from '@/lib/utils';
import { useSettings } from '@/lib/useSettings';
import type { Product } from '@/types/product';
import ProductTrustCard from '@/components/product/ProductTrustCard';

const hiddenSpecification = /\b(abv|alcohol|glassware|serve|sensory|sweetness|origin|terroir|drink|beverage|wine|beer|spirit)\b/i;

export default function ProductDetailClient({
  product,
  relatedProducts,
  reviewStats = { count: 0, rating: 0 }
}: {
  product: Product;
  relatedProducts: Product[];
  reviewStats?: { count: number; rating: number };
}) {
  const { settings } = useSettings();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const variants = product.sizes?.length ? product.sizes : [product.size_label || 'Standard'];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const images = Array.from(new Set([
    product.image || product.image_url,
    ...(product.images || []),
    ...(product.image_gallery || [])
  ].filter((image): image is string => typeof image === 'string' && image.trim().length > 0)
    .map(image => normalizeImage(image))));
  if (!images.length) images.push(normalizeImage(null));

  const variantPrices = getStoredVariantPrices(product.variant_prices);
  const price = getVariantPrice(product.price, variantPrices, selectedVariant);
  const inStock = Number(product.stock || 0) > 0;
  const isWishlisted = isInWishlist(product.id);
  const visibleSpecs = (product.specifications || [])
    .filter(spec => spec.key.trim() && spec.value.trim() && !hiddenSpecification.test(spec.key))
    .slice(0, 12);
  const condition = ['new', 'refurbished', 'used', 'open box'].includes((product.body || '').trim().toLowerCase())
    ? product.body
    : undefined;
  const warranty = product.region && /\b(month|year|warranty)\b/i.test(product.region)
    ? product.region
    : undefined;
  const storage = product.sweetness && /\b(GB|TB|RAM|SSD|HDD|DDR)\b/i.test(product.sweetness)
    ? product.sweetness
    : undefined;
  const technicalSpecs = [
    ...(product.brand ? [{ label: 'Brand', value: product.brand }] : []),
    ...(product.manufacturer ? [{ label: 'Manufacturer', value: product.manufacturer }] : []),
    ...('model_number' in product && typeof product.model_number === 'string' && product.model_number
      ? [{ label: 'Model', value: product.model_number }]
      : []),
    ...(product.origin ? [{ label: 'Country of manufacture', value: product.origin }] : []),
    ...(condition ? [{ label: 'Condition', value: condition }] : []),
    ...(warranty ? [{ label: 'Warranty', value: warranty }] : []),
    ...(storage ? [{ label: 'Storage / Memory', value: storage }] : []),
    ...(product.what_is_in_the_box ? [{ label: "What's in the box", value: product.what_is_in_the_box }] : []),
    ...visibleSpecs.map(spec => ({ label: spec.key, value: spec.value }))
  ];

  const handleAddToCart = async () => {
    setAdding(true);
    setError('');
    const result = await addToCart({
      id: product.id,
      name: product.name,
      price,
      base_price: price,
      image: normalizeImage(product.image || product.image_url),
      quantity,
      category: product.category,
      size: selectedVariant,
      wholesale_price: product.wholesale_price,
      wholesale_min_qty: product.wholesale_min_qty,
      stock: product.stock,
      variant_stock: product.variant_stock
    });
    setAdding(false);
    if (!result.ok) {
      setError(result.error || 'This product is currently unavailable.');
      return;
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  const toggleWishlist = () => {
    if (isWishlisted) {
      removeFromWishlist(product.id);
      return;
    }
    addToWishlist({
      id: product.id,
      name: product.name,
      price,
      image: normalizeImage(product.image || product.image_url),
      category: product.category
    });
  };

  const shareProduct = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: `View ${product.name} at Apex Markets`, url });
        setShareMessage('Product link shared.');
      } catch (shareError) {
        if (shareError instanceof Error && shareError.name !== 'AbortError') {
          console.error('[ProductDetail] Could not share product:', shareError);
          setShareMessage('Sharing is unavailable. Copy the page link from your browser.');
        }
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setShareMessage('Product link copied.');
    } catch (clipboardError) {
      console.error('[ProductDetail] Could not copy product link:', clipboardError);
      setShareMessage('Could not copy the product link. Copy it from your browser address bar.');
    }
  };

  const whatsappNumber = settings.contact.whatsapp.replace(/\D/g, '');
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi Apex Markets, I have a question about ${product.name}.`)}`
    : '/contact';

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link href="/shop" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-primary">
          <ChevronLeft size={18} /> Back to electronics
        </Link>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
              <Image
                src={images[activeImage]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-8"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous product image"
                    onClick={() => setActiveImage(index => (index - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow"
                  ><ChevronLeft size={20} /></button>
                  <button
                    type="button"
                    aria-label="Next product image"
                    onClick={() => setActiveImage(index => (index + 1) % images.length)}
                    className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow"
                  ><ChevronRight size={20} /></button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={activeImage === index}
                    onClick={() => setActiveImage(index)}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-2 ${activeImage === index ? 'border-primary' : 'border-slate-200'}`}
                  >
                    <Image src={image} alt="" fill className="object-contain p-2" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-primary">
                {product.category?.replaceAll('-', ' ') || 'Electronics'}
              </p>
              <h1 className="mt-2 text-3xl font-black uppercase leading-tight tracking-tight text-slate-950 sm:text-4xl">{product.name}</h1>
              <div className="mt-3 flex items-center gap-2 text-sm text-amber-500">
                <Star size={16} className="fill-current" />
                <span className="font-bold">{reviewStats.count ? reviewStats.rating : 'New'}</span>
                <span className="text-slate-400">({reviewStats.count} reviews)</span>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-4xl font-black tracking-tight text-slate-950">{formatPrice(price)}</span>
              {product.old_price && Number(product.old_price) > price && (
                <span className="text-lg font-bold text-slate-400 line-through">{formatPrice(product.old_price)}</span>
              )}
            </div>

            {product.description && <p className="whitespace-pre-line leading-7 text-slate-600">{product.description}</p>}

            {variants.length > 1 && (
              <fieldset>
                <legend className="mb-2 text-xs font-black uppercase tracking-widest text-slate-500">Choose a variant</legend>
                <div className="flex flex-wrap gap-2">
                  {variants.map(variant => (
                    <button
                      key={variant}
                      type="button"
                      aria-pressed={selectedVariant === variant}
                      onClick={() => setSelectedVariant(variant)}
                      className={`rounded-xl border px-4 py-3 text-sm font-bold ${selectedVariant === variant ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 text-slate-700'}`}
                    >
                      {variant} · {formatPrice(getVariantPrice(product.price, variantPrices, variant))}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {technicalSpecs.length > 0 && (
              <section aria-labelledby="product-specifications-title">
                <h2 id="product-specifications-title" className="mb-3 text-xs font-black uppercase tracking-widest text-slate-500">Product specifications</h2>
                <dl className="grid grid-cols-2 gap-3">
                  {technicalSpecs.map(spec => (
                    <div key={spec.label} className="rounded-xl bg-slate-50 p-3">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{spec.label}</dt>
                      <dd className="mt-1 break-words text-sm font-bold text-slate-800">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <ProductTrustCard product={product} />

            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-100 py-4">
              <p className={`text-sm font-bold ${inStock ? 'text-emerald-700' : 'text-rose-600'}`}>
                {inStock ? 'In stock and ready to ship' : 'Currently out of stock'}
              </p>
              {inStock && (
                <div className="flex items-center rounded-xl border border-slate-200">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(value => Math.max(1, value - 1))} className="p-3"><Minus size={16} /></button>
                  <span className="min-w-10 text-center text-sm font-black">{quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(value => Math.min(Number(product.stock), value + 1))} className="p-3"><Plus size={16} /></button>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button onClick={handleAddToCart} disabled={!inStock || adding} className="h-14 flex-1 rounded-xl text-sm font-black uppercase">
                {added ? <><Check className="mr-2" size={18} /> Added to cart</> : <><ShoppingCart className="mr-2" size={18} /> {adding ? 'Adding...' : 'Add to cart'}</>}
              </Button>
              <Button onClick={toggleWishlist} variant="outline" aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'} className="h-14 w-14 rounded-xl p-0">
                <Heart size={20} className={isWishlisted ? 'fill-rose-500 text-rose-500' : ''} />
              </Button>
              <Button onClick={shareProduct} variant="outline" aria-label="Share product" className="h-14 w-14 rounded-xl p-0">
                <Share2 size={20} />
              </Button>
            </div>
            {error && <p role="alert" className="text-sm font-semibold text-rose-700">{error}</p>}
            {shareMessage && <p role="status" className="text-sm text-slate-600">{shareMessage}</p>}

            <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
              <p className="flex items-start gap-2"><Truck size={18} className="shrink-0 text-primary" /> Delivery coverage and fee are confirmed at checkout; any published timing estimate appears after you select an area.</p>
              <p className="flex items-start gap-2"><ShieldCheck size={18} className="shrink-0 text-emerald-600" /> Pay through the payment provider shown at checkout. Contact us to confirm listing details before ordering.</p>
            </div>
            <a href={whatsappUrl} target={whatsappNumber ? '_blank' : undefined} rel={whatsappNumber ? 'noopener noreferrer' : undefined} className="block rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-50">
              Ask Apex Markets about this product
            </a>
          </div>
        </div>

        <section id="customer-reviews" className="mt-12">
          <ReviewSection productId={product.id} />
        </section>

        {relatedProducts.length > 0 && (
          <section className="mt-12" aria-labelledby="related-products-title">
            <h2 id="related-products-title" className="mb-5 text-2xl font-black uppercase text-slate-900">More electronics</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {relatedProducts.map(related => (
                <Link key={related.id} href={`/shop/${related.id}`} className="group">
                  <Card className="h-full overflow-hidden rounded-2xl border-slate-200 p-3 transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="relative aspect-square rounded-xl bg-slate-50">
                      <Image src={normalizeImage(related.image || related.image_url)} alt={related.name} fill className="object-contain p-4" />
                    </div>
                    <h3 className="mt-3 line-clamp-2 text-sm font-black uppercase text-slate-800 group-hover:text-primary">{related.name}</h3>
                    <p className="mt-1 font-bold text-slate-600">{formatPrice(related.price)}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
