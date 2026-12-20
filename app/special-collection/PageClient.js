
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaShoppingCart } from "react-icons/fa";
import { useCart } from "@/components/context/CartContext";

const categories = [
  { name: "Laptops", icon: "💻", color: "bg-sky-100" },
  { name: "Smartphones", icon: "📱", color: "bg-pink-100" },
  { name: "Headphones", icon: "🎧", color: "bg-fuchsia-100" },
  { name: "Smart Watches", icon: "⌚", color: "bg-emerald-100" },
  { name: "Gaming", icon: "🎮", color: "bg-indigo-100" },
  { name: "Accessories", icon: "⌚", color: "bg-green-100" },
  { name: "Smart Home", icon: "🏠", color: "bg-sky-100" },
];

const products = [
  { id: 1, name: "1200Mbps 5 Antenna WiFi Repeater", price: 1500, oldPrice: 1850, category: "Adapter & Charger", rating: 4.8, image: "/images/products/product-1.jpg" },
  { id: 2, name: "6-Antenna Wi-Fi Repeater 300Mbps", price: 1190, oldPrice: 1500, category: "Networking", rating: 4.7, image: "/images/products/product-2.jpg" },
  { id: 3, name: "Apple AirPods 3rd Generation", price: 2110, oldPrice: 2800, category: "Earbuds", rating: 4.9, image: "/images/products/product-3.jpg" },
  { id: 4, name: "HOCO EQ10 Plus Premium TWS Bluetooth Earbuds", price: 1150, oldPrice: 1450, category: "Earbuds", rating: 4.6, image: "/images/products/product-4.jpg" },
  { id: 5, name: "HOCO EQ22 Plus Premium TWS Earbuds", price: 1150, oldPrice: 1450, category: "Earbuds", rating: 4.7, image: "/images/products/product-5.jpg" },
  { id: 6, name: "HOCO 5Q34 Plus Premium TWS Bluetooth Earbuds", price: 1150, oldPrice: 1400, category: "Earbuds", rating: 4.5, image: "/images/products/product-6.jpg" },
  { id: 7, name: "BW11s Smartwatch SIM Calling", price: 2000, oldPrice: 2500, category: "Smart Watch", rating: 4.8, image: "/images/products/product-7.jpg" },
  { id: 8, name: "8W16 CamSim Smart Watch", price: 2300, oldPrice: 2800, category: "Smart Watch", rating: 4.6, image: "/images/products/product-8.jpg" },
];

const flashProducts = [
  { id: "special-flash-1", name: "Velvet Shoulder Bag", price: 70, oldPrice: 199, image: "/images/flash/flash-1.jpg" },
  { id: "special-flash-2", name: "Green V-neck Sweater", price: 139, oldPrice: 199, image: "/images/flash/flash-2.jpg" },
  { id: "special-flash-3", name: "Pear Conference 1Kg", price: 219, oldPrice: 399, image: "/images/flash/flash-3.jpg" },
  { id: "special-flash-4", name: "Gear 360 Camera", price: 150, oldPrice: 299, image: "/images/flash/flash-4.jpg" },
  { id: "special-flash-5", name: "Electrolux Washing Cushion", price: 68, oldPrice: 88, image: "/images/flash/flash-5.jpg" },
  { id: "special-flash-6", name: "Beats Studio3 Wireless", price: 139, oldPrice: 199, image: "/images/flash/flash-6.jpg" },
];

const latestProducts = [
  { id: "special-latest-1", name: "V-neck blouse", price: 99, oldPrice: 199, image: "/images/latest/latest-1.jpg" },
  { id: "special-latest-2", name: "I Watch Series 3", price: 250, oldPrice: 399, image: "/images/latest/latest-2.jpg" },
  { id: "special-latest-3", name: "Smart TV Premium UHD", price: 299, oldPrice: 399, image: "/images/latest/latest-3.jpg" },
  { id: "special-latest-4", name: "Pomegranate 1.5kg", price: 99, oldPrice: 120, image: "/images/latest/latest-4.jpg" },
  { id: "special-latest-5", name: "Cmrek Backpack", price: 45, oldPrice: 50, image: "/images/latest/latest-5.jpg" },
  { id: "special-latest-6", name: "Pear leather shoes", price: 120, oldPrice: 150, image: "/images/latest/latest-6.jpg" },
];

const filters = [
  "12.12 Deal Blast",
  "Adapter & Charger",
  "Combo Offers",
  "Earbuds",
  "Headphone",
  "Microphone",
  "Neckband",
  "Networking",
  "Smart Watch",
];

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function normalizeCategoryName(name) {
  return String(name || "").trim().toLocaleLowerCase();
}

