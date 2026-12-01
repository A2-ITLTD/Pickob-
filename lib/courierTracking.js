export function buildPathaoTrackingUrl(trackingId, phone) {
  if (!trackingId || !phone) return "";

  const params = new URLSearchParams({
    consignment_id: String(trackingId).trim(),
    phone: String(phone).trim(),
  });
  return `https://merchant.pathao.com/tracking?${params.toString()}`;
}

export function getOrderTrackingUrl(order) {
  const shipment = order?.shipment || {};
  const savedUrl = shipment.trackingUrl || "";
  const canonicalUrl = buildPathaoTrackingUrl(
    shipment.trackingId,
    order?.billingDetails?.phone,
  );

  if (shipment.courier !== "pathao" || !canonicalUrl) return savedUrl;
  if (!savedUrl) return canonicalUrl;

  try {
    const url = new URL(savedUrl);
    if (
      url.hostname === "merchant.pathao.com" &&
      ["/courier/tracking", "/tracking"].includes(url.pathname)
    ) {
      return canonicalUrl;
    }
  } catch {
    return savedUrl;
  }

  return savedUrl;
}
