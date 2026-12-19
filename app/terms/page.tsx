"use strict";
import React from "react";

export default function TermsAndConditionsPage() {
  const lastUpdated = "August 2026";

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-slate-100">
        
        {/* Header Header */}
        <div className="border-b pb-6 mb-8">
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight uppercase">Terms & Conditions</h1>
          <p className="text-sm text-slate-400 mt-2">Last Updated: {lastUpdated}</p>
          <p className="text-slate-600 mt-4 leading-relaxed font-medium">
            Welcome to <strong>Apex Markets</strong>. By accessing our platform or placing an order, you agree to these terms. Please review them before shopping.
          </p>
        </div>

        {/* Legal Sections */}
        <div className="space-y-8 text-sm text-slate-600 leading-relaxed text-left">
          
          {/* Section 1 */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 uppercase tracking-tight">1. Scope of Service</h2>
            <p className="font-medium text-slate-500">
              Apex Markets provides an online storefront for electronics and accessories in Kenya. Product listings, specifications, prices, and availability may change. The details shown at checkout apply to your order.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 uppercase tracking-tight">2. Pricing & Currency</h2>
            <p className="font-medium text-slate-500">
              Prices are shown in <strong>Kenyan Shillings (KES)</strong>. If a listing contains an incorrect price or product detail, we may contact you to correct or cancel the affected order and arrange any necessary payment adjustment.
            </p>
          </section>

          {/* Section 3 - THE CRITICAL FINAL SALE CLAUSE */}
          <section className="p-5 bg-amber-50 border border-amber-200 rounded-xl">
            <h2 className="text-sm font-bold text-amber-900 uppercase tracking-wider mb-2">3. Returns, refunds, and exchanges</h2>
            <p className="text-amber-800 font-bold mb-2">
              Review product specifications, compatibility, quantity, delivery address, and total before placing an order.
            </p>
            <p className="text-amber-900 font-black bg-white border border-amber-200 p-3 rounded-lg italic">
              Contact support promptly if an item is incorrect, missing, or damaged. Requests are reviewed under the current returns and refunds policy.
            </p>
            <p className="text-amber-800 text-xs mt-2 leading-tight font-medium">
              See the <a className="font-bold underline" href="/returns">returns and refunds policy</a> for instructions and applicable conditions.
            </p>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 uppercase tracking-tight">4. Delivery, Shipping & Dispatch</h2>
            <p className="font-medium text-slate-500">
              Delivery availability, fees, and estimated times are shown at checkout. You are responsible for providing an accurate delivery address and reachable contact details. If a delivery is delayed or cannot be completed, contact support with your order number.
            </p>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 uppercase tracking-tight">5. Intellectual Property</h2>
            <p className="font-medium text-slate-500">
              Apex Markets and its licensors retain rights to the original content, branding, and software on this platform. Do not copy or reuse protected materials without permission.
            </p>
          </section>

          {/* Section 6 */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3 uppercase tracking-tight">6. Governing Law</h2>
            <p className="font-medium text-slate-500">
              These Terms & Conditions are constructed under and governed entirely by the laws of the <strong>Republic of Kenya</strong>. Any disputes or issues arising directly from your transactions or engagement with this storefront will fall under the exclusive jurisdiction of the competent local courts.
            </p>
          </section>

        </div>

        {/* Footer Attribution */}
        <div className="border-t mt-10 pt-6 text-center">
          <p className="text-xs font-black text-slate-400 tracking-wider uppercase">
            © {new Date().getFullYear()} Apex Markets. All Rights Reserved.
          </p>
        </div>

      </div>
    </div>
  );
}
