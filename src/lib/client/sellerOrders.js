import { formatISOToPersianDate, formatPrice, toPersianNumber } from "@/lib/client/utils";

export const ORDER_STATUS_STYLES = {
  "در انتظار تأیید": "bg-secondary-50 text-secondary",
  "در حال پردازش": "bg-secondary-50 text-secondary",
  "در حال آماده‌سازی": "bg-secondary-50 text-secondary",
  "ارسال شده": "bg-primary/10 text-primary",
  "تحویل داده شده": "bg-success-strong/10 text-success-strong",
  "تحویل شده": "bg-success-strong/10 text-success-strong",
  "لغو شده": "bg-figma-error-surface text-figma-error",
  "تایید شده": "bg-success-strong/10 text-success-strong",
  "تکمیل شده": "bg-success-strong/10 text-success-strong",
  "مرجوع شده": "bg-warning-light text-warning",
  "بازپرداخت شده": "bg-warning-light text-warning",
  "تعلیق شده": "bg-error-light text-error",
};

const STATUS_GROUPS = {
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

export function orderPrice(amount, currency) {
  if (amount == null || !Number.isFinite(Number(amount)) || currency !== "IRR") return "—";
  return `${formatPrice(Number(amount) / 10)} تومان`;
}

export function orderDateTime(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "—";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date).map(({ type, value: part }) => [type, part]));
  return `${parts.day} ${parts.month} ${parts.year} ساعت ${parts.hour}:${parts.minute}`;
}

export function mapSellerOrder(order) {
  const preparationDays = Number.isInteger(order.preparation_days) && order.preparation_days >= 0
    ? order.preparation_days : null;
  return {
    id: String(order.id),
    number: toPersianNumber(order.order_number || String(order.id)),
    date: toPersianNumber(order.created_at_human || order.created_at_jalali || "—"),
    buyer: order.buyer_name || order.customer?.name || "—",
    items: order.items_count == null ? "—" : `${formatPrice(order.items_count)} کالا`,
    method: order.delivery_method_label || "—",
    deliveryType: order.delivery_method,
    total: orderPrice(order.total_amount, order.currency),
    preparationDays,
    promise: preparationDays !== null
      ? preparationDays === 0 ? "همان روز" : `${toPersianNumber(preparationDays)} روز کاری`
      : order.expected_delivery_at ? formatISOToPersianDate(order.expected_delivery_at) : "—",
    status: order.status_label || "—",
    statusGroup: STATUS_GROUPS[order.status] || null,
    state: order.status,
    raw: order,
  };
}
