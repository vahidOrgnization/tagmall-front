"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import SellerHeader from "./SellerHeader";
import SellerPageSkeleton from "./SellerPageSkeleton";
import SellerSelectControl from "./SellerSelectControl";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FigmaCheckbox } from "@/components/ui/figma-inputs";
import { CloseIcon, ReceiptTextIcon, SellerUserIcon, ToteBagIcon } from "@/icons";
import { ORDER_STATUS_STYLES, orderDateTime, orderPrice } from "@/lib/client/sellerOrders";
import { toEnglishNumber, toPersianNumber } from "@/lib/client/utils";
import { useSellerOrder } from "@/hooks/useSellerOrders";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import {
  cancelSellerOrder,
  confirmSellerOrder,
  generateSellerOrderLabels,
  submitSellerOrderDeliveryCode,
  submitSellerOrderTrackingCode,
} from "@/lib/server/actions/seller-panel";

const CANCEL_REASONS = [
  { label: "عدم موجودی کالا", value: "out_of_stock" },
  { label: "درخواست خریدار", value: "customer_request" },
  { label: "سایر", value: "other" },
];

const ACTION_TITLES = {
  tracking: "ثبت کد رهگیری پستی",
  delivery: "ثبت کد تحویل",
  cancel: "لغو سفارش",
};

