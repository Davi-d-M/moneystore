'use client';

import { Activity, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils';
import type { PurchaseIntentInsights } from '@/lib/purchasePropensity';

const bandStyles = {
  High: 'bg-emerald-100 text-emerald-800',
  Moderate: 'bg-amber-100 text-amber-900',
  Low: 'bg-slate-100 text-slate-700'
} as const;

function displayRate(rate: number | null): string {
  return rate === null ? 'Insufficient sample' : `${rate.toFixed(1)}%`;
}

export function PurchaseIntentPanel({ data }: { data: PurchaseIntentInsights }) {
  return (
    <Card className="rounded-3xl border-slate-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Activity size={20} />
        </span>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">Purchase-intent signals</p>
          <h2 className="mt-2 text-lg font-black text-slate-900">Who is buying again?</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            Transparent recency-and-repeat score from completed orders in the last 180 days. This is a relative signal, not a calibrated probability that a named customer will buy.
          </p>
        </div>
      </div>

      {!data.available ? (
        <p role="status" className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {data.reason || 'Purchase-intent data is currently unavailable.'}
        </p>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Eligible buyers scored</p>
              <p className="mt-2 text-2xl font-black text-slate-900">{data.scoredCustomers.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">Personalization opt-in and a completed order</p>
            </div>
            {data.validation.bands.map(band => (
              <div key={band.band} className="rounded-2xl bg-slate-50 p-4">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{band.band} score · historical check</p>
                <p className="mt-2 text-2xl font-black text-slate-900">{displayRate(band.purchaseRate)}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {band.sampleSize === null
                    ? `Fewer than ${data.validation.minimumSampleSize} comparable buyers`
                    : `${band.purchases?.toLocaleString()} of ${band.sampleSize.toLocaleString()} bought in the following ${data.validation.windowDays} days`}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50 p-4 text-sm leading-relaxed text-sky-950">
            <Info className="mt-0.5 shrink-0" size={17} />
            <p>
              Historical check scores buyers using only orders before the holdout period, then compares them with purchases in the following {data.validation.windowDays} days. Rates are hidden below {data.validation.minimumSampleSize} buyers. Basket values below are actual historical averages—not willingness-to-pay or a guaranteed forecast. Marketing opt-in is separate from personalization consent.
            </p>
          </div>

          {!data.customerRowsAvailable ? (
            <p role="status" className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              Customer-level scores and masked contacts are restricted to owners and admins. Aggregate score bands are shown above.
            </p>
          ) : data.customers.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              No returning customer has both a completed order in this period and personalization consent. Anonymous visitors and customers without that consent are not scored.
            </p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Intent signal</th>
                    <th className="py-3 pr-4">Orders · 180d</th>
                    <th className="py-3 pr-4">Historical spend</th>
                    <th className="py-3 pr-4">Avg basket</th>
                    <th className="py-3">Marketing consent</th>
                  </tr>
                </thead>
                <tbody>
                  {data.customers.map(customer => (
                    <tr key={customer.reference} className="border-b border-slate-50 align-top last:border-0">
                      <td className="py-4 pr-4">
                        <p className="font-bold text-slate-900">{customer.name}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Ref {customer.reference.slice(-6).toUpperCase()}{customer.maskedPhone ? ` · ${customer.maskedPhone}` : ''}
                        </p>
                      </td>
                      <td className="py-4 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${bandStyles[customer.band]}`}>
                          {customer.band} · {customer.score}/100
                        </span>
                        <p className="mt-2 max-w-56 text-xs leading-relaxed text-slate-500">{customer.signals.join(' · ')}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{customer.historyCoverage} order-history coverage</p>
                      </td>
                      <td className="py-4 pr-4 font-semibold text-slate-700">{customer.orderCount}</td>
                      <td className="py-4 pr-4 font-semibold text-slate-700">{formatPrice(customer.historicalSpend)}</td>
                      <td className="py-4 pr-4 font-semibold text-slate-700">
                        {customer.averageBasket === null ? 'Unavailable' : formatPrice(customer.averageBasket)}
                      </td>
                      <td className="py-4">
                        <span className={customer.marketingConsented ? 'font-bold text-emerald-700' : 'font-bold text-slate-500'}>
                          {customer.marketingConsented ? 'Yes' : 'No'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.scoredCustomers > data.customers.length && (
                <p className="mt-3 text-xs text-slate-500">Showing the top {data.customers.length} of {data.scoredCustomers} eligible customers.</p>
              )}
            </div>
          )}
        </>
      )}
    </Card>
  );
}
