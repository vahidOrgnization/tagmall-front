"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import SellerHeader from "./SellerHeader";
import SellerProductCreate from "./SellerProductCreate";
import { DEFAULT_PRODUCT, ProductMetrics, ProductMetricsDialog } from "./SellerProductMetrics";
import { PRODUCTS_LIST } from "./SellerProducts";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import { getSellerSummaryProducts } from "@/lib/client/sellerSummaryProducts";
import { BarcodeReadIcon } from "@/icons";

export default function SellerProductDetail({ id }) {
  const session = useSellerSession();
  const summaryProduct = getSellerSummaryProducts(session?.summary).find((item) => item.id === id);
  const product = PRODUCTS_LIST.find((item) => item.id === id) || DEFAULT_PRODUCT;
  const [status, setStatus] = useState(product.status?.label || "فعال");
  const [nextStatus, setNextStatus] = useState(status);
  const [statusOpen, setStatusOpen] = useState(false);
  const [metricsOpen, setMetricsOpen] = useState(false);

  if (summaryProduct) {
    return (
      <section className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-4 pb-24 pt-5 sm:p-6 lg:p-10">
        <SellerHeader />
        <Link href="/seller/products" className="w-fit text-small text-primary hover:underline">بازگشت به محصولات</Link>
        <article className="flex flex-col gap-4 rounded-xl bg-surface p-6">
          <div className="flex items-center gap-3">
            {summaryProduct.image ? <Image src={summaryProduct.image} alt="" width={64} height={64} className="size-16 rounded-lg object-cover" /> : <BarcodeReadIcon size={32} />}
            <div><h1 className="text-h5">{summaryProduct.title}</h1><p className="text-caption text-text-muted">{summaryProduct.code}</p></div>
          </div>
          <dl className="grid grid-cols-1 gap-3 text-small sm:grid-cols-2">
            <div><dt className="inline">قیمت در خلاصه: </dt><dd className="inline">{summaryProduct.priceFrom}</dd></div>
            <div><dt className="inline">تعداد فروش: </dt><dd className="inline">{summaryProduct.salesCount?.toLocaleString("fa-IR") ?? "—"}</dd></div>
            <div><dt className="inline">تعداد سفارش: </dt><dd className="inline">{summaryProduct.ordersCount?.toLocaleString("fa-IR") ?? "—"}</dd></div>
          </dl>
          <p role="status" className="text-caption text-text-muted">جزئیات موجودی و ویرایش محصول از خلاصهٔ داشبورد در دسترس نیست.</p>
        </article>
      </section>
    );
  }

  if (id && !PRODUCTS_LIST.some((item) => item.id === id)) {
    return <section className="mx-auto flex w-full max-w-[1140px] flex-col gap-4 p-6">
      <SellerHeader />
      <p role="status" className="text-small text-text-muted">محصول موردنظر در داده‌های فعلی یافت نشد.</p>
      <Link href="/seller/products" className="text-small text-primary hover:underline">بازگشت به محصولات</Link>
    </section>;
  }

  function openStatus() {
    setNextStatus(status);
    setStatusOpen(true);
  }

  return (
    <main dir="rtl" className="flex-1 bg-surface-muted bg-pattern-diagonal-fine">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-3 px-4 pb-24 pt-4 lg:gap-6 lg:p-10">
        <p role="status" className="text-caption text-text-muted">پیش‌نمایش موقت محصول با دادهٔ نمونه</p>
        <div className="hidden lg:block"><SellerHeader /></div>
        <nav aria-label="مسیر راهنما" className="flex flex-wrap items-center gap-2 text-[14px] leading-[22px] [font-weight:325] text-text-muted">
          <Link href="/seller" className="hover:text-primary">داشبورد فروشنده</Link>
          <span>/</span>
          <Link href="/seller/products" className="hover:text-primary">محصولات من</Link>
          <span>/</span>
          <span className="font-semibold text-primary">شناسنامه کالا</span>
        </nav>
        <div className="relative">
          <ProductMetrics />
          <button type="button" aria-label="جزئیات شاخص‌های محصول" onClick={() => setMetricsOpen(true)} className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-primary" />
        </div>
        <SellerProductCreate detail product={product} productStatus={status} onChangeStatus={openStatus} />
      </div>
      <ProductMetricsDialog product={product} open={metricsOpen} onOpenChange={setMetricsOpen} />
      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent dir="rtl" overlayClassName="theme-new yekan-bakh-ui" className="theme-new yekan-bakh-ui max-w-2xl bg-surface [&>button]:left-4 [&>button]:right-auto">
          <DialogHeader>
            <DialogTitle>تغییر وضعیت محصول</DialogTitle>
            <DialogDescription className="sr-only">وضعیت نمایش محصول را انتخاب کنید.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-4 rounded-xl border border-border-default bg-surface-subtle p-4">
            <Image src={product.image} alt="" width={56} height={56} className="size-14 object-contain" />
            <div className="flex-1 text-small">{product.title}<p className="text-caption text-text-muted">شناسه محصول: {product.code}</p></div>
            <span className="rounded-lg bg-success-strong/10 px-3 py-2 text-small text-success-strong">وضعیت محصول: {status}</span>
          </div>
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
          <div className="grid grid-cols-2 gap-3 border-t border-border-subtle pt-4"><button type="button" className="h-12 rounded-lg bg-primary text-text-on-primary" onClick={() => {
            setStatus(nextStatus);
            setStatusOpen(false);
            toast("وضعیت در فرم تغییر کرد.");
          }}>تأیید تغییر وضعیت</button><button type="button" onClick={() => setStatusOpen(false)} className="h-12 rounded-lg border border-border-default">انصراف</button></div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
