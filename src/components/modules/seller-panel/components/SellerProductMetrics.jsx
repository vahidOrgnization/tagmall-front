"use client";

import Image from "next/image";
import {
  BoxIcon,
  CursorClickIcon,
  CoinFrontSwapIcon,
  GridSquareCircleIcon,
  BarcodeReadIcon,
} from "@/icons";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export const DEFAULT_PRODUCT = {
  title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
  code: "SM-S928B/DS",
  image: "/assets/images/seller/new-product/s24_ultra.png",
};

const METRICS = [
  { title: "بازدید امروز", value: "۲۴۵ بازدید", change: "+۸٪", icon: BoxIcon, color: "bg-secondary/10 text-secondary" },
  { title: "خرید موفق امروز", value: "۲۰۰ خرید موفق", change: "+۸٪", icon: CursorClickIcon, color: "bg-error/10 text-error" },
  { title: "کلیک های رایگان امروز", value: "۲۱۵۲ کلیک", change: "روزانه", icon: GridSquareCircleIcon, color: "bg-primary/10 text-primary" },
  { title: "نرخ کلیک", value: "۵۰۰ تومان", change: "پلکانی", icon: CoinFrontSwapIcon, color: "bg-secondary/10 text-secondary" },
];

export function ProductMetrics({ onOpen, inDialog = false }) {
  const metrics = inDialog ? [METRICS[1], METRICS[0], METRICS[3], METRICS[2]] : METRICS;
  return (
    <section aria-label="آمار محصول" className="flex flex-col gap-2">
      {!inDialog && <p className="text-caption text-text-secondary">پیش‌نمایش موقت آمار محصول</p>}
      <div className={`grid grid-cols-2 gap-3 ${inDialog ? "" : "lg:grid-cols-4 lg:gap-4"}`}>
      {metrics.map(({ title, value, change, icon: Icon, color }) => (
        <article key={title} className={`flex min-w-0 flex-col gap-2 rounded-xl bg-surface p-3 lg:gap-3 lg:p-5 ${inDialog ? "border border-border-default bg-surface-subtle" : ""}`}>
          <div className="flex items-center justify-between gap-1">
            <h2 className={inDialog ? "text-[14px] leading-[22px] [font-weight:325] text-text-primary" : "text-[12px] leading-[18px] [font-weight:325] text-text-muted"}>{title}</h2>
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg lg:size-10 ${inDialog ? "bg-primary/10 text-primary" : color}`}><Icon size={20} /></span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <p className={inDialog ? "text-[22px] leading-[30px] [font-weight:450] text-text-primary" : "text-[18px] leading-[28px] [font-weight:325] text-text-primary"}>{value}</p>
            <span className={inDialog ? "text-[14px] leading-[22px] [font-weight:325] text-success-strong" : "text-[12px] leading-[18px] [font-weight:600] text-success-strong"}>{change}</span>
          </div>
        </article>
      ))}
      </div>
    </section>
  );
}

export function ProductMetricsDialog({ product = DEFAULT_PRODUCT, open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" overlayClassName="theme-new yekan-bakh-ui" className="theme-new yekan-bakh-ui max-w-3xl bg-surface [&>button]:left-4 [&>button]:right-auto">
        <DialogHeader className="border-b border-border-subtle pb-4">
          <DialogTitle className="text-[22px]! leading-[30px]! [font-weight:450]! tracking-normal!">جزئیات شاخص‌های محصول</DialogTitle>
          <DialogDescription className="sr-only">آمار بازدید و خرید محصول</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-4 rounded-xl border border-border-default bg-surface-subtle p-4">
          {product.image ? <Image src={product.image} alt="" width={56} height={56} className="size-14 object-contain" /> : <BarcodeReadIcon size={28} />}
          <div className="text-small text-text-primary">{product.title}<p className="text-caption text-text-muted">شناسه محصول: {product.code}</p></div>
        </div>
        {product.live ? (
          <dl className="grid grid-cols-2 gap-3 text-small">
            <div className="rounded-lg bg-surface-subtle p-4"><dt>تعداد فروش</dt><dd>{product.salesCount?.toLocaleString("fa-IR") ?? "—"}</dd></div>
            <div className="rounded-lg bg-surface-subtle p-4"><dt>تعداد سفارش</dt><dd>{product.ordersCount?.toLocaleString("fa-IR") ?? "—"}</dd></div>
            <p className="col-span-2 text-caption text-text-muted">آمار بازدید در خلاصهٔ داشبورد موجود نیست.</p>
          </dl>
        ) : <ProductMetrics inDialog />}
      </DialogContent>
    </Dialog>
  );
}
