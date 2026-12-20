"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { getSellerProducts } from "@/lib/server/actions/seller-panel";
import {
  BoxIcon,
  CloseIcon,
  CursorClickIcon,
  CoinFrontSwapIcon,
  GridSquareCircleIcon,
  BarcodeReadIcon,
} from "@/icons";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const METRICS = [
  { title: "بازدید امروز", key: "views_today", changeKey: "views_change_percent", unit: "بازدید", icon: BoxIcon, color: "bg-secondary/10 text-secondary" },
  { title: "خرید موفق امروز", key: "purchases_today", changeKey: "purchases_change_percent", unit: "خرید موفق", icon: CursorClickIcon, color: "bg-error/10 text-error" },
  { title: "کلیک های رایگان امروز", key: "free_clicks_today", unit: "کلیک", icon: GridSquareCircleIcon, color: "bg-primary/10 text-primary" },
  { title: "نرخ کلیک", key: "click_rate", unit: "تومان", icon: CoinFrontSwapIcon, color: "bg-secondary/10 text-secondary" },
];

export function ProductMetrics({ metrics: values, inDialog = false }) {
  const metrics = METRICS;
  return (
    <section aria-label="آمار محصول" className="flex flex-col gap-2">
      <div className={`grid gap-3 ${inDialog ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 lg:grid-cols-4 lg:gap-4"}`}>
      {metrics.map(({ title, key, changeKey, unit, icon: Icon, color }) => (
        <article key={title} className={`flex min-w-0 flex-col gap-2 rounded-xl bg-surface p-3 lg:gap-3 lg:p-5 ${inDialog ? "border border-border-default bg-surface-subtle min-h-[120px] justify-between" : ""}`}>
          <div className={`flex items-center gap-2 ${inDialog ? "flex-row-reverse justify-end" : "justify-between"}`}>
            <h2 className={inDialog ? "text-[14px] leading-[22px] [font-weight:325] text-text-primary" : "text-[12px] leading-[18px] [font-weight:325] text-text-muted"}>{title}</h2>
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg lg:size-10 ${inDialog ? "bg-primary/10 text-primary" : color}`}><Icon size={20} /></span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <p className={inDialog ? "text-[22px] leading-[30px] [font-weight:450] text-text-primary" : "text-[18px] leading-[28px] [font-weight:325] text-text-primary"}>{values?.[key] == null ? "—" : values[key].toLocaleString("fa-IR") + " " + unit}</p>
            <span className={inDialog ? "text-[14px] leading-[22px] [font-weight:325] text-success-strong" : "text-[12px] leading-[18px] [font-weight:600] text-success-strong"} dir="ltr">{values?.[changeKey] == null ? "" : (values[changeKey] > 0 ? "+" : "") + values[changeKey].toLocaleString("fa-IR", { maximumFractionDigits: 1 }).replace("٫", ".") + "٪"}</span>
          </div>
        </article>
      ))}
      </div>
    </section>
  );
}

export function ProductMetricsDialog({ product, open, onOpenChange }) {
  const [values, setValues] = useState(null);
  useEffect(() => {
    if (!open || !product?.id) return;
    let active = true;
    getSellerProducts({ product_id: Number(product.id), per_page: 1 }).then(response => {
      if (active && response.ok) setValues({ id: product.id, metrics: response.data.products[0]?.metrics });
    });
    return () => { active = false; };
  }, [open, product?.id]);
  if (!product) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" overlayClassName="theme-new yekan-bakh-ui bg-text-primary/40 backdrop-blur-none" showCloseButton={false} className="theme-new yekan-bakh-ui max-w-3xl bg-surface flex flex-col gap-4 p-5 max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-[24px] max-sm:rounded-b-none max-sm:px-5 max-sm:pt-3 max-h-[95dvh] overflow-y-auto">
        <div className="mx-auto h-1 w-10 rounded-full bg-border-default sm:hidden" />
        <DialogHeader className="relative text-right items-start border-b border-border-subtle pb-4">
          <DialogTitle className="text-[18px]! leading-[26px]! [font-weight:450]! tracking-normal!">جزئیات شاخص‌های محصول</DialogTitle>
          <DialogClose className="absolute left-0 top-0 rounded-lg bg-surface-subtle p-2 text-text-muted max-sm:hidden" aria-label="بستن"><CloseIcon size={16} /></DialogClose>
          <DialogDescription className="sr-only">آمار بازدید و خرید محصول</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-4 rounded-xl border border-border-default bg-surface-subtle p-4">
          {product.image ? <Image unoptimized src={product.image} alt="" width={56} height={56} className="size-14 object-contain" /> : <BarcodeReadIcon size={28} />}
          <div className="text-small text-text-primary">{product.title}<p className="text-caption text-text-muted">شناسه محصول: {product.code}</p></div>
        </div>
        <ProductMetrics inDialog metrics={values?.id === product.id ? values.metrics : product.metrics} />
      </DialogContent>
    </Dialog>
  );
}
