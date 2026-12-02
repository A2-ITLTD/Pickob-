"use client";

import { useUser } from "@/components/context/UserContext";
import { hasPermission } from "@/lib/permissions";

export default function SpecialCollectionSettingsPage() {
  const { user } = useUser();

  if (user && !hasPermission(user, "content.special_collections")) {
    return (
      <div className="max-w-3xl mx-auto mt-12 p-6 bg-white rounded shadow text-center">
        <h2 className="text-xl font-semibold">Access denied</h2>
        <p className="mt-2 text-sm text-gray-600">
          You do not have permission to manage special collection settings.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold text-gray-900">
        Special Collection Settings
      </h1>
      <p className="text-sm text-gray-600">
        Settings for the special collection page will be added here.
      </p>
    </section>
  );
}
