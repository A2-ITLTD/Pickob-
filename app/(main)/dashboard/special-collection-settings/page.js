"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useUser } from "@/components/context/UserContext";
import { hasPermission } from "@/lib/permissions";
import { uploadImageDirect } from "@/lib/uploadImage";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const createInitialSettings = () => ({
  section1Enabled: true,
  section2Enabled: true,
  section3Enabled: true,
  section4Enabled: true,
  sectionOrder: ["section1", "section2", "section3", "section4"],
  banners: {
    items: [
      {
        id: "banner-1",
        imageUrl: "",
        imagePreview: "",
        imageFileName: "",
      },
    ],
  },
  leftFeature: {
    imageCards: [1, 2, 3].map((number) => ({
      id: `left-card-${number}`,
      imageUrl: "",
      imagePreview: "",
      imageFileName: "",
      buttonName: "",
      link: "",
    })),
    title: "Best Seller",
    products: [],
  },
  categories: { categoryIds: [] },
  flashSale: {
    title: "Flash Sale",
    timerEnabled: false,
    endsAt: "",
    products: [],
  },
  flashSaleBanner: {
    imageUrl: "",
    imagePreview: "",
    imageFileName: "",
  },
  latestProducts: { title: "Latest Products", products: [] },
  finalProducts: { title: "", products: [] },
  additionalProductSections: [],
});

function toDatetimeLocalValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function normalizeEditorSettings(savedSettings) {
  const defaults = createInitialSettings();
  return {
    ...defaults,
    ...savedSettings,
    banners: {
      ...defaults.banners,
      ...savedSettings.banners,
      items: (savedSettings.banners?.items || []).map((banner) => ({
        ...banner,
        imagePreview: "",
        imageFileName: "",
      })),
    },
    leftFeature: {
      ...defaults.leftFeature,
      ...savedSettings.leftFeature,
      imageCards: (
        savedSettings.leftFeature?.imageCards ||
        [
          {
            id: "left-card-1",
            imageUrl: savedSettings.leftFeature?.imageUrl || "",
            buttonName: savedSettings.leftFeature?.buttonName || "",
            link: savedSettings.leftFeature?.link || "",
          },
        ]
      )
        .slice(0, 3)
        .concat(
          defaults.leftFeature.imageCards.slice(
            savedSettings.leftFeature?.imageCards ? 3 : 1,
          ),
        )
        .map((card, index) => ({
          ...defaults.leftFeature.imageCards[index],
          ...card,
          imagePreview: "",
          imageFileName: "",
        })),
      products: savedSettings.leftFeature?.products || [],
    },
    categories: {
      ...defaults.categories,
      ...savedSettings.categories,
      categoryIds: savedSettings.categories?.categoryIds || [],
    },
    flashSale: {
      ...defaults.flashSale,
      ...savedSettings.flashSale,
      endsAt: toDatetimeLocalValue(savedSettings.flashSale?.endsAt),
      products: savedSettings.flashSale?.products || [],
    },
    flashSaleBanner: {
      ...defaults.flashSaleBanner,
      ...savedSettings.flashSaleBanner,
      imagePreview: "",
      imageFileName: "",
    },
    latestProducts: {
      ...defaults.latestProducts,
      ...savedSettings.latestProducts,
      products: savedSettings.latestProducts?.products || [],
    },
    finalProducts: {
      ...defaults.finalProducts,
      ...savedSettings.finalProducts,
      products: savedSettings.finalProducts?.products || [],
    },
    additionalProductSections: (
      savedSettings.additionalProductSections || []
    ).map((section) => ({
      ...section,
      products: section.products || [],
    })),
  };
}

