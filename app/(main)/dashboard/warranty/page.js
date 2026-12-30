"use client";
import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { FiSearch, FiEye, FiFileText, FiX, FiExternalLink, FiShield, FiMoreVertical } from "react-icons/fi";
import toast from "react-hot-toast";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "expiring_soon", label: "Expiring Soon" },
  { key: "expired", label: "Expired" },
  { key: "pending", label: "Pending Delivery" },
  { key: "voided", label: "Void / Returned" },
];

function WarrantyStatusCell({ warranty }) {
  if (!warranty || warranty.status === "none") {
    return <span className="text-xs text-gray-400">No warranty</span>;
  }
  if (warranty.status === "voided") {
    return (
      <div>
        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-200 text-gray-700">
          Void / Returned
        </span>
        {warranty.reason && (
          <p className="text-[11px] text-gray-400 mt-0.5 truncate max-w-[140px]">
            {warranty.reason}
          </p>
        )}
      </div>
    );
  }
  if (warranty.status === "pending") {
    return (
      <div>
        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
          Not Started
        </span>
        <p className="text-[11px] text-gray-400 mt-0.5">Starts on delivery</p>
      </div>
    );
  }
  if (warranty.status === "expired") {
    const ago = Math.abs(warranty.daysRemaining || 0);
    return (
      <div>
        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-700">
          Expired
        </span>
        <p className="text-[11px] text-red-500 mt-0.5">{ago}d ago</p>
      </div>
    );
  }
  if (warranty.status === "expiring_soon") {
    return (
      <div>
        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-100 text-orange-700">
          Expiring Soon
        </span>
        <p className="text-[11px] text-orange-600 mt-0.5">
          {warranty.daysRemaining} days left
        </p>
      </div>
    );
  }
  return (
    <div>
      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-100 text-green-700">
        Active
      </span>
      <p className="text-[11px] text-green-700 mt-0.5">
        {warranty.daysRemaining} days left
      </p>
    </div>
  );
}

