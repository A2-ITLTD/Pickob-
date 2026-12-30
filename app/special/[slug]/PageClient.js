"use client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import CountdownCard from "@/components/offers/CountdownCard";
import ProductCard from "@/components/product/ProductCard";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SpecialPageClient() {
  const pathname = usePathname() || "";
  const slug = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    const idx = parts.indexOf("special");
    return idx >= 0 && parts[idx + 1] ? decodeURIComponent(parts[idx + 1]) : "";
  }, [pathname]);

  const [page, setPage] = useState(null);
  const [products, setProducts] = useState([]);
  const [serverTime, setServerTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const loadPage = useCallback(async () => {
    if (!slug || slug === "__placeholder__") return;
    try {
      const res = await fetch(
        `${API}/api/special-pages/${encodeURIComponent(slug)}`,
        { cache: "no-store" },
      );
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setServerTime(data.serverTime || null);
      setPage(data.page || null);
      setProducts(Array.isArray(data.products) ? data.products : []);
      setNotFound(false);
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="h-56 sm:h-72 rounded-2xl bg-gray-200 animate-pulse mb-10" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !page) {
    return (
      <main className="min-h-screen bg-gray-50 py-16 px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Offer page not found</h1>
        <Link
          href="/offers"
          className="inline-block mt-4 px-6 py-2.5 rounded-full bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
        >
          View All Offers
        </Link>
      </main>
    );
  }

  const isEnded = page.hasTimer && page.status === "ended";
  const isUpcoming = page.hasTimer && page.status === "upcoming";
  const showTimer = page.hasTimer && !isEnded && (page.offerEndAt || page.offerStartAt);

  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      {/* Banner + elevated countdown card merged across bottom edge */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <div className="relative">
          <div className="w-full rounded-2xl overflow-hidden bg-gradient-to-r from-orange-500 to-red-600 min-h-[180px] sm:min-h-[260px] flex items-center justify-center">
            {page.banner?.url ? (
              <img
                src={page.banner.url}
                alt={page.banner.alt || page.name}
                className="w-full h-auto max-h-[420px] object-cover"
              />
            ) : (
              <div className="p-8 text-center text-white">
                <h1 className="text-3xl sm:text-5xl font-bold">{page.name}</h1>
                {page.description && (
                  <p className="mt-2 text-white/90 max-w-2xl mx-auto">
                    {page.description}
                  </p>
                )}
              </div>
            )}
          </div>

          {showTimer && (
            <div className="relative -mt-8 sm:-mt-10 mx-auto max-w-xl px-4 z-10">
              <div className="text-center mb-1.5">
                <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-gray-900 text-white shadow">
                  {isUpcoming ? "Starts In" : "Offer Ends In"}
                </span>
              </div>
              <CountdownCard
                targetAt={isUpcoming ? page.offerStartAt : page.offerEndAt}
                serverTime={serverTime}
                onExpire={loadPage}
              />
            </div>
          )}
        </div>

        {isEnded && (
          <div className="mt-6 bg-white border-2 border-red-200 rounded-2xl p-6 text-center shadow-sm">
            <p className="text-2xl sm:text-3xl font-extrabold text-red-600 tracking-wide">
              OFFER ENDED
            </p>
            <p className="text-sm text-gray-500 mt-1">
              This timed offer has expired. Products below are shown at their regular prices.
            </p>
          </div>
        )}

        <div className="mt-8 mb-6 flex items-end justify-between gap-4">
          <div>
            {page.banner?.url && (
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                {page.name}
              </h1>
            )}
            {page.banner?.url && page.description && (
              <p className="text-gray-600 mt-1">{page.description}</p>
            )}
          </div>
          <span className="text-sm text-gray-500 whitespace-nowrap">
            {products.length} {products.length === 1 ? "product" : "products"}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <p className="text-gray-600">No products in this collection yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
