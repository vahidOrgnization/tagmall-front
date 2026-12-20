export const SELLER_ORDERS = [
  {
    id: "DM-۴۸۱۹",
    date: "۵ دقیقه پیش",
    buyer: "سهراب سپهری",
    items: "۳ کالا",
    method: "ارسال توسط فروشنده",
    promise: "۱ روز کاری",
    status: "در انتظار تأیید",
  },
  {
    id: "DM-۴۸۱۸",
    date: "۱۵ دقیقه پیش",
    buyer: "نیما یوشیج",
    items: "۱ کالا",
    method: "مراجعه به فروشگاه",
    promise: "کارت به کارت",
    status: "ارسال شده",
  },
  {
    id: "DM-۴۸۱۷",
    date: "۲ ساعت پیش",
    buyer: "سیمین بهبهانی",
    items: "۵ کالا",
    method: "ارسال توسط فروشنده",
    promise: "کیف پول",
    status: "تحویل داده شده",
  },
  {
    id: "DM-۴۸۱۶",
    date: "دیروز",
    buyer: "پروین اعتصامی",
    items: "۲ کالا",
    method: "مراجعه به فروشگاه",
    promise: "پرداخت آنلاین",
    status: "لغو شده",
  },
  {
    id: "DM-۴۸۱۵",
    date: "۲۸ مرداد ۱۴۰۵",
    buyer: "جلال آل احمد",
    items: "۴ کالا",
    method: "مراجعه به فروشگاه",
    promise: "پرداخت آنلاین",
    status: "در حال پردازش",
  },
  {
    id: "DM-۴۸۱۴",
    date: "۲۷ مرداد ۱۴۰۵",
    buyer: "فروغ فرخزاد",
    items: "۱ کالا",
    method: "مراجعه به فروشگاه",
    promise: "پرداخت آنلاین",
    status: "تحویل داده شده",
  },
  {
    id: "DM-۴۸۱۳",
    date: "۲۷ مرداد ۱۴۰۵",
    buyer: "هوشنگ ابتهاج",
    items: "۲ کالا",
    method: "ارسال توسط فروشنده",
    promise: "کارت به کارت",
    status: "در حال پردازش",
  },
  {
    id: "DM-۴۸۱۲",
    date: "۲۶ مرداد ۱۴۰۵",
    buyer: "مهدی اخوان ثالث",
    items: "۸ کالا",
    method: "مراجعه به فروشگاه",
    promise: "کیف پول",
    status: "ارسال شده",
  },
  {
    id: "DM-۴۸۱۱",
    date: "۲۵ مرداد ۱۴۰۵",
    buyer: "احمد شاملو",
    items: "۳ کالا",
    method: "مراجعه به فروشگاه",
    promise: "پرداخت آنلاین",
    status: "تحویل داده شده",
  },
  {
    id: "DM-۴۸۱۰",
    date: "۲۴ مرداد ۱۴۰۵",
    buyer: "شهریار تبریزی",
    items: "۱ کالا",
    method: "مراجعه به فروشگاه",
    promise: "پرداخت آنلاین",
    status: "لغو شده",
  },
];

export const ORDER_STATUS_STYLES = {
  "در انتظار تأیید": "bg-secondary-100 text-secondary",
  "در حال پردازش": "bg-secondary-100 text-secondary",
  "ارسال شده": "bg-primary-100 text-primary",
  "تحویل داده شده": "bg-success-light text-success",
  "لغو شده": "bg-error-light text-error",
};

// The dashboard exposes a limited set of recent orders. Keep its IDs separate
// from preview IDs so a detail route can resolve the same record.
export function getSellerOrders(summary) {
  const recent = summary?.recent_orders;
  if (!Array.isArray(recent)) return [];
  const statusLabels = {
    pending: "در انتظار تأیید",
    reserved: "در انتظار تأیید",
    awaiting_payment: "در انتظار تأیید",
    paid: "در حال پردازش",
    processing: "در حال پردازش",
    shipped: "ارسال شده",
    delivered: "تحویل داده شده",
    completed: "تحویل داده شده",
    cancelled: "لغو شده",
  };
  return recent.map((order) => ({
    id: String(order.id),
    number: order.order_number || String(order.id),
    date: order.created_at_human || order.created_at_jalali || "—",
    buyer: "—",
    items: order.items_count == null ? "—" : `${order.items_count.toLocaleString("fa-IR")} کالا`,
    method: order.delivery_method_label || "—",
    total: order.currency === "IRR" && order.total_amount != null && Number.isFinite(Number(order.total_amount))
      ? `${(Number(order.total_amount) / 10).toLocaleString("fa-IR")} تومان`
      : "—",
    promise: "—",
    status: order.status_label || "—",
    statusGroup: statusLabels[order.status] || null,
    live: true,
  }));
}
