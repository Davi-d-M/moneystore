"use strict";
import React from "react";

export default function ShippingInfoPage() {
  const lastUpdated = "May 2026";

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-slate-100">
        
        {/* Header Section */}
        <div className="border-b pb-6 mb-8">
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Shipping & Delivery Info</h1>
          <p className="text-sm text-slate-400 mt-2">Last Updated: {lastUpdated}</p>
          <p className="text-slate-600 mt-4 leading-relaxed">
            Delivery availability, fees, and estimated timing depend on the delivery address, product, and shipping method. Confirm the current details at checkout before placing your order.
          </p>
        </div>

        {/* Delivery Zones Table */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-foreground mb-3">1. Shipping Timelines & Rates</h2>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-bold text-slate-700">Delivery Region</th>
                  <th className="px-4 py-3 text-left font-bold text-slate-700">Estimated Timeline</th>
                  <th className="px-4 py-3 text-left font-bold text-slate-700">Fulfillment Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                <tr>
                  <td className="px-4 py-3 font-medium text-foreground">Nairobi CBD & Environs (if eligible)</td>
                  <td className="px-4 py-3">Shown at checkout</td>
                  <td className="px-4 py-3">Local On-Demand Rider</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-foreground">Nairobi Suburbs (if eligible)</td>
                  <td className="px-4 py-3">Shown at checkout</td>
                  <td className="px-4 py-3">Standard Moto-Courier</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-foreground">Upcountry Kenya</td>
                  <td className="px-4 py-3">Confirmed at checkout</td>
                  <td className="px-4 py-3">Available courier options</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Essential Processing Alert */}
        <div className="p-5 bg-indigo-50 border border-indigo-100 rounded-xl mb-8">
          <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-2">⚡ Processing Cut-Off Times</h3>
            Delivery times are estimates, not guarantees. Check the current delivery option and estimated timing at checkout.
        </div>

        {/* Policy Body Layout */}
        <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
          
          {/* Section 2 */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3">2. Upcountry Pick-up Points</h2>
            <p>
              Orders outside local delivery zones may use a courier service. Available options, tracking details, and estimated delivery times are confirmed for your address at checkout or in your order updates.
            </p>
            <p className="mt-2">
              Follow the carrier&apos;s collection instructions and bring any information required to identify your parcel.
            </p>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3">3. Delivery Address Accuracy</h2>
            <p>
              To ensure zero delivery hiccups, please ensure your checkout parameters are perfectly accurate. Kindly provide precise details in your shipping forms, including specific estate names, court numbers, building names, apartment/house designations, or targeted shop locations. 
            </p>
            <p className="mt-2">
              Provide an accurate address and a reachable phone number. If delivery cannot be completed, contact support to confirm the next steps; additional delivery fees may apply where shown at checkout.
            </p>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-lg font-bold text-foreground mb-3">4. Delivery Inspection</h2>
            <p>
              Check the parcel and order contents when they are handed over. If anything is missing or damaged, contact support promptly with your order number and details.
            </p>
          </section>

        </div>

        {/* Footer Section */}
<div className="border-t mt-10 pt-6 text-center">
  <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
    © {new Date().getFullYear()} Apex Markets. All Rights Reserved.
  </p>
</div>
      </div>
    </div>
  );
}
