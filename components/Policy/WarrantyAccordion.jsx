"use client";

import Accordion from "./Accordion";
import { useStoreSettings } from "@/components/context/StoreSettingsContext";

export default function WarrantyAccordion() {
  const { policyContent } = useStoreSettings();
  const items = Array.isArray(policyContent?.warranty) ? policyContent.warranty : [];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-100 text-amber-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">ওয়ারেন্টি পলিসি</h2>
          <p className="text-xs text-gray-500">
            কভারেজ, শর্তাবলী ও ক্লেইম প্রক্রিয়া
          </p>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item, idx) =>
            item.type === "paragraph" ? (
              <div
                key={idx}
                className="rounded-xl border border-amber-200 bg-amber-50/70 px-5 py-4 text-sm text-gray-800 whitespace-pre-line leading-relaxed"
              >
                {item.answer}
              </div>
            ) : (
              <Accordion key={idx} items={[item]} />
            ),
          )}
        </div>
      ) : (
        <p className="text-sm text-gray-400">কোনো তথ্য পাওয়া যায়নি।</p>
      )}
    </div>
  );
}
