'use client';

import { Activity, MousePointerClick, Repeat2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { StorefrontEngagement } from '@/lib/storefrontEngagement';

export function StorefrontEngagementPanel({ data }: { data: StorefrontEngagement }) {
  return (
    <Card className="rounded-3xl border-slate-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Activity size={20} />
        </span>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-primary">App engagement</p>
          <h2 className="mt-2 text-lg font-black text-slate-900">Clicks, checkout & repeat visits</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            Measured from analytics-consented storefront sessions over the last {data.windowDays} days. These are observed rates, not predictions of an individual visitor.
          </p>
        </div>
      </div>

      {!data.available ? (
        <p role="status" className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {data.reason || 'App engagement data is currently unavailable.'}
        </p>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-400">
                <MousePointerClick size={14} /> Interactive click rate
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">{data.clickRate === null ? '—' : `${data.clickRate.toFixed(1)}%`}</p>
              <p className="mt-1 text-xs text-slate-500">
                {data.clickEngagedSessions.toLocaleString()} of {data.pageViewSessions.toLocaleString()} page-view sessions had an interactive click
              </p>
              <p className="mt-1 text-[10px] text-slate-400">{data.interactiveClicks.toLocaleString()} total recorded clicks; not ad-impression CTR</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-400">
                <Repeat2 size={14} /> Observed repeat-visit rate
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">{data.returningVisitorRate === null ? '—' : `${data.returningVisitorRate.toFixed(1)}%`}</p>
              <p className="mt-1 text-xs text-slate-500">
                {data.returningVisitors.toLocaleString()} of {data.visitors.toLocaleString()} visitors had multiple sessions in this reporting period
              </p>
              <p className="mt-1 text-[10px] text-slate-400">Historical behavior, not the probability a visitor will return later</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-400">
                <Activity size={14} /> Tracked funnel
              </p>
              <div className="mt-3 space-y-1.5 text-xs">
                {[
                  ['Product viewed', data.funnel.productViewers],
                  ['Added to cart', data.funnel.cartSessions],
                  ['Checkout started', data.funnel.checkoutSessions],
                  ['Order completed', data.funnel.purchasers]
                ].map(([label, count]) => (
                  <div key={label} className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">{label}</span>
                    <span className="font-bold text-slate-800">
                      {Number(count).toLocaleString()}
                      {data.visitors > 0 ? ` · ${(Number(count) / data.visitors * 100).toFixed(1)}%` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Visitors who decline analytics consent are excluded. “Interactive click rate” measures sessions with at least one click among sessions with a page view; it is not an advertising click-through rate.
          </p>
        </>
      )}
    </Card>
  );
}