function OrderActionDialog({ action, orderId, orderNumber, onClose, onSuccess, returnFocusRef }) {
  const titleRef = useRef(null);
  const [code, setCode] = useState("");
  const [reason, setReason] = useState(CANCEL_REASONS[0].value);
  const [description, setDescription] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const isCancel = action === "cancel";
  const guidance = isCancel
    ? "لطفا دلیل لغو سفارش را ثبت کنید"
    : action === "delivery"
      ? "لطفا پس از ثبت کد تحویل، سفارش را به مشتری تحویل دهید."
      : "لطفا کد ارائه شده توسط مامور پستی را ثبت کنید";
  const invalid = isCancel ? !confirmed || (reason === "other" && !description.trim()) : !code.trim();

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    if (invalid) {
      setError(isCancel && !confirmed ? "لغو سفارش را تأیید کنید." : "اطلاعات الزامی را وارد کنید.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const result = isCancel
        ? await cancelSellerOrder(orderId, { reason, description: description.trim() || null })
        : action === "delivery"
          ? await submitSellerOrderDeliveryCode(orderId, { code: toEnglishNumber(code.trim()) })
          : await submitSellerOrderTrackingCode(orderId, { code: code.trim() });
      if (!result.ok) {
        setError(result.message || "ثبت عملیات انجام نشد.");
        return;
      }
      toast.success("عملیات با موفقیت ثبت شد.");
      onSuccess();
      onClose();
    } catch {
      setError("ثبت عملیات انجام نشد. دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent
        dir="rtl"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          titleRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusRef.current?.focus();
        }}
        showCloseButton={false}
        overlayClassName="theme-new yekan-bakh-ui bg-text-primary/50 backdrop-blur-none [backdrop-filter:none]"
        className="theme-new yekan-bakh-ui max-h-[90dvh] overflow-y-auto rounded-t-2xl border-0 bg-surface p-0! text-text-primary max-sm:top-auto! max-sm:bottom-0! max-sm:left-0! max-sm:w-dvw! max-sm:max-w-none! max-sm:translate-x-0! max-sm:translate-y-0! sm:top-1/2 sm:bottom-auto sm:max-w-lg sm:-translate-y-1/2 sm:rounded-card lg:max-w-lg!"
      >
        <form onSubmit={handleSubmit} className="flex flex-col sm:gap-5">
          <div aria-hidden="true" className="flex h-4 justify-center pt-2.5 sm:hidden">
            <span className="h-1 w-9 rounded-full bg-border-default" />
          </div>
          <div className="flex items-center justify-between gap-3 px-4 max-sm:h-11 sm:relative sm:p-6 sm:after:absolute sm:after:inset-x-0 sm:after:bottom-0 sm:after:border-b sm:after:border-border-subtle">
            <div className="flex flex-col gap-3">
              <DialogTitle ref={titleRef} tabIndex={-1} className="text-right text-mobile-h4! leading-[26px]! [font-weight:450]! tracking-normal outline-none sm:text-[25px]! sm:leading-[30px]!">{ACTION_TITLES[action]}</DialogTitle>
              <DialogDescription className="sr-only sm:not-sr-only sm:text-body sm:leading-[22px] sm:[font-weight:325] sm:text-text-primary">
                {guidance}
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <button type="button" disabled={pending} aria-label="بستن"
                className="hidden size-11 shrink-0 items-center justify-center rounded-lg bg-surface-subtle sm:flex">
                <CloseIcon size={20} />
              </button>
            </DialogClose>
          </div>
          <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 sm:py-0">
            <p aria-hidden="true" className="text-small [font-weight:325] text-text-primary sm:hidden">{guidance}</p>
            {isCancel ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className="text-body [font-weight:325]">دلیل لغو سفارش *</span>
                  <SellerSelectControl label="دلیل لغو سفارش" value={reason} onChange={setReason}
                    options={CANCEL_REASONS} dialog disabled={pending} />
                  <p className="text-caption [font-weight:325] text-text-secondary">
                    دلایل: عدم موجودی کالا، درخواست خریدار، سایر. انتخاب دلیل الزامی<br className="sm:hidden" /> است.
                  </p>
                </div>
                <label className="flex flex-col gap-1.5 text-body sm:text-[18px] sm:leading-[26px] [font-weight:325]">
                  {reason === "other" ? "توضیحات (الزامی)" : "توضیحات (اختیاری)"}
                  <Input variant="sellerProfileStrong" className="h-14 rounded-field! bg-surface! text-body [font-weight:325] placeholder:text-text-disabled"
                    value={description} onChange={(event) => setDescription(event.target.value)}
                    required={reason === "other"} maxLength={1000} disabled={pending}
                    placeholder="توضیحات درباره لغو سفارش" />
                </label>
                <label className="flex min-h-12 items-center gap-2 text-body [font-weight:325]">
                  <FigmaCheckbox checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)}
                    disabled={pending} />
                  لغو سفارش <bdi>{orderNumber}</bdi> را تأیید می‌کنم.
                </label>
              </>
            ) : (
              <>
                <label className="flex flex-col gap-1.5 text-body sm:text-[18px] sm:leading-[26px] [font-weight:325]">
                  <span>{action === "delivery" ? "کد تحویل" : "کد رهگیری پستی"} *</span>
                  <Input variant="sellerProfileStrong" className="h-14 rounded-field! bg-surface! text-body [font-weight:325] placeholder:text-text-disabled sm:text-[18px]!"
                    required maxLength={100} disabled={pending} value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder={action === "delivery" ? "کد اعلام شده توسط خریدار" : "کد ارائه شده توسط مامور پستی"} />
                </label>
                <p className="flex items-center gap-2.5 rounded-xl bg-primary-50 p-2 text-body sm:text-[19px] sm:leading-[26px] [font-weight:325] text-primary">
                  <Image src="/assets/icons/seller/order-info-primary.svg" alt="" width={18} height={18} className="shrink-0" />
                  <span>
                    فروشنده محترم پس از پایان بازه زمانی مرجوعی<br className="sm:hidden" />{" "}
                    سفارش، مبلغ سفارش به کیف پول اعتباری شما<br className="sm:hidden" />{" "}
                    واریز می‌شود.
                  </span>
                </p>
              </>
            )}
            {error && <p role="alert" className="text-small text-error">{error}</p>}
          </div>
          <div className="flex flex-col gap-2 px-4 pt-4 pb-11 sm:flex-row sm:gap-3 sm:px-6 sm:pb-6">
            <button type="submit" disabled={pending}
              className={`h-[50px] shrink-0 rounded-lg text-body sm:text-[18px] [font-weight:325] disabled:opacity-50 sm:flex-1 ${isCancel ? "bg-figma-error-surface text-figma-error" : "bg-success-strong text-white"}`}>
              {pending ? "در حال ثبت…" : ACTION_TITLES[action]}
            </button>
            <DialogClose asChild>
              <button type="button" disabled={pending}
                className="h-[50px] shrink-0 rounded-lg border border-border-default text-body sm:text-[18px] [font-weight:325] sm:flex-1">انصراف</button>
            </DialogClose>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function InfoPanel({ title, icon: Icon, children }) {
  return (
    <article className="rounded-card bg-surface p-4 @min-[900px]:min-h-[248px] @min-[900px]:p-6">
      <div className="flex items-center gap-3 border-b border-border-subtle pb-3 text-text-primary @min-[900px]:border-primary-50 @min-[900px]:pb-[15px]">
        <span className="flex size-6 items-center justify-center text-text-primary @min-[900px]:size-9 @min-[900px]:rounded-lg @min-[900px]:bg-primary-50 @min-[900px]:text-primary"><Icon size={22} className="@min-[900px]:size-5" /></span>
        <h2 className="text-body [font-weight:325] @max-[899px]:text-h5 @max-[899px]:[font-weight:450]">{title}</h2>
      </div>
      <div className="mt-4 flex flex-col gap-3 text-small [font-weight:325] text-text-primary @max-[899px]:text-body">{children}</div>
    </article>
  );
}