function toCartProduct(item) {
  return {
    ...item,
    _id: item._id || item.id,
    title: item.title || item.name,
    compareAtPrice: item.compareAtPrice ?? item.oldPrice ?? null,
    images: item.images?.length
      ? item.images
      : item.image
        ? [{ url: item.image }]
        : [],
    availability: item.availability || "in_stock",
    inventory: item.inventory ?? 1,
  };
}

function toDisplayProduct(item) {
  const oldPrice =
    item.compareAtPrice !== undefined && item.compareAtPrice !== null
      ? item.compareAtPrice
      : item.oldPrice ?? item.price;
  return {
    ...item,
    id: item._id || item.id,
    name: item.title || item.name,
    oldPrice,
    image: item.images?.[0]?.url || item.image || "/assets/placeholder.svg",
  };
}

function CartIconButton({
  item,
  className = "",
  iconClassName = "h-4 w-4",
}) {
  const { addToCart } = useCart();

  return (
    <button
      type="button"
      onClick={() => addToCart(toCartProduct(item), 1)}
      title="Add to cart"
      aria-label={`Add ${item.title || item.name} to cart`}
      className={`inline-flex shrink-0 items-center justify-center rounded bg-[#F1E4D8] text-red-600 transition hover:bg-[#ead8c8] ${className}`}
    >
      <FaShoppingCart className={iconClassName} />
    </button>
  );
}

function Stars({ rating = 5 }) {
  return (
    <span className="text-[12px] tracking-tight text-red-500">
      {"★".repeat(Math.round(rating))}
      <span className="text-gray-300">{"★".repeat(5 - Math.round(rating))}</span>
    </span>
  );
}

function SectionTitle({ children, right }) {
  return (
    <div className="mb-3 flex items-center justify-between border-b border-[#F1E4D8] pb-2">
      <h2 className="font-bold text-gray-800">{children}</h2>
      {right && <span className="cursor-pointer text-xs text-gray-500">{right} →</span>}
    </div>
  );
}

function ProductCard({ product }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const discount = Math.round(
    ((product.oldPrice - product.price) / product.oldPrice) * 100
  );

  return (
    <div className="group min-w-0 overflow-hidden rounded-lg border border-[#F1E4D8] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#FFF5ED] p-2">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />
        <span className="absolute right-1 top-1 rounded-full bg-red-500 px-2 py-1 text-[10px] font-bold text-white">
          -{discount}%
        </span>
      </div>

      <div className="p-2">
        <p className="line-clamp-2 min-h-9 text-xs font-medium text-gray-700">
          {product.name}
        </p>
        <div className="mt-1">
          <span className="text-sm font-bold text-red-600">
            ৳{product.price.toLocaleString("en-US")}
          </span>
          <span className="ml-1 text-[10px] text-gray-400 line-through">
            ৳{product.oldPrice.toLocaleString("en-US")}
          </span>
        </div>
        <div className="mt-2 flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              addToCart(toCartProduct(product), 1, { silent: true });
              router.push("/checkout");
            }}
            className="flex-1 rounded-md bg-red-600 py-1.5 text-[10px] font-semibold text-white transition hover:bg-red-700 sm:py-2 sm:text-xs"
          >
            Buy Now
          </button>
          <CartIconButton item={product} className="px-2 py-1.5 sm:px-3 sm:py-2" />
        </div>
      </div>
    </div>
  );
}

