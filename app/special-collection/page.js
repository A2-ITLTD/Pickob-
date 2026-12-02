
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FaShoppingCart } from "react-icons/fa";
import { useCart } from "@/components/context/CartContext";

const categories = [
  { name: "Laptops", icon: "💻", color: "bg-[#FCECF2]" },
  { name: "Smartphones", icon: "📱", color: "bg-[#FCECF2]" },
  { name: "Headphones", icon: "🎧", color: "bg-[#FCECF2]" },
  { name: "Smart Watches", icon: "⌚", color: "bg-[#FCECF2]" },
  { name: "Gaming", icon: "🎮", color: "bg-[#FCECF2]" },
  { name: "Accessories", icon: "⌚", color: "bg-[#FCECF2]" },
  { name: "Smart Home", icon: "🏠", color: "bg-[#FCECF2]" },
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
            className="flex-1 rounded-md bg-red-600 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            Buy Now
          </button>
          <CartIconButton item={product} className="px-3 py-2" />
        </div>
      </div>
    </div>
  );
}

function TopPromotions() {
  const promos = [
    { title: "COLORFUL PILLOWS", price: "Starts at $29.99", image: "/images/promo/promo-1.jpg" },
    { title: "INTERIOR DESIGN", price: "$49.89", image: "/images/promo/promo-2.jpg" },
    { title: "OUTDOOR LIVING", price: "Up to 40% Off", image: "/images/promo/promo-3.jpg" },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 lg:h-[280px] lg:grid-cols-[145px_minmax(0,1fr)_220px]">
      <div className="hidden h-full min-h-0 flex-col gap-3 lg:flex">
        {promos.map((item) => (
          <div key={item.title} className="relative min-h-0 flex-1 overflow-hidden bg-gray-100">
            <img src={item.image} alt="" className="h-full w-full object-cover" />
          </div>
        ))}
      </div>

      <div className="relative min-h-[230px] overflow-hidden rounded-lg bg-gradient-to-r from-red-700 via-red-600 to-[#fd6b66] sm:min-h-[280px] lg:rounded-none">
        <img
          src="/images/banners/mega-sale.jpg"
          alt="Mega Sale"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 flex items-center bg-black/15 px-5 sm:px-8">
          <div className="max-w-xs text-white">
            <span className="inline-block -rotate-3 bg-white px-3 py-1 text-sm font-black text-gray-900">
              BEST PRICE
            </span>
            <h1 className="mt-2 text-4xl font-black leading-none drop-shadow-lg sm:text-6xl">
              MEGA SALE
            </h1>
            <p className="mt-2 text-lg font-extrabold sm:text-2xl">
              UP TO 60% OFF
            </p>
          </div>
        </div>
      </div>

      <div className="hidden h-full min-h-0 overflow-y-auto rounded-lg border border-[#F1E4D8] bg-white p-3 lg:block">
        <SectionTitle>BEST SELLING</SectionTitle>
        {latestProducts.slice(0, 4).map((item) => (
          <div key={item.name} className="mb-3 flex items-center gap-2">
            <img src={item.image} alt="" className="h-12 w-12 object-contain" />
            <div className="min-w-0 flex-1">
              <Stars />
              <p className="truncate text-xs font-medium">{item.name}</p>
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs font-semibold text-red-600">৳{item.price}</p>
                <CartIconButton
                  item={item}
                  className="ml-auto h-6 w-6"
                  iconClassName="h-3 w-3"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CategorySection() {
  return (
    <div className="grid grid-cols-4 gap-3 rounded-xl bg-white px-2 py-5 shadow-sm sm:grid-cols-7 sm:gap-5 sm:px-5">
      {categories.map((cat) => (
        <button key={cat.name} className="flex flex-col items-center gap-2">
          <div className={`flex h-14 w-14 items-center justify-center rounded-full text-3xl sm:h-20 sm:w-20 sm:text-4xl ${cat.color}`}>
            {cat.icon}
          </div>
          <span className="text-center text-xs font-medium text-gray-800 sm:text-sm">
            {cat.name}
          </span>
        </button>
      ))}
    </div>
  );
}

function FlashSale() {
  const [index, setIndex] = useState(0);

  const visible = [...flashProducts, ...flashProducts].slice(index, index + 6);

  return (
    <section className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-extrabold text-gray-900">FLASH SALE</h2>
          <div className="flex gap-1 text-xs font-bold text-white">
            {["12", "55", "32", "10"].map((time, i) => (
              <span key={i} className="rounded bg-red-600 px-2 py-1">{time}</span>
            ))}
          </div>
        </div>
        <span className="text-xs text-gray-500">See All Categories →</span>
      </div>

      <div className="relative">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {visible.map((item, i) => (
            <div key={`${item.name}-${i}`} className="relative min-w-0 rounded-lg bg-white p-2 shadow-sm">
              <span className="absolute right-2 top-2 z-10 rounded-full bg-[#F1E4D8] px-2 py-1 text-[10px] font-bold text-red-700">
                45%
              </span>
              <img src={item.image} alt={item.name} className="aspect-square w-full object-contain" />
              <p className="mt-2 truncate text-xs font-medium">{item.name}</p>
              <p className="text-xs text-gray-400 line-through">৳{item.oldPrice}</p>
              <div className="mt-1 flex items-center justify-between gap-1">
                <p className="text-sm font-bold text-red-600">৳{item.price}</p>
                <CartIconButton item={item} className="h-7 w-7" />
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => setIndex((index + 1) % flashProducts.length)}
          className="absolute -right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-md sm:flex"
        >
          →
        </button>
        <button
          onClick={() => setIndex((index + flashProducts.length - 1) % flashProducts.length)}
          className="absolute -left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-700 shadow-md sm:flex"
        >
          ←
        </button>
      </div>
    </section>
  );
}

function LatestSidebar() {
  return (
    <aside className="hidden h-full min-h-0 overflow-y-auto rounded-lg border border-[#F1E4D8] bg-white p-3 lg:block">
      <SectionTitle>LATEST PRODUCTS</SectionTitle>
      {latestProducts.map((item) => (
        <div key={item.name} className="mb-3 flex items-center gap-2">
          <img src={item.image} alt="" className="h-14 w-14 shrink-0 object-contain" />
          <div className="min-w-0">
            <Stars />
            <p className="truncate text-xs font-medium">{item.name}</p>
            <div className="flex items-center justify-between gap-1">
              <p className="text-xs text-red-600">
                ৳{item.price} <span className="text-gray-400 line-through">৳{item.oldPrice}</span>
              </p>
              <CartIconButton
                item={item}
                className="h-6 w-6"
                iconClassName="h-3 w-3"
              />
            </div>
          </div>
        </div>
      ))}
    </aside>
  );
}

function FilterSidebar({ selected, setSelected, minPrice, setMinPrice, maxPrice, setMaxPrice }) {
  return (
    <aside className="rounded-xl border border-[#F1E4D8] bg-white p-3">
      <h3 className="mb-4 font-bold text-gray-800">Filters</h3>

      <div className="mb-5 border-b pb-4">
        <h4 className="mb-3 text-sm font-semibold">Price</h4>
        <div className="flex gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-1/2 min-w-0 rounded border px-2 py-2 text-xs"
            placeholder="Min"
          />
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-1/2 min-w-0 rounded border px-2 py-2 text-xs"
            placeholder="Max"
          />
        </div>
      </div>

      <div className="mb-5 border-b pb-4">
        <h4 className="mb-3 text-sm font-semibold">Categories</h4>
        <div className="max-h-48 space-y-2 overflow-y-auto">
          {filters.map((filter) => (
            <label key={filter} className="flex cursor-pointer items-center gap-2 text-xs text-gray-600">
              <input
                type="checkbox"
                checked={selected.includes(filter)}
                onChange={() =>
                  setSelected((prev) =>
                    prev.includes(filter)
                      ? prev.filter((item) => item !== filter)
                      : [...prev, filter]
                  )
                }
                className="accent-red-600"
              />
              {filter}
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
        <button
          onClick={() => {
            setSelected([]);
            setMinPrice("");
            setMaxPrice("");
          }}
          className="mt-4 text-xs font-semibold text-red-600"
        >
          Clear filters ×
        </button>
      )}
    </aside>
  );
}

export default function HomePage() {
  const [selected, setSelected] = useState([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("default");

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        selected.length === 0 || selected.includes(product.category);

      const matchesMin =
        !minPrice || product.price >= Number(minPrice);

      const matchesMax =
        !maxPrice || product.price <= Number(maxPrice);

      return matchesCategory && matchesMin && matchesMax;
    });

    if (sort === "low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "high") result = [...result].sort((a, b) => b.price - a.price);

    return result;
  }, [selected, minPrice, maxPrice, sort]);

  return (
    <main className="min-h-screen bg-[#FFF5ED] pb-10">
      <div className="mx-auto max-w-[1440px] space-y-3 px-2 py-3 sm:px-4 lg:space-y-4">

        {/* Top promotional area */}
        <TopPromotions />

        {/* Categories */}
        <CategorySection />

        {/* Latest products + flash sale + banner */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[185px_minmax(0,1fr)]">
          <LatestSidebar />

          <div className="min-w-0 space-y-4">
            <FlashSale />

            <div className="relative flex min-h-[125px] items-center overflow-hidden rounded-lg bg-gradient-to-r from-red-700 to-[#fd6b66] px-5 text-white sm:min-h-[145px] sm:px-10">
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
            setSelected={setSelected}
            minPrice={minPrice}
            setMinPrice={setMinPrice}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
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
                onChange={(e) => setSort(e.target.value)}
                className="rounded-md border border-[#F1E4D8] bg-white px-3 py-2 text-xs outline-none"
              >
                <option value="default">Default</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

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
