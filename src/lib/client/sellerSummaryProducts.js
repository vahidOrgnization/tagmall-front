import { formatPrice } from "./utils.js";

export function getSellerProductImage(source, { allowLocal = false } = {}) {
  try {
    const url = new URL(source);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password &&
      ["backend.tagmall.ir", "tagmall.ir"].includes(url.hostname) && !url.port) return url.href;
    if (allowLocal && process.env.NODE_ENV === "development" && url.protocol === "http:" &&
      !url.username && !url.password && ["127.0.0.1", "localhost"].includes(url.hostname) &&
      ["8000", "8001"].includes(url.port) && url.pathname.startsWith("/storage/")) return url.href;
  } catch { /* The API may omit an image. */ }
  return null;
}

export function getSellerSummaryProducts(summary) {
  if (!Array.isArray(summary?.top_products)) return [];
  return summary.top_products.filter((item) => item?.product_id != null).map((item) => {
    const image = getSellerProductImage(item.image_url);
    const price = item.currency === "IRR" && item.unit_price != null && Number.isFinite(Number(item.unit_price))
      ? `${formatPrice(Number(item.unit_price) / 10)} تومان` : "—";
    return {
      id: String(item.product_id),
      code: item.sku || String(item.product_id),
      title: item.name || "—",
      category: "—",
      priceFrom: price,
      priceTo: "",
      stock: "—",
      stockCount: null,
      status: { label: "نامشخص", bg: "bg-surface-muted", color: "text-text-secondary" },
      image,
      salesCount: item.sales_count,
      ordersCount: item.orders_count,
      live: true,
    };
  });
}
