"use client";
import React, { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function syncProductSpecialPageOffers(productId, assignments) {
  if (!productId || !Array.isArray(assignments)) return;
  const res = await fetch(`${API}/api/special-pages/admin/sync-product/${productId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ assignments }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Could not sync special pages");
  }
}

export default function SpecialPageSelector({
  productId = null,
  defaultPrice = "",
  value = [], // [{ specialPageId, offerPrice }]
  onChange,
}) {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${API}/api/special-pages/admin/all`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data.items) ? data.items : [];
        if (!active) return;
        setPages(items);

        // Pre-populate existing assignments for this product when editing
        if (productId && value.length === 0 && onChange) {
          const initial = [];
          for (const page of items) {
            const match = (page.offerItems || []).find((row) => {
              const pid =
                row.productId && typeof row.productId === "object"
                  ? row.productId._id
                  : row.productId;
              return String(pid) === String(productId);
            });
            if (match) {
              initial.push({
                specialPageId: String(page._id),
                offerPrice: match.offerPrice ?? "",
              });
            }
          }
          if (initial.length > 0) onChange(initial);
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [productId]);

  const togglePage = (page) => {
    const spId = String(page._id);
    const exists = value.some((row) => String(row.specialPageId) === spId);
    if (exists) {
      onChange?.(value.filter((row) => String(row.specialPageId) !== spId));
    } else {
      onChange?.([
        ...value,
        {
          specialPageId: spId,
          offerPrice: defaultPrice !== "" && defaultPrice != null ? defaultPrice : "",
        },
      ]);
    }
  };

  const updateOfferPrice = (spId, priceVal) => {
    onChange?.(
      value.map((row) =>
        String(row.specialPageId) === String(spId)
          ? { ...row, offerPrice: priceVal }
          : row,
      ),
    );
  };

  if (loading) {
    return <p className="text-xs text-gray-400">Loading special pages...</p>;
  }
  if (pages.length === 0) {
    return (
      <p className="text-xs text-gray-400">
        No special pages yet. Create one in Dashboard → Special Pages & Offers.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {pages.map((page) => {
        const spId = String(page._id);
        const entry = value.find((row) => String(row.specialPageId) === spId);
        const checked = Boolean(entry);
        return (
          <div
            key={spId}
            className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border border-gray-200 bg-gray-50"
          >
            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => togglePage(page)}
              />
              <span className="font-medium">{page.name}</span>
              {page.hasTimer && (
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 font-semibold">
                  Timed
                </span>
              )}
            </label>
            {checked && page.hasTimer && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-gray-600">Offer ৳</span>
                <input
                  type="number"
                  value={entry.offerPrice ?? ""}
                  onChange={(e) => updateOfferPrice(spId, e.target.value)}
                  className="w-24 px-2 py-1 border border-gray-300 rounded text-sm bg-white"
                  placeholder={defaultPrice !== "" && defaultPrice != null ? String(defaultPrice) : "0"}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
