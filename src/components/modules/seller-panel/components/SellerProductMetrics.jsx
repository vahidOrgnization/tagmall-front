"use client";

import Image from "next/image";
import SellerProductThumbnail from "./SellerProductThumbnail";
import { useState, useEffect } from "react";
import { getSellerProducts } from "@/lib/server/actions/seller-panel";
import {
  CloseIcon,
} from "@/icons";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const ASSETS = "/assets/images/seller/products/figma";
const METRICS = [
  { title: "بازدید امروز", key: "views_today", changeKey: "views_change_percent", unit: "بازدید", icon: "views", color: "bg-secondary/10", detailOrder: "order-3 lg:order-1", dialogOrder: "order-1 sm:order-2" },
  { title: "خرید موفق امروز", key: "purchases_today", changeKey: "purchases_change_percent", unit: "خرید موفق", icon: "purchases", color: "bg-error-light", detailOrder: "order-4 lg:order-2", dialogOrder: "order-2 sm:order-1" },
  { title: "کلیک های رایگان امروز", key: "free_clicks_today", unit: "کلیک", icon: "free-clicks", color: "bg-primary/10", detailOrder: "order-1 lg:order-3", dialogOrder: "order-3 sm:order-4" },
  { title: "نرخ کلیک", key: "click_rate", unit: "تومان", icon: "rate", color: "bg-secondary/10", detailOrder: "order-2 lg:order-4", dialogOrder: "order-4 sm:order-3" },
];

export function ProductMetrics({ metrics: values, inDialog = false }) {
  return (
    <section aria-label="آمار محصول">
      <div className={inDialog ? "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4" : "grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"}>
        {METRICS.map(({ title, key, changeKey, unit, icon, color, detailOrder, dialogOrder }) => {
          const rawValue = values?.[key];
          const value = key === "click_rate" && values?.click_rate_currency === "IRR" && rawValue != null
            ? rawValue / 10
            : rawValue;
          const change = values?.[changeKey];
          const label = key === "free_clicks_today" && value != null ? "روزانه"
            : key === "click_rate" && value != null ? { tiered: "پلکانی", fixed: "ثابت" }[values?.click_rate_type] : null;
          return (
            <article key={key} className={inDialog
              ? `flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-border-default bg-surface-subtle p-5 min-h-[122px] ${dialogOrder}`
              : `flex min-w-0 flex-col justify-between gap-3 rounded-xl bg-surface p-3 lg:p-5 min-h-[82px] lg:min-h-[120px] ${detailOrder}`}>
              <div className={inDialog ? "flex flex-row-reverse items-center justify-end gap-3" : "flex items-center justify-between gap-1"}>
                <h2 className={inDialog ? "text-[14px] leading-[22px] [font-weight:325] text-text-primary" : "text-[12px] leading-[19px] [font-weight:325] text-text-muted"}>{title}</h2>
                <span className={inDialog ? "flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-50" : `flex size-6 shrink-0 items-center justify-center rounded-lg lg:size-10 lg:rounded-lg ${color}`}>
                  {inDialog ? <Image src={`${ASSETS}/${icon}-dialog.svg`} alt="" width={24} height={24} /> : <>
                    <Image src={`${ASSETS}/${icon}.svg`} alt="" width={24} height={24} className="hidden lg:block" />
                    <Image src={`${ASSETS}/${icon}-mobile.svg`} alt="" width={15} height={15} className="lg:hidden" />
                  </>}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1">
                <p className={inDialog ? "text-[22px] leading-[30px] [font-weight:450] text-text-primary" : "text-[14px] leading-[22px] lg:text-[18px] lg:leading-[28px] [font-weight:325] text-text-primary"}>
                  {value == null ? "—" : value.toLocaleString("fa-IR") + " " + unit}
                </p>
                {(change != null || label) && <span className={inDialog ? "text-[14px] leading-[22px] [font-weight:325] text-success-strong" : "text-[14px] leading-[22px] lg:text-[12px] lg:leading-[19px] [font-weight:325] lg:[font-weight:600] text-success-strong"} dir={label ? "rtl" : "ltr"}>
                  {label || (change > 0 ? "+" : "") + change.toLocaleString("fa-IR", { maximumFractionDigits: 1 }).replace("٫", ".") + "٪"}
                </span>}
              </div>
            </article>
          );
        })}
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
      <DialogContent dir="rtl" overlayClassName="theme-new yekan-bakh-ui bg-text-primary/40! backdrop-blur-none!" showCloseButton={false} className="theme-new yekan-bakh-ui sm:max-w-[800px]! bg-surface flex flex-col gap-4 p-5 lg:px-7! lg:py-7! max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-[24px] max-sm:rounded-b-none max-sm:px-5 max-sm:pt-3 max-h-[95dvh] overflow-y-auto">
        <div className="mx-auto h-1 w-10 rounded-full bg-border-default sm:hidden" />
        <DialogHeader className="relative text-right items-start border-b border-border-subtle pb-4">
          <DialogTitle className="text-[18px]! leading-[26px]! [font-weight:450]! tracking-normal!">جزئیات شاخص‌های محصول</DialogTitle>
          <DialogClose className="absolute left-0 top-0 rounded-lg bg-surface-subtle p-2 text-text-muted max-sm:hidden" aria-label="بستن"><CloseIcon size={16} /></DialogClose>
          <DialogDescription className="sr-only">آمار بازدید و خرید محصول</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-4 rounded-xl border border-border-default bg-surface-subtle p-4">
          <SellerProductThumbnail src={product.image} alt={product.title} className="w-16 h-18 rounded-lg" sizes="64px" />
          <div className="text-small text-text-primary">{product.title}<p className="text-caption text-text-muted">شناسه محصول: {product.code}</p></div>
        </div>
        <ProductMetrics inDialog metrics={values?.id === product.id ? values.metrics : product.metrics} />
      </DialogContent>
    </Dialog>
  );
}