function Reminder({ className = "" }) {
  return (
    <p className={`flex items-start gap-2 rounded-lg bg-secondary-50 @min-[900px]:items-center @min-[900px]:rounded-md p-3 text-small [font-weight:325] text-secondary @max-[899px]:text-body ${className}`}>
      <Image src="/assets/icons/seller/order-info.svg" alt="" width={20} height={20} className="shrink-0" />
      <span>
        لطفا پیش از ارسال سفارش، لیبل محصولات را<br className="sm:hidden" />{" "}
        تهیه و روی هر محصول بچسبانید و تا پایان<br className="sm:hidden" />{" "}
        بازه مرجوعی سفارش تصاویر مستند سفارش را<br className="sm:hidden" />{" "}
        نزد خود نگه دارید.
      </span>
    </p>
  );
}

function ProductImage({ item, compact = false }) {
  const src = typeof item.image_url === "string" && /^(https?:\/\/|\/[^/])/.test(item.image_url) ? item.image_url : null;
  const [failedSrc, setFailedSrc] = useState(null);
  return src && failedSrc !== src ? (
    <Image src={src} alt={item.name || ""} width={64} height={64} unoptimized
      onError={() => setFailedSrc(src)}
      className={`${compact ? "size-11 rounded-md border border-primary-50" : "size-16 rounded-lg"} shrink-0 bg-surface-muted object-cover`} />
  ) : (
    <span aria-label="تصویر محصول در دسترس نیست"
      className={`flex ${compact ? "size-11 rounded-md border border-primary-50" : "size-16 rounded-lg"} shrink-0 items-center justify-center bg-surface-muted text-text-muted`}>
      <ReceiptTextIcon size={24} />
    </span>
  );
}

function LabelButton({ onClick, disabled, mobile = false, name }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={`چاپ لیبل محصول ${name}`}
      className={`flex items-center justify-center gap-2 text-primary disabled:opacity-50 ${mobile ? "h-12 w-full rounded-lg bg-primary-50" : "size-8 -translate-x-1 rounded-md bg-surface-subtle"}`}>
      <Image src="/assets/icons/seller/order-label.svg" alt="" width={20} height={20} />
      {mobile && "چاپ لیبل محصول"}
    </button>
  );
}

