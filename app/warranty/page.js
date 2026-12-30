import PolicySidebar from "@/components/Policy/Sidebar";
import WarrantyAccordion from "@/components/Policy/WarrantyAccordion";
import { siteTitle, getStoreName } from "@/lib/storeMeta";

export async function generateMetadata() {
  const [title, storeName] = await Promise.all([
    siteTitle("Warranty Policy"),
    getStoreName(),
  ]);
  return {
    title,
    description: `${storeName}'s official warranty policy. Learn about warranty coverage, exclusions, and how to claim warranty using your Order ID or Invoice Number.`,
  };
}

export default function WarrantyPage() {
  return (
    <main className="max-w-7xl mx-auto px-2 py-16 grid grid-cols-1 md:grid-cols-4 gap-8">
      <aside className="md:col-span-1">
        <PolicySidebar />
      </aside>
      <div className="md:col-span-3 space-y-6 text-gray-600">
        <h1 className="text-3xl font-bold mb-6">Warranty Policy</h1>
        <WarrantyAccordion />
      </div>
    </main>
  );
}
