"use client";
import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { FiPlus, FiEdit2, FiTrash2, FiExternalLink, FiSearch, FiX } from "react-icons/fi";
import toast from "react-hot-toast";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function toLocalDateTimeInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const emptyForm = () => ({
  name: "",
  slug: "",
  description: "",
  banner: { url: "", public_id: "", alt: "" },
  cardImage: { url: "", public_id: "", alt: "" },
  isActive: true,
  hasTimer: false,
  offerStartAt: "",
  offerEndAt: "",
  showOnOffersPage: true,
  showOfferBadge: true,
  sortOrder: 0,
  offerItems: [], // [{ productId, title, price, image, offerPrice }]
});

function StatusBadge({ page }) {
  if (!page.isActive) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-500">
        Hidden
      </span>
    );
  }
  if (!page.hasTimer) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
        Collection
      </span>
    );
  }
  if (page.status === "live") {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
        Live Offer
      </span>
    );
  }
  if (page.status === "upcoming") {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
        Upcoming
      </span>
    );
  }
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
      Ended
    </span>
  );
}

export default function SpecialPagesAdmin() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null); // null = closed, "new" = create, <id> = edit
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const [productQuery, setProductQuery] = useState("");
  const [productResults, setProductResults] = useState([]);
  const [searchingProducts, setSearchingProducts] = useState(false);

  const loadPages = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/special-pages/admin/all`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setPages(Array.isArray(data.items) ? data.items : []);
    } catch {
      toast.error("Could not load special pages");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  const openCreate = () => {
    setForm(emptyForm());
    setEditingId("new");
    setProductQuery("");
    setProductResults([]);
  };

  const openEdit = (page) => {
    setForm({
      name: page.name || "",
      slug: page.slug || "",
      description: page.description || "",
      banner: page.banner || { url: "", public_id: "", alt: "" },
      cardImage: page.cardImage || { url: "", public_id: "", alt: "" },
      isActive: page.isActive !== false,
      hasTimer: Boolean(page.hasTimer),
      offerStartAt: toLocalDateTimeInput(page.offerStartAt),
      offerEndAt: toLocalDateTimeInput(page.offerEndAt),
      showOnOffersPage: page.showOnOffersPage !== false,
      showOfferBadge: page.showOfferBadge !== false,
      sortOrder: Number(page.sortOrder) || 0,
      offerItems: (page.offerItems || []).map((row) => {
        const p = row.productId && typeof row.productId === "object" ? row.productId : null;
        return {
          productId: p ? String(p._id) : String(row.productId),
          title: p?.title || "Product",
          price: p?.price ?? 0,
          image: p?.images?.[0]?.url || "",
          offerPrice: row.offerPrice ?? "",
        };
      }),
    });
    setEditingId(String(page._id));
    setProductQuery("");
    setProductResults([]);
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "Pickob/special-pages");
    try {
      const res = await fetch(`${API}/api/admin/upload`, {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      const url = data.asset?.url || data.url || data.secure_url || "";
      const public_id = data.asset?.public_id || data.public_id || "";
      setForm((prev) => ({
        ...prev,
        [field]: { url, public_id, alt: prev.name || "" },
      }));
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err.message || "Image upload failed");
    }
  };

  const searchProducts = async (q) => {
    setProductQuery(q);
    if (q.trim().length < 2) {
      setProductResults([]);
      return;
    }
    setSearchingProducts(true);
    try {
      const res = await fetch(
        `${API}/api/products?q=${encodeURIComponent(q.trim())}&limit=10&status=published`,
      );
      if (!res.ok) return;
      const data = await res.json();
      setProductResults(Array.isArray(data.items) ? data.items : []);
    } catch {
      // ignore
    } finally {
      setSearchingProducts(false);
    }
  };

  const addProduct = (p) => {
    const pid = String(p._id);
    if (form.offerItems.some((i) => i.productId === pid)) return;
    setForm((prev) => ({
      ...prev,
      offerItems: [
        ...prev.offerItems,
        {
          productId: pid,
          title: p.title,
          price: p.originalPrice ?? p.price ?? 0,
          image: p.images?.[0]?.url || "",
          offerPrice: "",
        },
      ],
    }));
  };

  const removeProduct = (pid) => {
    setForm((prev) => ({
      ...prev,
      offerItems: prev.offerItems.filter((i) => i.productId !== pid),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Name is required");
    if (form.hasTimer && !form.offerEndAt) {
      return toast.error("End date/time is required when countdown timer is enabled");
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        offerStartAt: form.offerStartAt ? new Date(form.offerStartAt).toISOString() : null,
        offerEndAt: form.offerEndAt ? new Date(form.offerEndAt).toISOString() : null,
        offerItems: form.offerItems.map((i) => ({
          productId: i.productId,
          offerPrice: Number(i.offerPrice) || 0,
        })),
      };
      const isNew = editingId === "new";
      const res = await fetch(
        isNew
          ? `${API}/api/special-pages/admin`
          : `${API}/api/special-pages/admin/${editingId}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      toast.success(isNew ? "Special page created" : "Special page updated");
      setEditingId(null);
      loadPages();
    } catch (err) {
      toast.error(err.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      const res = await fetch(`${API}/api/special-pages/admin/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Special page deleted");
      loadPages();
    } catch {
      toast.error("Could not delete special page");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Special Pages & Offers</h1>
          <p className="text-sm text-gray-500">
            Create timed offer pages and curated collections without modifying product prices.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 cursor-pointer"
        >
          <FiPlus /> New Special Page
        </button>
      </div>

      {editingId && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6 mb-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              {editingId === "new" ? "Create Special Page" : "Edit Special Page"}
            </h2>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
            >
              <FiX size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="e.g. Eid Flash Sale"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Slug (auto-generated if empty)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="eid-flash-sale"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              rows={2}
              placeholder="Short description shown on the offer page"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Banner Image (wide)
                <span className="ml-1.5 text-xs font-normal text-gray-400">
                  Recommended: 16:5 / 1200×400 px
                </span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.banner?.url || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      banner: { ...p.banner, url: e.target.value },
                    }))
                  }
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="https://..."
                />
                <label className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium cursor-pointer whitespace-nowrap">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload("banner", e.target.files?.[0])}
                  />
                </label>
              </div>
              {form.banner?.url && (
                <div className="relative mt-2 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 aspect-[16/5]">
                  <img
                    src={form.banner.url}
                    alt="Banner preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        banner: { url: "", public_id: "", alt: "" },
                      }))
                    }
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                    title="Remove banner"
                  >
                    <FiX size={14} />
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Card Image (optional for /offers)
                <span className="ml-1.5 text-xs font-normal text-gray-400">
                  Recommended: 16:9 / 1280×720 px
                </span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.cardImage?.url || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      cardImage: { ...p.cardImage, url: e.target.value },
                    }))
                  }
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="https://... (falls back to banner)"
                />
                <label className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium cursor-pointer whitespace-nowrap">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload("cardImage", e.target.files?.[0])}
                  />
                </label>
              </div>
              {form.cardImage?.url && (
                <div className="relative mt-2 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 aspect-video max-w-xs">
                  <img
                    src={form.cardImage.url}
                    alt="Card preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        cardImage: { url: "", public_id: "", alt: "" },
                      }))
                    }
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                    title="Remove card image"
                  >
                    <FiX size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.hasTimer}
                onChange={(e) => setForm((p) => ({ ...p, hasTimer: e.target.checked }))}
              />
              Enable Countdown Timer
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showOnOffersPage}
                onChange={(e) =>
                  setForm((p) => ({ ...p, showOnOffersPage: e.target.checked }))
                }
              />
              Show on /offers
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showOfferBadge}
                onChange={(e) =>
                  setForm((p) => ({ ...p, showOfferBadge: e.target.checked }))
                }
              />
              Show "Limited Offer" Badge
            </label>
          </div>

          {form.hasTimer && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-orange-50 border border-orange-100 rounded-xl p-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Start Date/Time (optional)
                </label>
                <input
                  type="datetime-local"
                  value={form.offerStartAt}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, offerStartAt: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  End Date/Time *
                </label>
                <input
                  type="datetime-local"
                  value={form.offerEndAt}
                  onChange={(e) => setForm((p) => ({ ...p, offerEndAt: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                  required={form.hasTimer}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                />
              </div>
            </div>
          )}

          {/* Product Picker */}
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-bold text-gray-900 mb-2">
              Products & Offer Prices ({form.offerItems.length})
            </h3>
            <div className="relative mb-3">
              <FiSearch className="absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                value={productQuery}
                onChange={(e) => searchProducts(e.target.value)}
                placeholder="Search products to add..."
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              {searchingProducts && (
                <span className="absolute right-3 top-2.5 text-xs text-gray-400">
                  Searching...
                </span>
              )}
              {productResults.length > 0 && (
                <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                  {productResults.map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => addProduct(p)}
                      className="w-full px-3 py-2 flex items-center gap-3 hover:bg-gray-50 text-left text-sm cursor-pointer"
                    >
                      {p.images?.[0]?.url && (
                        <img
                          src={p.images[0].url}
                          alt=""
                          className="w-9 h-9 rounded object-cover"
                        />
                      )}
                      <span className="flex-1 truncate font-medium text-gray-800">
                        {p.title}
                      </span>
                      <span className="text-gray-500">৳{p.originalPrice ?? p.price}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {form.offerItems.length > 0 && (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {form.offerItems.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-200 bg-gray-50"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt=""
                        className="w-10 h-10 rounded object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-gray-500">Regular: ৳{item.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-600">Offer ৳</label>
                      <input
                        type="number"
                        value={item.offerPrice}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            offerItems: prev.offerItems.map((row) =>
                              row.productId === item.productId
                                ? { ...row, offerPrice: e.target.value }
                                : row,
                            ),
                          }))
                        }
                        className="w-24 px-2 py-1 border border-gray-300 rounded text-sm bg-white"
                        placeholder="0"
                      />
                      <button
                        type="button"
                        onClick={() => removeProduct(item.productId)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Saving..." : "Save Special Page"}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : pages.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No special pages yet. Click "New Special Page" to create one.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {pages.map((page) => (
              <div
                key={page._id}
                className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-gray-50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {page.cardImage?.url || page.banner?.url ? (
                    <img
                      src={page.cardImage?.url || page.banner?.url}
                      alt=""
                      className="w-16 h-10 rounded-lg object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-16 h-10 rounded-lg bg-gray-100" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900 truncate">{page.name}</p>
                      <StatusBadge page={page} />
                    </div>
                    <p className="text-xs text-gray-500">
                      /special/{page.slug}/ · {page.offerItems?.length || 0} products
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/special/${encodeURIComponent(page.slug)}/`}
                    target="_blank"
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
                    title="Open page"
                  >
                    <FiExternalLink size={16} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEdit(page)}
                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                    title="Edit"
                  >
                    <FiEdit2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(page._id, page.name)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