function OrderItems({ items, currency, onLabel, pending }) {
  const total = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  return (
    <section className="flex min-w-0 flex-col gap-4 @min-[900px]:gap-3 @min-[900px]:rounded-card @min-[900px]:bg-surface @min-[900px]:p-6">
      <div className="flex items-center justify-between text-text-primary">
        <h2 className="text-h5 [font-weight:450]">اقلام سفارش ({toPersianNumber(items.length)} قلم / {toPersianNumber(total)} عدد)</h2>
        <span className="hidden text-small [font-weight:325] text-text-secondary @min-[900px]:block">اعداد اقلام {toPersianNumber(total)} عدد</span>
      </div>
      {!items.length && <p className="rounded-card bg-surface p-4 text-small text-text-muted">اقلامی یافت نشد.</p>}
      <div className="flex flex-col gap-4 @min-[900px]:hidden">
        {items.map((item) => (
          <article key={item.id} className="flex flex-col gap-3 rounded-card bg-surface p-4 text-body [font-weight:325] text-text-primary">
            <div className="flex items-center gap-3">
              <ProductImage item={item} />
              <div className="flex min-w-0 flex-col gap-1">
                <p>{item.name || "—"}</p>
                <p className="text-caption text-text-muted">{item.sku ? toPersianNumber(item.sku) : "—"}</p>
                <p className="text-caption text-text-muted">{item.variant_name || "—"}</p>
              </div>
            </div>
            <dl className="flex flex-col gap-3 border-t border-border-subtle pt-3">
              <div className="flex justify-between"><dt>تعداد</dt><dd>{toPersianNumber(item.quantity)} عدد</dd></div>
              <div className="flex justify-between"><dt>قیمت واحد</dt><dd>{orderPrice(item.unit_price, currency)}</dd></div>
              <div className="flex justify-between"><dt>قیمت کل</dt><dd className="text-h5 [font-weight:450] text-primary">{orderPrice(item.total_price, currency)}</dd></div>
            </dl>
            <LabelButton mobile name={item.name} disabled={pending} onClick={() => onLabel(item.id)} />
          </article>
        ))}
      </div>
      <div className="hidden @min-[900px]:block">
        <div className="grid h-[46px] grid-cols-[64px_minmax(0,1fr)_112px_99px_146px_168px_81px] items-center justify-items-center rounded-lg bg-surface-muted [&>span:nth-child(2)]:justify-self-start [&>span:nth-child(2)]:mr-4 px-4 text-center text-small [font-weight:325] text-text-muted">
          {["تصویر", "نام محصول و کد کالا", "تنوع/ویژگی", "تعداد", "قیمت واحد (تومان)", "قیمت کل (تومان)", "لیبل محصول"].map((label) => <span key={label}>{label}</span>)}
        </div>
        {items.map((item) => (
          <div key={item.id} className="mt-3 grid min-h-[68px] grid-cols-[64px_minmax(0,1fr)_112px_99px_146px_168px_81px] items-center justify-items-center border-b border-primary-50 px-4 text-center text-small [font-weight:325] text-text-primary">
            <ProductImage item={item} compact />
            <div className="flex min-w-0 flex-col gap-1 justify-self-start mr-4 text-right wrap-anywhere"><span>{item.name || "—"}</span><span className="text-[11px] leading-[17px] text-text-muted">{item.sku ? toPersianNumber(item.sku) : "—"}</span></div>
            <span className="text-caption leading-4 [font-weight:450] text-text-muted">{item.variant_name || "—"}</span>
            <span>{toPersianNumber(item.quantity)} عدد</span>
            <span>{orderPrice(item.unit_price, currency).replace(/ تومان$/, "")}</span>
            <span>{orderPrice(item.total_price, currency).replace(/ تومان$/, "")}</span>
            <LabelButton name={item.name} disabled={pending} onClick={() => onLabel(item.id)} />
          </div>
        ))}
        <Reminder className="mt-3" />
      </div>
    </section>
  );
}

