import Link from 'next/link';
import { CircleHelp, FileCheck2, PackageCheck, ShieldCheck, Store } from 'lucide-react';
import type { Product } from '@/types/product';

function getSpecification(product: Product, pattern: RegExp): string | undefined {
  return product.specifications?.find(spec => pattern.test(spec.key.trim()))?.value.trim() || undefined;
}

function getProductCondition(product: Product): string | undefined {
  const savedCondition = getSpecification(product, /^condition$/i);
  if (savedCondition) return savedCondition;

  const legacyCondition = product.body?.trim();
  return legacyCondition && /^(new|refurbished|used|open[- ]box|pre[- ]owned)$/i.test(legacyCondition)
    ? legacyCondition
    : undefined;
}

function getProductWarranty(product: Product): string | undefined {
  const savedWarranty = getSpecification(product, /warranty/i);
  if (savedWarranty) return savedWarranty;

  return product.region && /\b(month|year|warranty)\b/i.test(product.region)
    ? product.region.trim()
    : undefined;
}

function getBoxContents(product: Product): string | undefined {
  return product.what_is_in_the_box?.trim()
    || getSpecification(product, /(in the box|included items|package contents)/i);
}

export default function ProductTrustCard({ product }: { product: Product }) {
  const brand = product.brand?.trim() || product.manufacturer?.trim()
    || getSpecification(product, /^(brand|manufacturer)$/i);
  const condition = getProductCondition(product);
  const warranty = getProductWarranty(product);
  const boxContents = getBoxContents(product);

  return (
    <section aria-labelledby="product-trust-title" className="rounded-2xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/60 to-cyan-50/70 p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
          <ShieldCheck aria-hidden="true" className="h-5 w-5" />
        </div>
        <div>
          <h2 id="product-trust-title" className="text-sm font-black uppercase tracking-wider text-slate-900">
            Product trust details
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            We show listing details as provided; missing information is not assumed.
          </p>
        </div>
      </div>

      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white bg-white/80 p-3">
          <dt className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <Store aria-hidden="true" className="h-3.5 w-3.5 text-violet-600" /> Store
          </dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">Apex Markets</dd>
        </div>
        <div className="rounded-xl border border-white bg-white/80 p-3">
          <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Brand / manufacturer</dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">{brand || 'Not listed'}</dd>
        </div>
        <div className="rounded-xl border border-white bg-white/80 p-3">
          <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Condition</dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">{condition || 'Not listed'}</dd>
        </div>
        <div className="rounded-xl border border-white bg-white/80 p-3">
          <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">Warranty</dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">{warranty || 'Not listed — ask us to confirm'}</dd>
        </div>
        <div className="rounded-xl border border-white bg-white/80 p-3 sm:col-span-2">
          <dt className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <PackageCheck aria-hidden="true" className="h-3.5 w-3.5 text-violet-600" /> What&apos;s in the box
          </dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">
            {boxContents || 'Not listed — contact us to confirm before ordering'}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
        <CircleHelp aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <p>Seller or independent brand-verification details are not recorded on this listing. Contact us if you need confirmation before buying.</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs font-bold">
        <Link href="/returns" className="inline-flex items-center gap-1.5 text-violet-700 underline decoration-violet-300 underline-offset-4 hover:text-violet-900">
          <FileCheck2 aria-hidden="true" className="h-3.5 w-3.5" /> Review return eligibility
        </Link>
        <Link href="/contact" className="text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-950">
          Ask Apex Markets before purchase
        </Link>
      </div>
    </section>
  );
}
