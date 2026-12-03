import PageClient from "./PageClient";

export const dynamic = "force-dynamic";

export default async function SpecialCollectionPage() {
  let initialSettings = null;
  let initialError = "";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  try {
    const response = await fetch(`${apiUrl}/api/special-collection`, {
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "Could not load this collection.");
    }

    if (data.configured) {
      initialSettings = data.settings;
    }
  } catch (error) {
    initialError = error.message || "Could not load this collection.";
  }

  return (
    <PageClient
      initialSettings={initialSettings}
      initialError={initialError}
    />
  );
}