function SellerOrderDetail({ orderId }) {
  const { order, loading, error, retry } = useSellerOrder(orderId);
  const session = useSellerSession();
  const [action, setAction] = useState(null);
  const [labels, setLabels] = useState([]);
  const [labelPending, setLabelPending] = useState(false);
  const [confirmPending, setConfirmPending] = useState(false);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    if (labels.length) window.print();
  }, [labels]);

  function openAction(next, event) {
    returnFocusRef.current = event.currentTarget;
    setAction(next);
  }

  async function startPreparation() {
    if (confirmPending) return;
    setConfirmPending(true);
    try {
      const result = await confirmSellerOrder(orderId);
      if (!result.ok) {
        toast.error(result.message || "شروع آماده‌سازی انجام نشد.");
        return;
      }
      toast.success("سفارش وارد مرحله آماده‌سازی شد.");
      retry();
    } catch {
      toast.error("شروع آماده‌سازی انجام نشد.");
    } finally {
      setConfirmPending(false);
    }
  }

  async function printLabels(itemId) {
    if (labelPending) return;
    setLabelPending(true);
    try {
      const result = await generateSellerOrderLabels(orderId, itemId);
      const all = result.data?.labels;
      const selected = Array.isArray(all) ? all.filter((label) => !itemId || label.order_item_id === itemId) : [];
      if (!result.ok || !selected.length) {
        toast.error(result.message || "چاپ لیبل انجام نشد.");
        return;
      }
      setLabels(selected);
    } catch {
      toast.error("چاپ لیبل انجام نشد.");
    } finally {
      setLabelPending(false);
    }
  }

  if (loading) return <SellerPageSkeleton variant="order-detail" />;
  if (error || !order) {
    return (
      <div className="flex flex-col gap-4 p-6 text-text-primary">
        <p role="alert">{error || "سفارش مورد نظر پیدا نشد."}</p>
        <button type="button" onClick={retry} className="w-fit text-primary underline">تلاش مجدد</button>
        <Link href="/seller/orders" className="text-primary">بازگشت به سفارشات</Link>
      </div>
    );
  }

  const raw = order.raw;
  const items = Array.isArray(raw.items) ? raw.items : [];
  const address = raw.shipping_address || {};
  const pickup = order.deliveryType === "pickup";
  const canCancel = ["pending", "reserved", "awaiting_payment", "paid", "processing"].includes(order.state);
  const canDeliver = pickup
    ? order.statusGroup === "در انتظار تأیید" || (raw.delivery_code_available && ["paid", "processing"].includes(order.state))
    : order.deliveryType === "shipping" && order.state === "processing";
  const statusStyle = ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES[order.statusGroup] || "bg-surface-muted text-text-secondary";
  const addressText = typeof address === "string" ? address : [
    address.province, address.city, address.address || address.address_line_1, address.address_line_2,
  ].filter(Boolean).join("، ");

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1140px] flex-1 flex-col gap-6 px-4 pb-6 pt-5 sm:p-6 lg:p-10 print:hidden">
        <div className="hidden lg:block"><SellerHeader /></div>
        <header className="flex flex-col gap-1 lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-h4 text-text-primary">سفارش <span dir="ltr">{order.number}</span></h1>
            <span className={`rounded-lg px-3 py-1 text-small ${statusStyle}`}>{order.status}</span>
          </div>
          <p className="text-mobile-caption text-text-muted">{session?.summary?.server_time?.jalali_formatted}</p>
        </header>
        <nav aria-label="مسیر صفحه" className="flex flex-wrap gap-2 text-small text-text-muted lg:gap-1 lg:[font-weight:325]">
          <Link href="/seller" className="hover:underline">داشبورد فروشنده</Link><span>/</span>
          <Link href="/seller/orders" className="hover:underline">سفارشات</Link><span>/</span><span>جزئیات سفارش</span>
        </nav>
        <div className="@container flex min-w-0 flex-col gap-6 lg:mr-0.5">
          <section className="grid gap-4 lg:grid-cols-2 lg:gap-6">
            <InfoPanel title="اطلاعات کلی سفارش" icon={ToteBagIcon}>
              <p className="flex flex-wrap items-center gap-3"><span>شماره سفارش: <bdi>{order.number}</bdi></span> <span className={`hidden h-[30px] items-center justify-center rounded-md px-3 text-small [font-weight:325] lg:inline-flex lg:min-w-[107px] ${statusStyle}`}>{order.status}</span></p>
              <p>تاریخ ثبت: {orderDateTime(raw.created_at)}</p>
              <p>روش تحویل: {order.method}</p>
              <p>تعهد ارسال: {order.preparationDays !== null
                ? `آماده‌سازی و ${pickup ? "تحویل" : "ارسال"} در ${order.promise}`
                : order.promise}</p>
            </InfoPanel>
            <InfoPanel title="اطلاعات خریدار" icon={SellerUserIcon}>
              <p>نام خریدار: {order.buyer}</p>
              <p className="flex items-center gap-2">
                <Image src="/assets/icons/seller/order-phone.svg" alt="" width={20} height={20} className="lg:hidden" />
                <span>شماره تماس: <bdi>{toPersianNumber(address.mobile || address.recipient_phone || raw.customer?.mobile || "—")}</bdi></span>
              </p>
              <p>آدرس تحویل: {addressText || "—"}</p>
              <p>کد پستی: <bdi>{toPersianNumber(address.postal_code || "—")}</bdi></p>
            </InfoPanel>
          </section>
          <Reminder className="@min-[900px]:hidden" />
          <OrderItems items={items} currency={raw.currency} onLabel={printLabels} pending={labelPending} />
          <footer className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 lg:hidden">
              <h2 className="text-body">عملیات سفارش</h2>
              {pickup && <p className="text-caption text-text-muted">{canDeliver
                ? "برای این سفارش، کد تحویل حضوری ثبت می‌شود."
                : "کد تحویل برای این سفارش ثبت نشده است."}</p>}
            </div>
            <div className="flex flex-col gap-3 lg:flex-row lg:gap-2">
              {!pickup && order.state === "paid" && (
                <button type="button" disabled={confirmPending} onClick={startPreparation}
                  className="h-[50px] rounded-xl bg-success-strong px-6 text-body text-white disabled:opacity-50 lg:h-[46px] lg:min-w-[140px] lg:px-6 lg:rounded-lg lg:text-small lg:[font-weight:325]">
                  {confirmPending ? "در حال ثبت…" : "شروع آماده‌سازی"}
                </button>
              )}
              <button type="button" disabled={!canDeliver}
                onClick={(event) => openAction(pickup ? "delivery" : "tracking", event)}
                className="h-[50px] rounded-xl bg-success-strong px-6 text-body text-white disabled:opacity-50 lg:h-[46px] lg:min-w-[140px] lg:px-6 lg:rounded-lg lg:text-small lg:[font-weight:325]">
                <span className="flex items-center justify-center gap-2">
                  <Image src="/assets/icons/seller/order-key.svg" alt="" width={20} height={20} className="lg:hidden" />
                  {pickup ? "ثبت کد تحویل" : "ثبت کد رهگیری"}
                </span>
              </button>
              <button type="button" disabled={labelPending || !items.length} onClick={() => printLabels()}
                className="h-[50px] rounded-xl bg-primary px-6 text-body text-white disabled:opacity-50 lg:h-[46px] lg:min-w-[168px] lg:px-6 lg:rounded-lg lg:text-small lg:[font-weight:325]">
                <span className="flex items-center justify-center gap-2">
                  <Image src="/assets/icons/seller/order-printer.svg" alt="" width={20} height={20} className="lg:hidden" />
                  چاپ لیبل بسته بندی
                </span>
              </button>
            </div>
            <button type="button" disabled={!canCancel} onClick={(event) => openAction("cancel", event)}
              className="order-last h-[50px] rounded-xl border border-border-default bg-surface px-5 text-body text-text-primary disabled:opacity-50 lg:h-[46px] lg:min-w-[110px] lg:px-6 lg:rounded-lg lg:border-border-default lg:bg-white lg:text-small lg:[font-weight:325]">
              لغو سفارش
            </button>
          </footer>
        </div>
        {action && <OrderActionDialog key={action} action={action} orderId={orderId} orderNumber={order.number} onClose={() => setAction(null)}
          onSuccess={retry} returnFocusRef={returnFocusRef} />}
      </div>
      {labels.length > 0 && (
        <div className="hidden print:block">
          {labels.map((label) => (
            <article key={label.order_item_id} className="break-after-page border border-border-default p-6 text-body">
              <p>{label.order_number}</p><p>{label.product_name}</p><p>{label.variant_name}</p>
              <p>{label.sku}</p><p>{toPersianNumber(label.quantity)} عدد</p><p dir="ltr">{label.shipping_label_code}</p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

export default SellerOrderDetail;