function SectionCard({
  title,
  description,
  enabled,
  onToggle,
  sectionId,
  onDropSection,
  onDragStartSection,
  onDragEndSection,
  expanded,
  onToggleCollapse,
  style,
  children,
}) {
  return (
    <section
      style={style}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => onDropSection(event, sectionId)}
      className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            draggable
            onDragStart={(event) => onDragStartSection(event, sectionId)}
            onDragEnd={onDragEndSection}
            aria-label={`Drag to reorder ${title}`}
            title="Drag to reorder"
            className="cursor-grab touch-none rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm text-gray-600 active:cursor-grabbing"
          >
            ☰
          </button>
          <div>
            <h2 className="font-semibold text-gray-900">{title}</h2>
            {description && (
              <p className="mt-1 text-sm text-gray-500">{description}</p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`text-xs font-semibold ${enabled ? "text-emerald-700" : "text-gray-500"}`}
          >
            {enabled ? "Enabled" : "Disabled"}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={`${enabled ? "Disable" : "Enable"} ${title}`}
            onClick={onToggle}
            className={`relative h-6 w-11 rounded-full transition-colors ${enabled ? "bg-emerald-500" : "bg-gray-300"}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"}`}
            />
          </button>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={`${sectionId}-content`}
            onClick={() => onToggleCollapse(sectionId)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            {expanded ? "Collapse" : "Expand"}
          </button>
        </div>
      </header>
      <div
        id={`${sectionId}-content`}
        hidden={!expanded}
        className="space-y-5 p-5"
      >
        {children}
      </div>
    </section>
  );
}

function ImageField({ label, imageUrl, imagePreview, imageFileName, onFile, onUrl }) {
  const preview = imagePreview || imageUrl;

  return (
    <div className="space-y-3">
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50 sm:w-56">
          {preview ? (
            <Image
              src={preview}
              alt={`${label} preview`}
              fill
              unoptimized
              className="object-contain"
            />
          ) : (
            <span className="px-3 text-center text-xs text-gray-400">
              Image preview
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <label className="inline-flex cursor-pointer items-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Choose image for preview
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onFile(file);
                event.target.value = "";
              }}
            />
          </label>
          {imageFileName && (
            <p className="truncate text-xs text-gray-500">{imageFileName}</p>
          )}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Or use an image URL
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(event) => onUrl(event.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductPicker({ label, products, onChange }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query.trim()) return undefined;
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setSearching(true);
      setError("");
      try {
        const response = await fetch(
          `${API}/api/products?q=${encodeURIComponent(query.trim())}&limit=10&status=published`,
          { credentials: "include", signal: controller.signal },
        );
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Could not load products.");
        }
        if (active) setResults(Array.isArray(data.items) ? data.items : []);
      } catch (requestError) {
        if (active && requestError.name !== "AbortError") {
          setResults([]);
          setError(requestError.message || "Could not load products.");
        }
      } finally {
        if (active) setSearching(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  const isSelected = (product) =>
    products.some(
      (selected) =>
        String(selected._id || selected.id) ===
        String(product._id || product.id),
    );

  const toggleProduct = (product) => {
    if (isSelected(product)) {
      onChange(
        products.filter(
          (selected) =>
            String(selected._id || selected.id) !==
            String(product._id || product.id),
        ),
      );
      return;
    }
    onChange([...products, product]);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {products.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {products.map((product) => (
            <span
              key={product._id || product.id}
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-pink-100 bg-pink-50 py-1 pl-3 pr-1 text-xs text-pink-800"
            >
              <span className="max-w-56 truncate">{product.title}</span>
              <button
                type="button"
                onClick={() => toggleProduct(product)}
                aria-label={`Remove ${product.title}`}
                className="rounded-full px-2 py-1 font-bold hover:bg-pink-100"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setResults([]);
          setError("");
        }}
        placeholder="Search published products…"
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
      />
      {searching && <p className="text-xs text-gray-500">Searching…</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
      {!searching && query.trim() && !error && results.length === 0 && (
        <p className="text-xs text-gray-500">No matching products found.</p>
      )}
      {results.length > 0 && (
        <div className="max-h-64 overflow-y-auto rounded-xl border border-gray-200">
          {results.map((product) => {
            const selected = isSelected(product);
            const imageUrl =
              product.images?.[0]?.url || "/assets/placeholder.svg";
            return (
              <button
                key={product._id || product.id}
                type="button"
                onClick={() => toggleProduct(product)}
                className="flex w-full items-center gap-3 border-b border-gray-100 px-3 py-2 text-left last:border-b-0 hover:bg-gray-50"
              >
                <Image
                  src={imageUrl}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="h-10 w-10 rounded-lg border border-gray-100 bg-white object-contain"
                />
                <span className="min-w-0 flex-1 truncate text-sm text-gray-800">
                  {product.title}
                </span>
                <span
                  className={`text-xs font-semibold ${selected ? "text-emerald-700" : "text-pink-700"}`}
                >
                  {selected ? "Added" : "Add"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SpecialCollectionSettingsPage() {
  const { user } = useUser();
  const [settings, setSettings] = useState(createInitialSettings);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsLoadError, setSettingsLoadError] = useState("");
  const [settingsSaveError, setSettingsSaveError] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(0);
  const [imageUploadError, setImageUploadError] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [saveNotice, setSaveNotice] = useState("");
  const [collapsedSections, setCollapsedSections] = useState({});
  const [draggedSectionId, setDraggedSectionId] = useState(null);
  const previewUrls = useRef(new Set());

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const imagePreviewUrls = previewUrls.current;

    fetch(`${API}/api/products/categories`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Could not load categories.");
        }
        return data;
      })
      .then((data) => {
        if (active) setCategories(data.categories || []);
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") {
          setCategoryError(error.message || "Could not load categories.");
        }
      })
      .finally(() => {
        if (active) setCategoryLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
      imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
      imagePreviewUrls.clear();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetch(`${API}/api/admin/special-collection-settings`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Could not load saved settings.");
        }
        return data;
      })
      .then((data) => {
        if (active) {
          setSettings(
            data.settings
              ? normalizeEditorSettings(data.settings)
              : createInitialSettings(),
          );
        }
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") {
          setSettingsLoadError(
            error.message || "Could not load saved settings.",
          );
        }
      })
      .finally(() => {
        if (active) setSettingsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (user && !hasPermission(user, "content.special_collections")) {
    return (
      <div className="mx-auto mt-12 max-w-3xl rounded-xl bg-white p-6 text-center shadow">
        <h2 className="text-xl font-semibold">Access denied</h2>
        <p className="mt-2 text-sm text-gray-600">
          You do not have permission to manage special collection settings.
        </p>
      </div>
    );
  }

  const updateSection = (section, changes) => {
    setSettings((current) => ({
      ...current,
      [section]: { ...current[section], ...changes },
    }));
    setSaveNotice("");
  };

  const toggleMainSection = (section) => {
    setSettings((current) => ({
      ...current,
      [section]: !current[section],
    }));
    setSaveNotice("");
  };

  const toggleSectionCollapse = (sectionId) => {
    setCollapsedSections((current) => ({
      ...current,
      [sectionId]: !current[sectionId],
    }));
  };

  const createImagePreview = (file) => {
    const preview = URL.createObjectURL(file);
    previewUrls.current.add(preview);
    return preview;
  };

  const releaseImagePreview = (preview) => {
    URL.revokeObjectURL(preview);
    previewUrls.current.delete(preview);
  };

  const uploadSelectedImage = async (file, updateImage) => {
    const preview = createImagePreview(file);
    updateImage({ imagePreview: preview, imageFileName: file.name });
    setImageUploadError("");
    setUploadingImages((count) => count + 1);
    try {
      const asset = await uploadImageDirect(
        file,
        "Pickob/special-collection",
        { endpoint: "/api/admin/special-collection-upload" },
      );
      updateImage({
        imageUrl: asset.url,
        imagePreview: "",
        imageFileName: "",
      });
    } catch (error) {
      updateImage({ imagePreview: "", imageFileName: "" });
      setImageUploadError(error.message || "Could not upload image.");
    } finally {
      releaseImagePreview(preview);
      setUploadingImages((count) => Math.max(0, count - 1));
    }
  };

  const updateLeftImageCard = (index, changes) => {
    setSettings((current) => ({
      ...current,
      leftFeature: {
        ...current.leftFeature,
        imageCards: current.leftFeature.imageCards.map((card, cardIndex) =>
          cardIndex === index ? { ...card, ...changes } : card,
        ),
      },
    }));
    setSaveNotice("");
  };

  const updateBanner = (id, changes) => {
    setSettings((current) => ({
      ...current,
      banners: {
        ...current.banners,
        items: current.banners.items.map((banner) =>
          banner.id === id ? { ...banner, ...changes } : banner,
        ),
      },
    }));
    setSaveNotice("");
  };

  const addBanner = () => {
    setSettings((current) => ({
      ...current,
      banners: {
        ...current.banners,
        items: [
          ...current.banners.items,
          {
            id: `banner-${Date.now()}-${Math.random()}`,
            imageUrl: "",
            imagePreview: "",
            imageFileName: "",
          },
        ],
      },
    }));
    setSaveNotice("");
  };

  const removeBanner = (id) => {
    setSettings((current) => ({
      ...current,
      banners: {
        ...current.banners,
        items: current.banners.items.filter((banner) => banner.id !== id),
      },
    }));
    setSaveNotice("");
  };

  const moveBanner = (index, direction) => {
    setSettings((current) => {
      const items = [...current.banners.items];
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= items.length) return current;
      [items[index], items[nextIndex]] = [items[nextIndex], items[index]];
      return { ...current, banners: { ...current.banners, items } };
    });
    setSaveNotice("");
  };

  const addProductSection = () => {
    const id = `product-section-${Date.now()}-${Math.random()}`;
    setSettings((current) => ({
      ...current,
      sectionOrder: [...current.sectionOrder, id],
      additionalProductSections: [
        ...current.additionalProductSections,
        {
          id,
          title: "",
          enabled: true,
          products: [],
        },
      ],
    }));
    setSaveNotice("");
  };

  const updateProductSection = (id, changes) => {
    setSettings((current) => ({
      ...current,
      additionalProductSections: current.additionalProductSections.map(
        (section) => (section.id === id ? { ...section, ...changes } : section),
      ),
    }));
    setSaveNotice("");
  };

  const removeProductSection = (id) => {
    setSettings((current) => ({
      ...current,
      sectionOrder: current.sectionOrder.filter(
        (sectionId) => sectionId !== id,
      ),
      additionalProductSections: current.additionalProductSections.filter(
        (section) => section.id !== id,
      ),
    }));
    setSaveNotice("");
  };

  const moveSection = (id, direction) => {
    setSettings((current) => {
      const sectionOrder = [...current.sectionOrder];
      const index = sectionOrder.indexOf(id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= sectionOrder.length) {
        return current;
      }
      [sectionOrder[index], sectionOrder[nextIndex]] = [
        sectionOrder[nextIndex],
        sectionOrder[index],
      ];
      return { ...current, sectionOrder };
    });
    setSaveNotice("");
  };

  const reorderSections = (sourceId, targetId) => {
    if (!sourceId || sourceId === targetId) return;

    setSettings((current) => {
      const sectionOrder = [...current.sectionOrder];
      const sourceIndex = sectionOrder.indexOf(sourceId);
      const targetIndex = sectionOrder.indexOf(targetId);
      if (sourceIndex < 0 || targetIndex < 0) return current;

      const [movedSection] = sectionOrder.splice(sourceIndex, 1);
      sectionOrder.splice(targetIndex, 0, movedSection);
      return { ...current, sectionOrder };
    });
    setSaveNotice("");
  };

  const startSectionDrag = (event, sectionId) => {
    setDraggedSectionId(sectionId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", sectionId);
  };

  const dropOnSection = (event, targetId) => {
    event.preventDefault();
    const sourceId =
      event.dataTransfer.getData("text/plain") || draggedSectionId;
    reorderSections(sourceId, targetId);
    setDraggedSectionId(null);
  };

  const sectionDragProps = (sectionId) => ({
    sectionId,
    style: { order: settings.sectionOrder.indexOf(sectionId) },
    expanded: !collapsedSections[sectionId],
    onToggleCollapse: toggleSectionCollapse,
    onDropSection: dropOnSection,
    onDragStartSection: startSectionDrag,
    onDragEndSection: () => setDraggedSectionId(null),
  });

  const handleSave = async (event) => {
    event.preventDefault();
    setSettingsSaving(true);
    setSettingsSaveError("");
    setSaveNotice("");

    const toProductIds = (products) =>
      products.map((product) => String(product._id || product.id || ""));
    const parsedEndDate = settings.flashSale.endsAt
      ? new Date(settings.flashSale.endsAt)
      : null;
    const payload = {
      sectionOrder: settings.sectionOrder,
      section1Enabled: settings.section1Enabled,
      section2Enabled: settings.section2Enabled,
      section3Enabled: settings.section3Enabled,
      section4Enabled: settings.section4Enabled,
      banners: {
        items: settings.banners.items.map(({ id, imageUrl }) => ({
          id,
          imageUrl,
        })),
      },
      leftFeature: {
        imageCards: settings.leftFeature.imageCards.map(
          ({ id, imageUrl, buttonName, link }) => ({
            id,
            imageUrl,
            buttonName,
            link,
          }),
        ),
        title: settings.leftFeature.title,
        products: toProductIds(settings.leftFeature.products),
      },
      categories: settings.categories,
      flashSale: {
        ...settings.flashSale,
        endsAt:
          parsedEndDate && !Number.isNaN(parsedEndDate.getTime())
            ? parsedEndDate.toISOString()
            : "",
        products: toProductIds(settings.flashSale.products),
      },
      flashSaleBanner: {
        imageUrl: settings.flashSaleBanner.imageUrl,
      },
      latestProducts: {
        title: settings.latestProducts.title,
        products: toProductIds(settings.latestProducts.products),
      },
      finalProducts: {
        title: settings.finalProducts.title,
        products: toProductIds(settings.finalProducts.products),
      },
      additionalProductSections: settings.additionalProductSections.map(
        (section) => ({
          id: section.id,
          title: section.title,
          enabled: section.enabled,
          products: toProductIds(section.products),
        }),
      ),
    };

    try {
      const response = await fetch(
        `${API}/api/admin/special-collection-settings`,
        {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Could not save settings.");
      }
      setSettings(normalizeEditorSettings(data.settings));
      setSaveNotice("Special Collection settings saved successfully.");
    } catch (error) {
      setSettingsSaveError(error.message || "Could not save settings.");
    } finally {
      setSettingsSaving(false);
    }
  };

  const selectCategory = (categoryId) => {
    const categoryIds = settings.categories.categoryIds.includes(categoryId)
      ? settings.categories.categoryIds.filter((id) => id !== categoryId)
      : [...settings.categories.categoryIds, categoryId];
    updateSection("categories", { categoryIds });
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-pink-700">
            Marketing &amp; Content
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Special Collection Settings
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            Configure banners, product groups, categories, and section
            visibility for the special collection page.
          </p>
        </div>
        <button
          type="submit"
          disabled={
            settingsLoading ||
            settingsSaving ||
            uploadingImages > 0 ||
            Boolean(settingsLoadError)
          }
          className="rounded-lg bg-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {settingsLoading
            ? "Loading settings..."
            : settingsSaving
              ? "Saving..."
              : uploadingImages > 0
                ? "Uploading images..."
                : "Save settings"}
        </button>
      </div>

      <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
        Settings and uploaded images are saved and used on the Special
        Collection storefront.
      </div>
      {settingsLoading && (
        <p role="status" className="text-sm text-gray-500">
          Loading saved settings...
        </p>
      )}
      {settingsLoadError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {settingsLoadError}
        </p>
      )}
      {settingsSaveError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {settingsSaveError}
        </p>
      )}
      {imageUploadError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {imageUploadError}
        </p>
      )}
      {uploadingImages > 0 && (
        <p role="status" className="text-sm text-gray-500">
          Uploading selected image(s)...
        </p>
      )}
      {saveNotice && (
        <div
          role="status"
          className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900"
        >
          {saveNotice}
        </div>
      )}

      <div className="flex flex-col gap-6">
      <SectionCard
        title="Section 1"
        description="Top banners and the left-side image/product collection."
        enabled={settings.section1Enabled}
        onToggle={() => toggleMainSection("section1Enabled")}
        {...sectionDragProps("section1")}
      >
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold text-gray-800">
              Top banners
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Add and arrange banner images. Button names and links are only
              available for the left-side image below.
            </p>
          </div>
          {settings.banners.items.map((banner, index) => (
            <div
              key={banner.id}
              className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="text-sm font-semibold text-gray-800">
                  Banner {index + 1}
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveBanner(index, -1)}
                    className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-gray-700 disabled:opacity-40"
                  >
                    Move up
                  </button>
                  <button
                    type="button"
                    disabled={index === settings.banners.items.length - 1}
                    onClick={() => moveBanner(index, 1)}
                    className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-gray-700 disabled:opacity-40"
                  >
                    Move down
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBanner(banner.id)}
                    className="rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <ImageField
                label="Banner image"
                imageUrl={banner.imageUrl}
                imagePreview={banner.imagePreview}
                imageFileName={banner.imageFileName}
                onFile={(file) =>
                  uploadSelectedImage(file, (changes) =>
                    updateBanner(banner.id, changes),
                  )
                }
                onUrl={(imageUrl) =>
                  updateBanner(banner.id, {
                    imageUrl,
                    imagePreview: "",
                    imageFileName: "",
                  })
                }
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addBanner}
            className="rounded-lg border border-dashed border-pink-300 px-4 py-2 text-sm font-semibold text-pink-700 hover:bg-pink-50"
          >
            + Add banner
          </button>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <h3 className="mb-4 text-base font-semibold text-gray-800">
            Left-side image cards and product collection
          </h3>
          <div className="space-y-5">
            {settings.leftFeature.imageCards.map((card, index) => (
              <div
                key={card.id}
                className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4"
              >
                <h4 className="text-sm font-semibold text-gray-800">
                  Left-side image {index + 1}
                </h4>
                <ImageField
                  label={`Image ${index + 1}`}
                  imageUrl={card.imageUrl}
                  imagePreview={card.imagePreview}
                  imageFileName={card.imageFileName}
                  onFile={(file) =>
                    uploadSelectedImage(file, (changes) =>
                      updateLeftImageCard(index, changes),
                    )
                  }
                  onUrl={(imageUrl) =>
                    updateLeftImageCard(index, {
                      imageUrl,
                      imagePreview: "",
                      imageFileName: "",
                    })
                  }
                />
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Button name
                    <input
                      value={card.buttonName}
                      onChange={(event) =>
                        updateLeftImageCard(index, {
                          buttonName: event.target.value,
                        })
                      }
                      placeholder="Shop now"
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                    />
                  </label>
                  <label className="block text-sm font-medium text-gray-700">
                    Button link
                    <input
                      type="text"
                      value={card.link}
                      onChange={(event) =>
                        updateLeftImageCard(index, {
                          link: event.target.value,
                        })
                      }
                      placeholder="/category/your-category"
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                    />
                  </label>
                </div>
              </div>
            ))}
            <label className="block text-sm font-medium text-gray-700">
              Product section heading
              <input
                value={settings.leftFeature.title}
                onChange={(event) =>
                  updateSection("leftFeature", { title: event.target.value })
                }
                placeholder="Best Seller"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
              />
            </label>
            <ProductPicker
              label="Choose products for this section"
              products={settings.leftFeature.products}
              onChange={(products) =>
                updateSection("leftFeature", { products })
              }
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Section 2"
        description="Choose which top-level categories to show."
        enabled={settings.section2Enabled}
        onToggle={() => toggleMainSection("section2Enabled")}
        {...sectionDragProps("section2")}
      >
        {categoryLoading && (
          <p className="text-sm text-gray-500">Loading categories…</p>
        )}
        {categoryError && (
          <p role="alert" className="text-sm text-red-600">
            {categoryError}
          </p>
        )}
        {!categoryLoading && !categoryError && categories.length === 0 && (
          <p className="text-sm text-gray-500">No active categories found.</p>
        )}
        {categories.length > 0 && (
          <div className="max-h-80 space-y-1 overflow-y-auto rounded-xl border border-gray-200 p-3">
            {categories.map((category) => (
              <label
                key={category._id}
                className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={settings.categories.categoryIds.includes(
                    String(category._id),
                  )}
                  onChange={() => selectCategory(String(category._id))}
                  className="h-4 w-4 rounded border-gray-300 accent-pink-600"
                />
                <span>{category.name}</span>
              </label>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-500">
          Selected: {settings.categories.categoryIds.length}
        </p>
      </SectionCard>

      <SectionCard
        title="Section 3"
        description="Flash sale, latest products, and the flash-sale banner."
        enabled={settings.section3Enabled}
        onToggle={() => toggleMainSection("section3Enabled")}
        {...sectionDragProps("section3")}
      >
        <div className="space-y-5">
          <h3 className="text-base font-semibold text-gray-800">Flash sale</h3>
          <label className="block text-sm font-medium text-gray-700">
            Section heading
            <input
              value={settings.flashSale.title}
              onChange={(event) =>
                updateSection("flashSale", { title: event.target.value })
              }
              placeholder="Flash Sale"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4">
            <div>
              <p className="text-sm font-medium text-gray-800">
                Countdown timer
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Turn it off to hide the timer from this section.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.flashSale.timerEnabled}
              onClick={() =>
                updateSection("flashSale", {
                  timerEnabled: !settings.flashSale.timerEnabled,
                })
              }
              className={`relative h-6 w-11 rounded-full transition-colors ${settings.flashSale.timerEnabled ? "bg-emerald-500" : "bg-gray-300"}`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${settings.flashSale.timerEnabled ? "translate-x-5" : "translate-x-0.5"}`}
              />
            </button>
          </div>
          {settings.flashSale.timerEnabled && (
            <label className="block max-w-sm text-sm font-medium text-gray-700">
              Timer ends at
              <input
                type="datetime-local"
                value={settings.flashSale.endsAt}
                onChange={(event) =>
                  updateSection("flashSale", { endsAt: event.target.value })
                }
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
              />
            </label>
          )}
          <ProductPicker
            label="Choose flash-sale products"
            products={settings.flashSale.products}
            onChange={(products) => updateSection("flashSale", { products })}
          />
        </div>

        <div className="space-y-5 border-t border-gray-100 pt-5">
          <h3 className="text-base font-semibold text-gray-800">
            Latest products
          </h3>
          <label className="block text-sm font-medium text-gray-700">
            Section heading
            <input
              value={settings.latestProducts.title}
              onChange={(event) =>
                updateSection("latestProducts", { title: event.target.value })
              }
              placeholder="Latest Products"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
            />
          </label>
          <ProductPicker
            label="Choose latest products"
            products={settings.latestProducts.products}
            onChange={(products) =>
              updateSection("latestProducts", { products })
            }
          />
        </div>

        <div className="space-y-5 border-t border-gray-100 pt-5">
          <h3 className="text-base font-semibold text-gray-800">
            Flash-sale banner
          </h3>
          <ImageField
            label="Flash-sale banner image"
            imageUrl={settings.flashSaleBanner.imageUrl}
            imagePreview={settings.flashSaleBanner.imagePreview}
            imageFileName={settings.flashSaleBanner.imageFileName}
            onFile={(file) =>
              uploadSelectedImage(file, (changes) =>
                updateSection("flashSaleBanner", changes),
              )
            }
            onUrl={(imageUrl) =>
              updateSection("flashSaleBanner", {
                imageUrl,
                imagePreview: "",
                imageFileName: "",
              })
            }
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Section 4"
        description="Give the last section a custom title and choose its products."
        enabled={settings.section4Enabled}
        onToggle={() => toggleMainSection("section4Enabled")}
        {...sectionDragProps("section4")}
      >
        <label className="block text-sm font-medium text-gray-700">
          Section title
          <input
            value={settings.finalProducts.title}
            onChange={(event) =>
              updateSection("finalProducts", { title: event.target.value })
            }
            placeholder="Enter a section title"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
          />
        </label>
        <ProductPicker
          label="Choose products for the final section"
          products={settings.finalProducts.products}
          onChange={(products) => updateSection("finalProducts", { products })}
        />
      </SectionCard>

        {settings.additionalProductSections.map((section) => (
          <section
            key={section.id}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => dropOnSection(event, section.id)}
            style={{ order: settings.sectionOrder.indexOf(section.id) }}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
          >
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  draggable
                  onDragStart={(event) =>
                    startSectionDrag(event, section.id)
                  }
                  onDragEnd={() => setDraggedSectionId(null)}
                  aria-label={`Drag to reorder ${section.title || "additional product section"}`}
                  title="Drag to reorder"
                  className="cursor-grab touch-none rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm text-gray-600 active:cursor-grabbing"
                >
                  ☰
                </button>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {section.title || "Additional product section"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {section.enabled ? "Enabled" : "Disabled"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-expanded={!collapsedSections[section.id]}
                  aria-controls={`${section.id}-content`}
                  onClick={() => toggleSectionCollapse(section.id)}
                  className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  {collapsedSections[section.id] ? "Expand" : "Collapse"}
                </button>
                <button
                  type="button"
                  disabled={settings.sectionOrder.indexOf(section.id) === 0}
                  onClick={() => moveSection(section.id, -1)}
                  className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs text-gray-700 disabled:opacity-40"
                >
                  Move up
                </button>
                <button
                  type="button"
                  disabled={
                    settings.sectionOrder.indexOf(section.id) ===
                    settings.sectionOrder.length - 1
                  }
                  onClick={() => moveSection(section.id, 1)}
                  className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs text-gray-700 disabled:opacity-40"
                >
                  Move down
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={section.enabled}
                  aria-label={`${section.enabled ? "Disable" : "Enable"} ${section.title || "additional product section"}`}
                  onClick={() =>
                    updateProductSection(section.id, {
                      enabled: !section.enabled,
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${section.enabled ? "bg-emerald-500" : "bg-gray-300"}`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${section.enabled ? "translate-x-5" : "translate-x-0.5"}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => removeProductSection(section.id)}
                  className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </header>
            <div
              id={`${section.id}-content`}
              hidden={Boolean(collapsedSections[section.id])}
              className="space-y-5 p-5"
            >
              <label className="block text-sm font-medium text-gray-700">
                Section name
                <input
                  value={section.title}
                  onChange={(event) =>
                    updateProductSection(section.id, {
                      title: event.target.value,
                    })
                  }
                  placeholder="Enter a section name"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                />
              </label>
              <ProductPicker
                label="Choose products for this section"
                products={section.products}
                onChange={(products) =>
                  updateProductSection(section.id, { products })
                }
              />
            </div>
          </section>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Additional product sections
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Add as many sections as needed. Drag any section to change its
              position, or use the move buttons on added sections.
            </p>
          </div>
          <button
            type="button"
            onClick={addProductSection}
            className="rounded-lg border border-pink-300 bg-white px-4 py-2 text-sm font-semibold text-pink-700 hover:bg-pink-50"
          >
            + Add section
          </button>
        </div>

        {settings.additionalProductSections.length === 0 && (
          <p className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-500">
            No additional sections yet.
          </p>
        )}
      </section>
    </form>
  );
}