export default function WarrantyCheckPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentModal, setPaymentModal] = useState(null);
  const [actionKey, setActionKey] = useState(null);
  const [startModal, setStartModal] = useState(null);
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: query.trim(),
        status: statusFilter,
        limit: "50",
      });
      const res = await fetch(`${API}/api/admin/warranty?${params}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setRows(Array.isArray(data.rows) ? data.rows : []);
    } catch {
      toast.error("Could not load warranty list");
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter]);

  useEffect(() => {
    const t = setTimeout(loadRows, 250);
    return () => clearTimeout(t);
  }, [loadRows]);

  const handleStartWarranty = async () => {
    if (!startModal) return;
    try {
      const res = await fetch(
        `${API}/api/admin/orders/${startModal.orderId}/warranty`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            action: "start",
            deliveredAt: startDate,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success("Warranty start date updated");
      setStartModal(null);
      loadRows();
    } catch (err) {
      toast.error(err.message || "Could not start warranty");
    }
  };

  const handleVoidWarranty = async (row) => {
    const reason = window.prompt(
      `Void warranty for "${row.title}"? Enter reason:`,
      "Returned / refunded",
    );
    if (reason === null) return;
    try {
      const res = await fetch(
        `${API}/api/admin/orders/${row.orderId}/warranty`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            action: "void",
            reason,
            itemIndex: row.itemIndex,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success("Warranty voided");
      loadRows();
    } catch (err) {
      toast.error(err.message || "Could not void warranty");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FiShield className="text-rose-600" /> Warranty & Invoice Check
          </h1>
          <p className="text-sm text-gray-500">
            Search by Order ID, Invoice ID, or Phone number — manually start or void warranty independently of Pathao status.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-5 space-y-3">
        <div className="relative max-w-md">
          <FiSearch className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pk100593, INV-100593, or phone..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-rose-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[900px]">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3">Invoice / Order</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Warranty</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                  No matching orders found.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={`${row.orderId}-${row.itemIndex}`} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/orders/${row.orderId}`}
                      className="font-mono text-xs font-bold text-gray-900 hover:text-rose-600 block"
                    >
                      {row.invoiceNo}
                    </Link>
                    <span className="font-mono text-[11px] text-gray-500">
                      {row.orderNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-[200px]">
                    {row.productId ? (
                      <Link
                        href={`/product/${row.productId}/`}
                        target="_blank"
                        rel="noreferrer"
                        title={row.title}
                        className="font-medium text-gray-800 hover:text-rose-600 hover:underline inline-flex items-center gap-1 max-w-[190px]"
                      >
                        <span className="truncate">{row.title}</span>
                        <FiExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                      </Link>
                    ) : (
                      <span
                        title={row.title}
                        className="font-medium text-gray-800 truncate block max-w-[190px]"
                      >
                        {row.title}
                      </span>
                    )}
                    <p className="text-[11px] text-gray-400">Qty: {row.quantity}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{row.customerName}</p>
                    <p className="text-xs text-gray-500">{row.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">
                        ৳{row.payment.total.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPaymentModal(row)}
                        className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 cursor-pointer"
                        title="View payment details"
                      >
                        <FiEye size={15} />
                      </button>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        row.payment.status === "paid"
                          ? "text-green-600"
                          : "text-amber-600"
                      }`}
                    >
                      {row.payment.status === "paid" ? "Cleared / Paid" : "Pending"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-gray-700">
                    {row.warrantyLabel ||
                      (row.warrantyDays > 0 ? `${row.warrantyDays} days` : "—")}
                  </td>
                  <td className="px-4 py-3">
                    <WarrantyStatusCell warranty={row.warranty} />
                  </td>
                  <td className="px-4 py-3 text-right relative">
                    <button
                      type="button"
                      onClick={() =>
                        setActionKey((prev) =>
                          prev === `${row.orderId}-${row.itemIndex}`
                            ? null
                            : `${row.orderId}-${row.itemIndex}`,
                        )
                      }
                      className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
                      title="More actions"
                    >
                      <FiMoreVertical size={16} />
                    </button>
                    {actionKey === `${row.orderId}-${row.itemIndex}` && (
                      <>
                        <div
                          className="fixed inset-0 z-30"
                          onClick={() => setActionKey(null)}
                        />
                        <div className="absolute right-4 mt-1 z-40 w-52 bg-white rounded-xl border border-gray-200 shadow-lg py-1.5 text-left">
                          <Link
                            href={`/dashboard/orders/${row.orderId}/invoice`}
                            target="_blank"
                            onClick={() => setActionKey(null)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-800 hover:bg-gray-50"
                          >
                            <FiFileText size={14} /> View / Download Invoice
                          </Link>
                          <Link
                            href={`/dashboard/orders/${row.orderId}`}
                            onClick={() => setActionKey(null)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-800 hover:bg-gray-50"
                          >
                            <FiExternalLink size={14} /> Open Order Details
                          </Link>
                          {row.warrantyDays > 0 && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setActionKey(null);
                                  setStartModal(row);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 cursor-pointer text-left"
                              >
                                <FiShield size={14} /> Start / Edit Warranty Date
                              </button>
                              {row.warranty?.status !== "voided" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActionKey(null);
                                    handleVoidWarranty(row);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer text-left"
                                >
                                  <FiX size={14} /> Void Warranty
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Payment Details Modal */}
      {paymentModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900">
                Payment Details · {paymentModal.invoiceNo}
              </h3>
              <button
                type="button"
                onClick={() => setPaymentModal(null)}
                className="p-1 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <FiX size={18} />
              </button>
            </div>
            <div className="text-sm space-y-1.5 border-t border-gray-100 pt-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span
                  className={`font-bold uppercase text-xs px-2 py-0.5 rounded-full ${
                    paymentModal.payment.status === "paid"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {paymentModal.payment.status === "paid"
                    ? "Cleared / Paid"
                    : "Pending"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="capitalize font-medium text-gray-800">
                  {String(paymentModal.payment.method).replace(/-/g, " ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>৳{paymentModal.payment.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery Fee</span>
                <span>৳{paymentModal.payment.shipping.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Discount</span>
                <span>-৳{paymentModal.payment.discount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-gray-900">
                <span>Total</span>
                <span>৳{paymentModal.payment.total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Start / Edit Warranty Date Modal */}
      {startModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900">
                Start / Edit Warranty · {startModal.invoiceNo}
              </h3>
              <button
                type="button"
                onClick={() => setStartModal(null)}
                className="p-1 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <FiX size={18} />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Warranty Start Date (delivery date)
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStartModal(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartWarranty}
                className="px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Save Date
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