function ProductCarousel({
  products,
  renderItem,
  label,
  header,
  headerClassName = "",
  desktopHeaderControls = false,
  className = "",
}) {
  const trackRef = useRef(null);
  const canScroll = products.length > 5;

  const scroll = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * track.clientWidth,
      behavior: "smooth",
    });
  };

  return (
    <div className={`relative ${className}`}>
      {header && (
        <div className={`mb-3 flex min-w-0 items-center justify-between gap-2 ${headerClassName}`}>
          <div className="min-w-0">{header}</div>
          {canScroll && (
            <div
              className={`flex shrink-0 items-center gap-1 ${desktopHeaderControls ? "" : "lg:hidden"}`}
            >
              <button
                type="button"
                aria-label={`Scroll ${label} left`}
                onClick={() => scroll(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1E4D8] text-red-600 shadow-sm"
              >
                ←
              </button>
              <button
                type="button"
                aria-label={`Scroll ${label} right`}
                onClick={() => scroll(1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow-sm"
              >
                →
              </button>
            </div>
          )}
        </div>
      )}
      <div
        ref={trackRef}
        className="no-scrollbar grid auto-cols-[calc((100%-0.5rem)/2)] grid-flow-col gap-2 overflow-x-auto scroll-smooth sm:auto-cols-[calc((100%-1rem)/3)] xl:auto-cols-[calc((100%-2rem)/5)]"
      >
        {products.map((product, index) => (
          <div
            key={product._id || product.id || `${product.name}-${index}`}
            className="min-w-0"
          >
            {renderItem(product)}
          </div>
        ))}
      </div>
      {canScroll && !desktopHeaderControls && (
        <div className="absolute -left-9 -right-9 top-1/2 z-10 hidden -translate-y-1/2 items-center justify-between lg:flex">
          <button
            type="button"
            aria-label={`Scroll ${label} left`}
            onClick={() => scroll(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1E4D8] text-red-600 shadow-md"
          >
            ←
          </button>
          <button
            type="button"
            aria-label={`Scroll ${label} right`}
            onClick={() => scroll(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white shadow-md"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

function TopPromotions({ banners, bestSeller, leftFeature }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const bestSellerTrackRef = useRef(null);

  const scrollBestSeller = (direction) => {
    const track = bestSellerTrackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth, behavior: "smooth" });
  };
  const promos = [
    { title: "COLORFUL PILLOWS", price: "Starts at $29.99", image: "/images/promo/promo-1.jpg" },
    { title: "INTERIOR DESIGN", price: "$49.89", image: "/images/promo/promo-2.jpg" },
    { title: "OUTDOOR LIVING", price: "Up to 40% Off", image: "/images/promo/promo-3.jpg" },
  ];
  const slides = (banners || []).filter((banner) => banner.imageUrl);
  const imageCards = (leftFeature?.imageCards || []).filter((card) => card.imageUrl);
  const activeBanner = slides.length ? slides[activeIndex % slides.length] : null;
  const bestSellerProducts = (bestSeller?.products || latestProducts).slice(0, 4);

  useEffect(() => {
    if (slides.length < 2) return undefined;
    const timer = setInterval(() => setActiveIndex((index) => (index + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const renderPromoCards = () => imageCards.length ? (
    imageCards.map((card) => (
      <a key={card.id} href={card.link || undefined} className="relative aspect-[4/3] min-w-0 overflow-hidden bg-gray-100 lg:aspect-auto lg:min-h-0 lg:flex-1">
        <Image src={card.imageUrl} alt="" fill unoptimized className="object-cover" />
        {card.buttonName && (
          <span className="absolute bottom-1 left-1 rounded bg-[#F1E4D8] px-1.5 py-1 text-[8px] font-bold text-red-600 shadow sm:bottom-2 sm:left-2 sm:px-2 sm:text-[10px]">
            {card.buttonName}
          </span>
        )}
      </a>
    ))
  ) : promos.map((item) => (
    <div key={item.title} className="relative aspect-[4/3] min-w-0 overflow-hidden bg-gray-100 lg:aspect-auto lg:min-h-0 lg:flex-1">
      <img src={item.image} alt="" className="h-full w-full object-cover" />
    </div>
  ));

  const renderBestSeller = (mobile = false) => (
    <div className={mobile
      ? "order-3 min-w-0 rounded-lg border border-[#F1E4D8] bg-white p-2 lg:hidden"
      : "hidden h-full min-h-0 overflow-y-auto rounded-lg border border-[#F1E4D8] bg-white p-3 lg:order-3 lg:block"}>
      {mobile ? (
        <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#F1E4D8] pb-2">
          <h2 className="text-sm font-bold text-gray-800">{bestSeller?.title || "BEST SELLING"}</h2>
          <div className="flex shrink-0 items-center gap-1">
            <button type="button" aria-label="Scroll best sellers left" onClick={() => scrollBestSeller(-1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F1E4D8] text-sm text-red-600">←</button>
            <button type="button" aria-label="Scroll best sellers right" onClick={() => scrollBestSeller(1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-sm text-white">→</button>
          </div>
        </div>
      ) : (
        <SectionTitle>{bestSeller?.title || "BEST SELLING"}</SectionTitle>
      )}
      <div ref={mobile ? bestSellerTrackRef : undefined} className={mobile ? "no-scrollbar flex gap-2 overflow-x-auto scroll-smooth" : ""}>
        {bestSellerProducts.map((item) => {
          const product = toDisplayProduct(item);
          return (
            <div key={item._id || item.id || item.name} className={mobile ? "flex min-w-[210px] flex-1 items-center gap-2 rounded-md border border-gray-100 p-1.5" : "mb-3 flex items-center gap-2"}>
              <img src={product.image} alt="" className="h-11 w-11 shrink-0 object-contain" />
              <div className="min-w-0 flex-1">
                <Stars rating={item.averageRating || item.rating || 5} />
                <p className="truncate text-xs font-medium">{product.name}</p>
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-semibold text-red-600">৳{product.price}</p>
                  <CartIconButton item={product} className="h-6 w-6" iconClassName="h-3 w-3" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-2.5 lg:h-[320px] lg:grid-cols-[145px_minmax(0,1fr)_220px] lg:gap-3">
      <div className="order-2 grid h-full min-w-0 grid-cols-3 gap-1.5 lg:order-1 lg:flex lg:flex-col lg:gap-3 lg:min-h-0">
        {renderPromoCards()}
      </div>

      <div className="relative order-1 min-h-[170px] overflow-hidden rounded-lg bg-gradient-to-r from-orange-900 via-orange-500 to-rose-600 sm:min-h-[240px] lg:order-2 lg:min-h-0 lg:rounded-none">
        {activeBanner ? (
          <Image key={activeBanner.id} src={activeBanner.imageUrl} alt="" fill unoptimized className="object-cover" />
        ) : (
          <>
            <Image src="/images/banners/mega-sale.jpg" alt="Mega Sale" fill unoptimized className="object-cover" />
            <div className="absolute inset-0 flex items-center bg-black/15 px-3 sm:px-8">
              <div className="max-w-xs text-white">
                <span className="inline-block -rotate-3 bg-white px-2 py-1 text-[10px] font-black text-gray-900 sm:px-3 sm:text-sm">BEST PRICE</span>
                <h1 className="mt-1 text-3xl font-black leading-none drop-shadow-lg sm:mt-2 sm:text-6xl">MEGA SALE</h1>
                <p className="mt-1 text-sm font-extrabold sm:mt-2 sm:text-2xl">UP TO 60% OFF</p>
              </div>
            </div>
          </>
        )}
        {slides.length > 1 && (
          <>
            <button type="button" aria-label="Previous banner" onClick={() => setActiveIndex((index) => (index - 1 + slides.length) % slides.length)} className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-sm text-gray-800 shadow sm:left-3 sm:h-9 sm:w-9">←</button>
            <button type="button" aria-label="Next banner" onClick={() => setActiveIndex((index) => (index + 1) % slides.length)} className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-sm text-gray-800 shadow sm:right-3 sm:h-9 sm:w-9">→</button>
            <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 sm:bottom-3 sm:gap-2">
              {slides.map((banner, index) => (
                <button key={banner.id} type="button" aria-label={`Show banner ${index + 1}`} aria-current={index === activeIndex % slides.length} onClick={() => setActiveIndex(index)} className={`h-2 w-2 rounded-full border border-white sm:h-2.5 sm:w-2.5 ${index === activeIndex % slides.length ? "bg-white" : "bg-black/30"}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {renderBestSeller(true)}
      {renderBestSeller(false)}
    </div>
  );
}

function CategorySection({ items = categories, dynamic = false }) {
  return (
    <div className="grid grid-cols-4 gap-x-2 gap-y-3 rounded-xl bg-white px-2 py-3 shadow-sm sm:grid-cols-7 sm:gap-5 sm:px-5 sm:py-5">
      {items.map((cat) => {
        const image = cat.images?.[0]?.url;
        return (
          <a
            key={cat._id || cat.name}
            href={dynamic && cat.slug ? `/category/${cat.slug}` : undefined}
            className="flex flex-col items-center gap-2"
          >
            <div className={`relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full text-2xl sm:h-20 sm:w-20 sm:text-4xl ${cat.color || "bg-sky-100"}`}>
              {image ? (
                <Image
                  src={image}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                cat.icon || cat.name?.charAt(0)
              )}
            </div>
            <span className="max-w-full text-center text-[10px] font-medium leading-tight text-gray-800 sm:text-sm">
              {cat.name}
            </span>
          </a>
        );
      })}
    </div>
  );
}

function FlashSale({ settings }) {
  const items = settings
    ? (settings.products || []).map(toDisplayProduct)
    : flashProducts;

  return (
    <section className="min-w-0">
      <ProductCarousel
        products={items}
        label="flash-sale products"
        desktopHeaderControls
        header={
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-lg font-extrabold text-gray-900">
              {settings?.title || "FLASH SALE"}
            </h2>
            {settings?.timerEnabled && settings.endsAt ? (
              <SaleCountdown endsAt={settings.endsAt} />
            ) : !settings ? (
              <div className="flex gap-1 text-xs font-bold text-white">
                {["12", "55", "32", "10"].map((time, i) => (
                  <span key={i} className="rounded bg-orange-600 px-2 py-1">
                    {time}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        }
        renderItem={(item) => (
          <div className="relative min-w-0 rounded-lg bg-white p-2 shadow-sm">
              {item.oldPrice > item.price && (
                <span className="absolute right-2 top-2 z-10 rounded-full bg-[#F1E4D8] px-2 py-1 text-[10px] font-bold text-red-700">
                  {Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)}%
                </span>
              )}
              <img src={item.image} alt={item.name} className="aspect-square w-full object-contain" />
              <p className="mt-2 truncate text-xs font-medium">{item.name}</p>
              <p className="text-xs text-gray-400 line-through">৳{item.oldPrice}</p>
              <div className="mt-1 flex items-center justify-between gap-1">
                <p className="text-sm font-bold text-red-600">৳{item.price}</p>
                <CartIconButton item={item} className="h-7 w-7" />
              </div>
          </div>
        )}
      />
    </section>
  );
}

function LatestSidebar({ settings }) {
  return (
<aside className="h-[320px] overflow-y-auto rounded-lg border border-[#F1E4D8] bg-white p-3 lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[185px] lg:overflow-y-auto lg:block">      <SectionTitle>{settings?.title || "LATEST PRODUCTS"}</SectionTitle>
      {(settings?.products || latestProducts).map((item, index) => {
        const product = toDisplayProduct(item);
        return (
        <div
          key={item._id || item.id || item.slug || `${product.name}-${index}`}
          className="mb-3 flex items-center gap-2"
        >
          <img src={product.image} alt="" className="h-14 w-14 shrink-0 object-contain" />
          <div className="min-w-0">
            <Stars rating={item.averageRating || item.rating || 5} />
            <p className="truncate text-xs font-medium">{product.name}</p>
            <div className="flex items-center justify-between gap-1">
              <p className="text-xs text-red-600">
                ৳{product.price} <span className="text-gray-400 line-through">৳{product.oldPrice}</span>
              </p>
              <CartIconButton
                item={product}
                className="h-6 w-6"
                iconClassName="h-3 w-3"
              />
            </div>
          </div>
        </div>
        );
      })}
    </aside>
  );
}


function LatestProductsMobile({ settings }) {
  const items = (settings?.products || latestProducts).map(toDisplayProduct);
  return (
<section className="hidden lg:hidden">
        <SectionTitle>{settings?.title || "LATEST PRODUCTS"}</SectionTitle>
      <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
        {items.map((product, index) => (
          <div key={product._id || product.id || `${product.name}-${index}`} className="flex min-w-0 items-center gap-2 border-b border-gray-100 py-2 last:border-0">
            <img src={product.image} alt={product.name} className="h-14 w-14 shrink-0 object-contain" />
            <div className="min-w-0 flex-1">
              <Stars rating={product.averageRating || product.rating || 5} />
              <p className="line-clamp-2 text-xs font-medium leading-tight text-gray-700">{product.name}</p>
              <div className="mt-1 flex items-center justify-between gap-1">
                <p className="text-xs text-red-600">৳{product.price} <span className="text-[10px] text-gray-400 line-through">৳{product.oldPrice}</span></p>
                <CartIconButton item={product} className="h-6 w-6" iconClassName="h-3 w-3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FilterControls({ selected, setSelected, minPrice, setMinPrice, maxPrice, setMaxPrice, categoryOptions }) {
  return (
    <>
      <div className="mb-5 border-b pb-4">
        <h4 className="mb-3 text-sm font-semibold">Price</h4>
        <div className="flex gap-2">
          <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="w-1/2 min-w-0 rounded border px-2 py-2 text-xs" placeholder="Min" />
          <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-1/2 min-w-0 rounded border px-2 py-2 text-xs" placeholder="Max" />
        </div>
      </div>
      <div className="mb-5 border-b pb-4">
        <h4 className="mb-3 text-sm font-semibold">Categories</h4>
        <div className="max-h-48 space-y-2 overflow-y-auto">
          {categoryOptions.map((category) => (
            <label key={category.value} className="flex cursor-pointer items-center gap-2 text-xs text-gray-600">
              <input type="checkbox" checked={selected.includes(category.value)} onChange={() => setSelected((prev) => prev.includes(category.value) ? prev.filter((item) => item !== category.value) : [...prev, category.value])} className="accent-red-600" />
              {category.label}
            </label>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-2 text-sm font-semibold">Rating</h4>
        <div className="text-xl tracking-widest text-red-500">★★★★★</div>
        <p className="mt-1 text-[10px] text-gray-400">5 stars shown first</p>
      </div>
      {(selected.length > 0 || minPrice || maxPrice) && (
        <button onClick={() => { setSelected([]); setMinPrice(""); setMaxPrice(""); }} className="mt-4 text-xs font-semibold text-red-600">Clear filters ×</button>
      )}
    </>
  );
}

function FilterSidebar({ selected, setSelected, minPrice, setMinPrice, maxPrice, setMaxPrice, categoryOptions = filters.map((name) => ({ value: name, label: name })) }) {
  const controls = { selected, setSelected, minPrice, setMinPrice, maxPrice, setMaxPrice, categoryOptions };
  return (
    <>
      <details className="rounded-lg border border-[#F1E4D8] bg-white p-3 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between font-bold text-gray-800 [&::-webkit-details-marker]:hidden">
          <span>Filters</span>
          <span className="text-xs font-medium text-red-600">Tap to expand +</span>
        </summary>
        <div className="mt-4 border-t border-gray-100 pt-3">
          <FilterControls {...controls} />
        </div>
      </details>
      <aside className="hidden self-start rounded-xl border border-[#F1E4D8] bg-white p-3 lg:sticky lg:top-4 lg:block">
        <h3 className="mb-4 font-bold text-gray-800">Filters</h3>
        <FilterControls {...controls} />
      </aside>
    </>
  );
}

function toCardProduct(product) {
  return {
    ...product,
    id: product._id || product.id,
    name: product.title || product.name,
    oldPrice:
      product.compareAtPrice !== undefined && product.compareAtPrice !== null
        ? product.compareAtPrice
        : product.oldPrice ?? product.price,
    image: product.images?.[0]?.url || product.image || "/assets/placeholder.svg",
  };
}

function DynamicProductGrid({ title, products = [] }) {
  return (
    <section className="rounded-xl bg-[#fff7ef] p-2 sm:p-3">
      <div className="min-w-0 rounded-lg bg-white p-3 sm:p-4">
        {products.length ? (
          <ProductCarousel
            products={products}
            label={`${title} products`}
            header={<h2 className="font-bold text-gray-800">{title}</h2>}
            headerClassName="border-b border-[#F1E4D8] pb-2"
            renderItem={(product) => (
              <ProductCard product={toCardProduct(product)} />
            )}
          />
        ) : (
          <>
            <SectionTitle>{title}</SectionTitle>
            <p className="py-6 text-center text-sm text-gray-500">
              No products have been selected for this section.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function ProductPagination({ page, pageCount, setPage }) {
  if (pageCount <= 1) return null;

  return (
    <div className="mt-5 flex items-center justify-center gap-3">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => setPage((current) => Math.max(1, current - 1))}
        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Previous
      </button>
      <span className="text-sm text-gray-600">
        Page {Math.min(page, pageCount)} of {pageCount}
      </span>
      <button
        type="button"
        disabled={page >= pageCount}
        onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
        className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
}

function SaleCountdown({ endsAt }) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    const initialUpdate = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(initialUpdate);
      clearInterval(timer);
    };
  }, []);

  if (!now) return <span className="text-xs text-gray-500">Loading timer...</span>;
  const remaining = Math.max(0, new Date(endsAt).getTime() - now);
  if (!Number.isFinite(remaining) || remaining === 0) {
    return <span className="text-xs text-gray-500">Sale ended</span>;
  }

  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value) => String(value).padStart(2, "0");

  return (
    <span className="rounded bg-orange-600 px-2 py-1 text-xs font-bold text-white">
      {days ? `${days}d ` : ""}
      {pad(hours)}:{pad(minutes)}:{pad(seconds)}
    </span>
  );
}

export default function HomePage({ initialSettings, initialError }) {
  const [selected, setSelected] = useState([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("default");
  const [finalPage, setFinalPage] = useState(1);
  const [specialSettings, setSpecialSettings] = useState(initialSettings || null);
  const [settingsError, setSettingsError] = useState(initialError || "");
  const [settingsLoaded, setSettingsLoaded] = useState(
    Boolean(initialSettings || initialError),
  );

  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const response = await fetch(`${API}/api/special-collection`, {
          cache: "no-store",
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Could not load this collection.");
        }
        if (cancelled) return;
        setSpecialSettings(data.configured ? data.settings : null);
        setSettingsError("");
      } catch (error) {
        if (!cancelled) {
          setSettingsError(error.message || "Could not load this collection.");
        }
      } finally {
        if (!cancelled) setSettingsLoaded(true);
      }
    }

    loadSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  const collectionProducts = useMemo(
    () =>
      specialSettings
        ? (specialSettings.finalProducts?.products || []).map(toDisplayProduct)
        : products,
    [specialSettings],
  );
  const categoryOptions = useMemo(
    () => {
      const categories = specialSettings?.categories?.filterItems;
      if (!categories) return undefined;

      const uniqueCategories = new Map();
      categories.forEach((category) => {
        const label = String(category.name || "").trim();
        const value = normalizeCategoryName(label);
        if (!value) return;

        const existing = uniqueCategories.get(value);
        if (existing) {
          if (category._id) existing.categoryIds.push(String(category._id));
          return;
        }

        uniqueCategories.set(value, {
          value,
          label,
          categoryIds: category._id ? [String(category._id)] : [],
        });
      });

      return [...uniqueCategories.values()];
    },
    [specialSettings],
  );
  const fallbackCategoryOptions = useMemo(
    () => {
      const uniqueCategories = new Map();
      collectionProducts.forEach((product) => {
        const rawName = product.category?.name || product.category;
        const label = String(rawName || "").trim();
        const value = normalizeCategoryName(label);
        if (value && !uniqueCategories.has(value)) {
          uniqueCategories.set(value, { value, label, categoryIds: [] });
        }
      });
      return [...uniqueCategories.values()];
    },
    [collectionProducts],
  );

  const filteredProducts = useMemo(() => {
    const selectedCategoryIds = new Set(
      (categoryOptions || [])
        .filter((category) => selected.includes(category.value))
        .flatMap((category) => category.categoryIds || []),
    );
    let result = collectionProducts.filter((product) => {
      const productCategoryId = String(
        product.categoryId?._id || product.categoryId || "",
      );
      const productCategoryName = normalizeCategoryName(
        product.category?.name ||
          product.category ||
          product.categoryId?.name,
      );
      const matchesCategory =
        selected.length === 0 ||
        selectedCategoryIds.has(productCategoryId) ||
        selected.includes(productCategoryName);

      const matchesMin =
        !minPrice || product.price >= Number(minPrice);

      const matchesMax =
        !maxPrice || product.price <= Number(maxPrice);

      return matchesCategory && matchesMin && matchesMax;
    });

    if (sort === "low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "high") result = [...result].sort((a, b) => b.price - a.price);

    return result;
  }, [categoryOptions, collectionProducts, selected, minPrice, maxPrice, sort]);
  const finalPageCount = Math.max(1, Math.ceil(filteredProducts.length / 12));
  const currentFinalPage = Math.min(finalPage, finalPageCount);
  const visibleFinalProducts = filteredProducts.slice(
    (currentFinalPage - 1) * 12,
    currentFinalPage * 12,
  );
  const updateSelectedCategories = (update) => {
    setSelected(update);
    setFinalPage(1);
  };
  const updateMinPrice = (value) => {
    setMinPrice(value);
    setFinalPage(1);
  };
  const updateMaxPrice = (value) => {
    setMaxPrice(value);
    setFinalPage(1);
  };

  if (!settingsLoaded) {
    return (
      <main
        className="flex min-h-[50vh] items-center justify-center bg-[#f3f4f6]"
        aria-label="Loading special collection"
      >
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#F1E4D8] border-t-red-600" />
      </main>
    );
  }

  if (specialSettings) {
    const additionalSections = new Map(
      (specialSettings.additionalProductSections || []).map((section) => [
        section.id,
        section,
      ]),
    );
    const renderConfiguredSection = (sectionId) => {
      if (sectionId === "section1") {
        return specialSettings.section1Enabled ? (
          <TopPromotions
            key={sectionId}
            banners={specialSettings.banners?.items}
            bestSeller={specialSettings.leftFeature}
            leftFeature={specialSettings.leftFeature}
          />
        ) : null;
      }

      if (sectionId === "section2") {
        return specialSettings.section2Enabled ? (
          <CategorySection
            key={sectionId}
            items={specialSettings.categories?.items || []}
            dynamic
          />
        ) : null;
      }

      if (sectionId === "section3") {
        if (!specialSettings.section3Enabled) return null;
        const bannerUrl =
          specialSettings.flashSaleBanner?.imageUrl ||
          "/images/banners/anniversary.jpg";
        return (
          <div
            key={sectionId}
            className="relative grid grid-cols-1 gap-4 lg:grid-cols-[185px_minmax(0,1fr)]"
          >
            <LatestSidebar settings={specialSettings.latestProducts} />
            <div className="min-w-0 space-y-4 lg:col-start-2">
              <FlashSale settings={specialSettings.flashSale} />
              <LatestProductsMobile settings={specialSettings.latestProducts} />
              <div className="relative min-h-[100px] overflow-hidden rounded-lg bg-[#F1E4D8] sm:min-h-[145px]">
                <Image src={bannerUrl} alt="" fill unoptimized className="object-cover" />
              </div>
            </div>
          </div>
        );
      }

      if (sectionId === "section4") {
        if (!specialSettings.section4Enabled) return null;
        return (
          <section
            key={sectionId}
            className="grid grid-cols-1 items-start gap-4 rounded-xl bg-[#fff7ef] p-2 sm:p-3 lg:grid-cols-[190px_minmax(0,1fr)]"
          >
            <FilterSidebar
              selected={selected}
              setSelected={updateSelectedCategories}
              minPrice={minPrice}
              setMinPrice={updateMinPrice}
              maxPrice={maxPrice}
              setMaxPrice={updateMaxPrice}
              categoryOptions={categoryOptions || []}
            />
            <div className="min-w-0">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {specialSettings.finalProducts?.title || "Products"}
                  </h2>
                 
                </div>
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setFinalPage(1);
                  }}
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                >
                  <option value="default">Default</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {visibleFinalProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {filteredProducts.length === 0 && (
                <div className="rounded-lg bg-white py-12 text-center text-sm text-gray-500">
                  No products found.
                </div>
              )}
              <ProductPagination
                page={currentFinalPage}
                pageCount={finalPageCount}
                setPage={setFinalPage}
              />
            </div>
          </section>
        );
      }

      const section = additionalSections.get(sectionId);
      return section?.enabled ? (
        <DynamicProductGrid
          key={section.id}
          title={section.title}
          products={section.products || []}
        />
      ) : null;
    };

    return (
      <main className="min-h-screen bg-[#f3f4f6] pb-10">
        <div className="mx-auto max-w-[1440px] space-y-2.5 px-1.5 py-2 sm:space-y-3 sm:px-4 sm:py-3 lg:space-y-4">
          {settingsError && (
            <p
              role="alert"
              className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              {settingsError} Showing the previous collection layout.
            </p>
          )}
          {(specialSettings.sectionOrder || [
            "section1",
            "section2",
            "section3",
            "section4",
            ...additionalSections.keys(),
          ]).map(renderConfiguredSection)}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f3f4f6] pb-10">
      <div className="mx-auto max-w-[1440px] space-y-2.5 px-1.5 py-2 sm:space-y-3 sm:px-4 sm:py-3 lg:space-y-4">
        {settingsError && (
          <p
            role="alert"
            className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            {settingsError} Showing the previous collection layout.
          </p>
        )}

        {/* Top promotional area */}
        <TopPromotions />

        {/* Categories */}
        <CategorySection />

        {/* Latest products + flash sale + banner */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[185px_minmax(0,1fr)]">
          <LatestSidebar />

          <div className="min-w-0 space-y-4">
            <FlashSale />
            <LatestProductsMobile />

            <div className="relative flex min-h-[100px] items-center overflow-hidden rounded-lg bg-gradient-to-r from-red-700 to-[#fd6b66] px-3 text-white sm:min-h-[145px] sm:px-10">
              <div className="relative z-10">
                <p className="text-xs font-semibold uppercase tracking-widest">3 Years Anniversary</p>
                <h2 className="mt-1 text-3xl font-black sm:text-5xl">50% OFF</h2>
                <p className="text-sm">SITEWIDE</p>
                <button className="mt-2 rounded bg-white px-5 py-1.5 text-xs font-bold text-red-600">
                  SHOP NOW
                </button>
              </div>
              <img
                src="/images/banners/anniversary.jpg"
                alt="Anniversary promotion"
                className="absolute inset-0 h-full w-full object-cover opacity-80"
              />
            </div>
          </div>
        </div>

        {/* Main products */}
        <section className="grid grid-cols-1 items-start gap-4 rounded-xl bg-[#fff7ef] p-2 sm:p-3 lg:grid-cols-[190px_minmax(0,1fr)]">
          <FilterSidebar
            selected={selected}
            setSelected={updateSelectedCategories}
            minPrice={minPrice}
            setMinPrice={updateMinPrice}
            maxPrice={maxPrice}
            setMaxPrice={updateMaxPrice}
            categoryOptions={fallbackCategoryOptions}
          />

          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Products</h2>
                <p className="text-xs text-gray-500">
                  {filteredProducts.length} products found
                </p>
              </div>

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setFinalPage(1);
                }}
                className="rounded-md border border-[#F1E4D8] bg-white px-3 py-2 text-xs outline-none"
              >
                <option value="default">Default</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {visibleFinalProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <ProductPagination
              page={currentFinalPage}
              pageCount={finalPageCount}
              setPage={setFinalPage}
            />

            {filteredProducts.length === 0 && (
              <div className="rounded-lg bg-white py-12 text-center text-sm text-gray-500">
                No products found.
              </div>
            )}
          </div>
        </section>

      </div>
    </main>
  );
}

