"use client";
import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import CountdownCard from "@/components/offers/CountdownCard";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function OffersPage() {
  const [items, setItems] = useState([]);
  const [serverTime, setServerTime] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOffers = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/special-pages`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setServerTime(data.serverTime || null);
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Special Offers
          </h1>
          <p className="text-gray-500 mt-2">
            Limited-time deals and curated collections on Pickob
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl h-80 animate-pulse border border-gray-100"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <p className="text-lg font-medium text-gray-700">
              No active offers right now.
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Check back soon for new limited-time deals!
            </p>
            <Link
              href="/products"
              className="inline-block mt-5 px-6 py-2.5 rounded-full bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((page) => {
              const imgUrl = page.cardImage?.url || page.banner?.url || "";
              const targetAt =
                page.status === "upcoming" ? page.offerStartAt : page.offerEndAt;
              return (
                <div
                  key={page._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-video bg-gray-100 overflow-hidden">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={page.cardImage?.alt || page.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 text-red-400 font-bold text-xl">
                        {page.name}
                      </div>
                    )}
                    {page.hasTimer && (
                      <span
                        className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow ${
                          page.status === "upcoming"
                            ? "bg-blue-600 text-white"
                            : "bg-orange-500 text-white"
                        }`}
                      >
                        {page.status === "upcoming" ? "Upcoming" : "Live Offer"}
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col items-center text-center gap-4">
                    <h2 className="text-xl font-bold text-gray-900">{page.name}</h2>
                    {page.hasTimer && targetAt && (
                      <CountdownCard
                        targetAt={targetAt}
                        serverTime={serverTime}
                        compact
                        className="w-full"
                        onExpire={loadOffers}
                      />
                    )}
                    <Link
                      href={`/special/${encodeURIComponent(page.slug)}/`}
                      className="mt-auto w-full py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
