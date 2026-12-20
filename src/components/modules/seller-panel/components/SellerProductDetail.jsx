"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import SellerHeader from "./SellerHeader";
import SellerProductCreate from "./SellerProductCreate";
import { ProductMetrics, ProductMetricsDialog } from "./SellerProductMetrics";
import { mapSellerProduct } from "./SellerProducts";
import { getSellerProducts, updateSellerInventories } from "@/lib/server/actions/seller-panel";
import { BarcodeReadIcon, MessagesTextIcon, CloseIcon } from "@/icons";

export default function SellerProductDetail({ id }) {
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [nextStatus, setNextStatus] = useState("");
  const [statusOpen, setStatusOpen] = useState(false);
  const [metricsOpen, setMetricsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [variantId, setVariantId] = useState(null);
  useEffect(() => {
    let active = true;
    getSellerProducts({ product_id: Number(id), per_page: 1 }).then((response) => {
      if (!active) return;
      if (!response.ok || !response.data.products.length) {
        setError(response.message || "محصول موردنظر یافت نشد.");
        return;
      }
      setProduct(mapSellerProduct(response.data.products[0]));
    });
    return () => { active = false; };
  }, [id, version]);

  if (!product) {
    return <section className="mx-auto flex w-full max-w-[1140px] flex-col gap-4 p-6">
      <SellerHeader />
      <p role="status" className="text-small text-text-muted">{error || "در حال دریافت محصول…"}</p>
      <Link href="/seller/products" className="text-small text-primary hover:underline">بازگشت به محصولات</Link>
    </section>;
  }
  const status = product.status.label;
  const variants = product.variants.filter(variant => variant.inventories.length);
  const variant = variants.find(item => item.id === variantId) || variants[0];
  const inventories = variants.flatMap(item => item.inventories);
  const locked = inventories.some(item => item.campaign_locked);

  async function saveStatus() {
    setBusy(true);
    try {
      const result = await updateSellerInventories(inventories.map(item => ({
        id: item.id, ...(nextStatus === "حذف محصول" ? { remove: true } : { is_active: nextStatus === "فعال" }),
      })));
      if (!result.ok) return toast.error(result.message || "تغییر وضعیت انجام نشد.");
      setStatusOpen(false);
      if (nextStatus === "حذف محصول") {
        toast.success("عرضه محصول حذف شد.");
        router.push("/seller/products");
        return;
      }
      setVersion(value => value + 1);
      toast.success("وضعیت محصول ذخیره شد.");
    } finally { setBusy(false); }
  }

  function openStatus() {
    setNextStatus(status);
    setStatusOpen(true);
  }

  return (
    <section dir="rtl" className="flex-1 bg-surface-muted bg-pattern-diagonal-fine">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-3 px-4 pb-24 pt-4 lg:gap-6 lg:p-10 min-[1400px]:pr-16!">
        <div className="hidden lg:block"><SellerHeader /></div>
        <nav aria-label="مسیر راهنما" className="flex flex-wrap items-center gap-2 text-[14px] leading-[22px] [font-weight:325] text-text-muted">
          <Link href="/seller" className="hover:text-primary">داشبورد فروشنده</Link>
          <span>/</span>
          <Link href="/seller/products" className="hover:text-primary">محصولات من</Link>
          <span>/</span>
          <span className="font-semibold text-primary">شناسنامه کالا</span>
        </nav>
        {locked && <div role="status" className="flex flex-col gap-3 rounded-xl bg-primary/10 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-[16px] [font-weight:450] text-primary">نیاز به ویرایش کمپین دارید؟</h2>
            <p className="text-caption text-text-muted">برای ویرایش محصول قفل‌شده در کمپین، درخواست خود را ارسال کنید.</p>
          </div>
          <Link href="/seller/messages/products" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-small text-text-on-primary">
            <MessagesTextIcon size={20} /> درخواست ویرایش اطلاعات
          </Link>
        </div>}
        <div className="relative">
          <ProductMetrics metrics={product.metrics} />
          <button type="button" aria-label="جزئیات شاخص‌های محصول" onClick={() => setMetricsOpen(true)} className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-primary" />
        </div>
        {variants.length > 1 && <label className="rounded-xl bg-surface p-4 text-small">تنوع محصول
          <select className="mr-3 rounded-lg border border-border-default p-2" value={variant?.id} onChange={event => setVariantId(Number(event.target.value))}>
            {variants.map(item => <option key={item.id} value={item.id}>{item.name || item.sku || item.id}</option>)}
          </select>
        </label>}
        {variant ? <fieldset disabled={locked} className="min-w-0"><SellerProductCreate key={variant.id + "-" + product.updated_at + "-" + JSON.stringify(variant.inventories)} detail product={product} variant={variant} locked={locked} onSaved={() => setVersion(value => value + 1)} productStatus={status} onChangeStatus={openStatus} /></fieldset> : <p className="rounded-xl bg-surface p-4">موجودی برای این محصول ثبت نشده است.</p>}
      </div>
      <ProductMetricsDialog product={product} open={metricsOpen} onOpenChange={setMetricsOpen} />
      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent dir="rtl" overlayClassName="theme-new yekan-bakh-ui bg-text-primary/40 backdrop-blur-none" showCloseButton={false} className="theme-new yekan-bakh-ui max-w-2xl bg-surface flex flex-col gap-3 p-5 max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-[24px] max-sm:rounded-b-none max-sm:px-5 max-sm:pt-3 max-h-[95dvh] overflow-y-auto">
          <div className="mx-auto h-1 w-10 rounded-full bg-border-default sm:hidden" />
          <DialogHeader className="relative text-right pb-2 items-start">
            <DialogTitle>تغییر وضعیت محصول</DialogTitle>
            <DialogClose className="absolute left-0 top-0 rounded-lg bg-surface-subtle p-2 text-text-muted max-sm:hidden" aria-label="بستن"><CloseIcon size={16} /></DialogClose>
          <DialogDescription className="sr-only">وضعیت نمایش محصول را انتخاب کنید.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-4 rounded-xl border border-border-default bg-surface-subtle p-4">
            {product.image ? <Image unoptimized src={product.image} alt="" width={56} height={56} className="size-14 object-contain" /> : <BarcodeReadIcon size={28} />}
            <div className="flex-1 text-small">{product.title}<p className="text-caption text-text-muted">شناسه محصول: {product.code}</p></div>
            <span className="rounded-lg bg-success-strong/10 px-3 py-2 text-small text-success-strong max-sm:hidden">وضعیت محصول: {status}</span>
          </div>
          <span className="sm:hidden rounded-lg bg-success-strong/10 px-3 py-2 text-center text-small text-success-strong">وضعیت محصول: {status}</span>
          <div className="flex flex-col gap-3">
            <h2 className="text-body font-semibold">وضعیت فروش موردنظر را انتخاب کنید</h2>
            {[
              ["فعال", "تمایل دارم محصول برای فروش در دسترس باشد."],
              ["در حال تعلیق", "تمایل دارم محصول برای فروش در دسترس نباشد."],
              ["حذف محصول", "تمایل دارم عرضه محصول را متوقف کنم."],
            ].map(([item, description]) => (
              <label key={item} className={`flex items-center gap-3 rounded-xl border p-4 text-small ${nextStatus === item ? "border-primary bg-primary-50" : "border-border-default"}`}>
                <input type="radio" name="product-status" checked={nextStatus === item} onChange={() => setNextStatus(item)} className="accent-primary" />
                <span>{item}<span className="mt-1 block text-caption text-text-muted">{description}</span></span>
              </label>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border-subtle pt-4"><button type="button" className="h-12 rounded-lg bg-primary text-text-on-primary" disabled={busy || locked} onClick={saveStatus}>تغییر وضعیت محصول</button><button type="button" onClick={() => setStatusOpen(false)} className="h-12 rounded-lg border border-border-default">انصراف</button></div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
