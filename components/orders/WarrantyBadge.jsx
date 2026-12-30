"use client";
import React from "react";

function formatShortDate(dateVal) {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function WarrantyBadge({ warranty, compact = false }) {
  if (!warranty || warranty.status === "none") {
    return <span className="text-xs text-gray-400">—</span>;
  }

  const expiry = formatShortDate(warranty.endsAt);

  if (warranty.status === "voided") {
    return (
      <span
        className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-200 text-gray-700"
        title={warranty.reason || "Voided"}
      >
        Void / Returned
      </span>
    );
  }

  if (warranty.status === "pending") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600">
        {warranty.label} (starts on delivery)
      </span>
    );
  }

  if (warranty.status === "expired") {
    const ago = Math.abs(warranty.daysRemaining || 0);
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-700">
        Expired{ago > 0 ? ` ${ago}d ago` : ""}
      </span>
    );
  }

  if (warranty.status === "expiring_soon") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-100 text-orange-700">
        {warranty.daysRemaining}d left{!compact && expiry ? ` (${expiry})` : ""}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-100 text-green-700">
      {warranty.daysRemaining}d left{!compact && expiry ? ` (Exp ${expiry})` : ""}
    </span>
  );
}
