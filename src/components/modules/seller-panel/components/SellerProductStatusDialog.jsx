"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Dialog, DialogContent, DialogClose, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { FigmaRadio } from "@/components/ui/figma-inputs";
import { CloseIcon } from "@/icons";
import { updateSellerInventories } from "@/lib/server/actions/seller-panel";
import SellerProductThumbnail from "./SellerProductThumbnail";

export default function SellerProductStatusDialog({ product, onOpenChange, onSaved }) {
  const status = product.status.label;
  const [nextStatus, setNextStatus] = useState(status === "دارای محدودیت" ? "" : status);
  const [busy, setBusy] = useState(false);
  const inventories = product.variants.flatMap(item => item.inventories);
  const locked = inventories.some(item => item.campaign_locked);

  async function saveStatus() {
    setBusy(true);
    try {
      const result = await updateSellerInventories(inventories.map(item => ({
        id: item.id, ...(nextStatus === "حذف محصول" ? { remove: true } : { is_active: nextStatus === "فعال" }),
      })));
      if (!result.ok) return toast.error(result.message || "تغییر وضعیت انجام نشد.");
      onOpenChange(false);
      toast.success(nextStatus === "حذف محصول" ? "عرضه محصول حذف شد." : "وضعیت محصول ذخیره شد.");
      onSaved(nextStatus);
    } finally { setBusy(false); }
  }

  return (
      <Dialog open={true} onOpenChange={onOpenChange}>
        <DialogContent dir="rtl" overlayClassName="theme-new yekan-bakh-ui bg-text-primary/40! backdrop-blur-none!" showCloseButton={false} className="theme-new yekan-bakh-ui sm:max-w-[680px]! bg-surface rounded-card flex flex-col gap-5 p-5 lg:px-7! lg:py-7! max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-[24px] max-sm:rounded-b-none max-sm:px-5 max-sm:pt-3 max-h-[95dvh] overflow-y-auto">
          <div className="mx-auto h-1 w-10 rounded-full bg-border-default sm:hidden" />
          <DialogHeader className="relative text-right pb-2 items-start">
            <DialogTitle>تغییر وضعیت محصول</DialogTitle>
            <DialogClose className="absolute left-0 top-0 rounded-lg bg-surface-subtle p-2 text-text-muted max-sm:hidden" aria-label="بستن"><CloseIcon size={16} /></DialogClose>
          <DialogDescription className="sr-only">وضعیت نمایش محصول را انتخاب کنید.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-4 rounded-xl border border-border-default bg-surface-subtle p-4">
            <SellerProductThumbnail src={product.image} alt={product.title} className="w-16 h-18 rounded-lg" sizes="64px" />
            <div className="flex-1 text-small">{product.title}<p className="text-caption text-text-muted">شناسه محصول: {product.code}</p></div>
            <span className={`rounded-lg px-3 py-2 text-small max-sm:hidden ${product.status.bg} ${product.status.color}`}>وضعیت محصول: {status}</span>
          </div>
          <span className={`sm:hidden rounded-lg px-3 py-2 text-center text-small ${product.status.bg} ${product.status.color}`}>وضعیت محصول: {status}</span>
          <div className="flex flex-col gap-3">
            <h2 className="text-[16px] [font-weight:450] text-text-primary">وضعیت فروش موردنظر را انتخاب کنید</h2>
            {[
              ["فعال", "تمایل دارم محصول برای فروش در دسترس باشد."],
              ["در حال تعلیق", "تمایل دارم محصول برای فروش در دسترس نباشد."],
              ["حذف محصول", "تمایل دارم عرضه محصول را متوقف کنم."],
            ].map(([item, description]) => (
              <label key={item} className={`flex items-center gap-3 rounded-xl border p-4 text-small ${nextStatus === item ? "border-primary bg-primary-50" : "border-border-default"}`}>
                <FigmaRadio name="product-status" checked={nextStatus === item} onChange={() => setNextStatus(item)} />
                <span>{item}<span className="mt-1 block text-caption text-text-muted">{description}</span></span>
              </label>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border-subtle pt-4"><button type="button" className="h-12 rounded-lg bg-primary text-text-on-primary" disabled={busy || locked || !inventories.length || !nextStatus} onClick={saveStatus}>تغییر وضعیت محصول</button><button type="button" onClick={() => onOpenChange(false)} className="h-12 rounded-lg border border-border-default">انصراف</button></div>
        </DialogContent>
      </Dialog>
  );
}
