"use client";

import toast from "react-hot-toast";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SellerProductStatusDialog from "./SellerProductStatusDialog";
import SellerHeader from "./SellerHeader";
import SellerPageSkeleton from "./SellerPageSkeleton";
import SellerProductCreate from "./SellerProductCreate";
import { ProductMetrics, ProductMetricsDialog } from "./SellerProductMetrics";
import { mapSellerProduct } from "./SellerProducts";
import { getSellerProducts, requestSellerProductEdit } from "@/lib/server/actions/seller-panel";
import { MessagesTextIcon } from "@/icons";

export default function SellerProductDetail({ id }) {
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [editRequestBusy, setEditRequestBusy] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [metricsOpen, setMetricsOpen] = useState(false);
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
    }).catch(() => {
      if (active) setError("دریافت محصول انجام نشد.");
    });
    return () => { active = false; };
  }, [id, version]);

  if (!product && !error) return <SellerPageSkeleton variant="product-detail" />;
  if (!product) {
    return <section className="mx-auto flex w-full max-w-[1140px] flex-col gap-4 p-6">
      <SellerHeader />
      <p role="status" className="text-small text-text-muted">{error || "در حال دریافت محصول…"}</p>
      <Link href="/seller/products" className="text-small text-primary hover:underline">بازگشت به محصولات</Link>
    </section>;
  }
  const status = product.status.label;
  const variants = product.variants.filter(variant => variant.inventories.length);
  const distinctAttributes = new Set(variants.map(item => JSON.stringify(item.attributes?.map(attribute => [attribute.name, attribute.value])))).size;
  const variant = variants.find(item => item.id === variantId) || variants[0];
  const inventories = variants.flatMap(item => item.inventories);
  const locked = inventories.some(item => item.campaign_locked);

  async function submitEditRequest() {
    setEditRequestBusy(true);
    try {
      const result = await requestSellerProductEdit(product.id);
      if (!result.ok) return toast.error(result.message || "ثبت درخواست انجام نشد.");
      setProduct(current => ({ ...current, edit_request_status: result.data.status }));
      toast.success("درخواست ویرایش محصول ثبت شد.");
    } finally { setEditRequestBusy(false); }
  }

  function openStatus() {
    setStatusOpen(true);
  }

  return (
    <section dir="rtl" className="flex-1 bg-surface-muted bg-pattern-diagonal-fine">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-4 px-4 pb-24 pt-4 lg:gap-6 lg:p-10">
        <div className="hidden lg:block"><SellerHeader /></div>
        <nav aria-label="مسیر راهنما" className="flex flex-wrap items-center gap-2 text-[13px] leading-5 [font-weight:325] text-text-muted">
          <Link href="/seller" className="hover:text-primary">داشبورد فروشنده</Link>
          <span>/</span>
          <Link href="/seller/products" className="hover:text-primary">محصولات من</Link>
          <span>/</span>
          <span className="[font-weight:600] text-primary">شناسنامه کالا</span>
        </nav>
        {locked && <div role="status" className="flex flex-col gap-3 rounded-xl bg-primary/10 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-[16px] [font-weight:450] text-primary">نیاز به ویرایش کمپین دارید؟</h2>
            <p className="text-caption text-text-muted">برای ویرایش محصول قفل‌شده در کمپین، درخواست خود را ارسال کنید.</p>
          </div>
          <button type="button" disabled={editRequestBusy || product.edit_request_status === "pending"} onClick={submitEditRequest} className="flex h-12 lg:h-[50px] items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[16px] [font-weight:325] text-text-on-primary disabled:opacity-70">
            <MessagesTextIcon size={20} /> {product.edit_request_status === "pending" ? "درخواست در انتظار بررسی" : "درخواست ویرایش اطلاعات"}
          </button>
        </div>}
        <div className="relative">
          <ProductMetrics metrics={product.metrics} />
          <button type="button" aria-label="جزئیات شاخص‌های محصول" onClick={() => setMetricsOpen(true)} className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-primary" />
        </div>
        {variants.length > 1 && distinctAttributes < variants.length && <label className="rounded-xl bg-surface p-4 text-small">تنوع محصول
          <select className="mr-3 rounded-lg border border-border-default p-2" value={variant?.id} onChange={event => setVariantId(Number(event.target.value))}>
            {variants.map(item => <option key={item.id} value={item.id}>{item.name || item.sku || item.id}</option>)}
          </select>
        </label>}
        {variant ? <fieldset disabled={locked} className="min-w-0"><SellerProductCreate key={variant.id + "-" + product.updated_at + "-" + JSON.stringify(variant.inventories)} detail product={product} variant={variant} onVariantChange={setVariantId} locked={locked} onSaved={() => setVersion(value => value + 1)} productStatus={status} onChangeStatus={openStatus} /></fieldset> : <p className="rounded-xl bg-surface p-4">موجودی برای این محصول ثبت نشده است.</p>}
      </div>
      <ProductMetricsDialog product={product} open={metricsOpen} onOpenChange={setMetricsOpen} />
      {statusOpen && <SellerProductStatusDialog product={product} onOpenChange={setStatusOpen} onSaved={nextStatus => {
        if (nextStatus === "حذف محصول") router.push("/seller/products");
        else setVersion(value => value + 1);
      }} />}
    </section>
  );
}
