"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import SellerHeader from "./SellerHeader";
import SellerPageSkeleton from "./SellerPageSkeleton";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { FigmaDropdown } from "@/components/ui/figma-inputs";
import { Input } from "@/components/ui/input";
import { CloseIcon, HintIcon, SellerUserIcon, ToteBagIcon } from "@/icons";
import { getSellerOrders, SELLER_ORDERS, ORDER_STATUS_STYLES } from "@/lib/client/sellerOrders";
import useSellerRecentOrders from "@/hooks/useSellerRecentOrders";

const CANCEL_REASONS = ["عدم موجودی کالا", "درخواست خریدار", "سایر"].map((reason) => ({
  label: reason,
  value: reason,
}));

const ACTION_TITLES = {
  tracking: "ثبت کد رهگیری پستی",
  delivery: "ثبت کد تحویل",
  cancel: "لغو سفارش",
};

function OrderActionDialog({ action, orderId, onClose, returnFocusRef }) {
  const descriptionId = useId();
  const [code, setCode] = useState("");
  const [reason, setReason] = useState(CANCEL_REASONS[0].value);
  const [description, setDescription] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const isCancel = action === "cancel";
  const title = ACTION_TITLES[action];

  function handleSubmit(event) {
    event.preventDefault();
    if (isCancel ? !confirmed || (reason === "سایر" && !description.trim()) : !code.trim()) return;
    toast.error("ثبت این عملیات در حال حاضر در دسترس نیست.");
  }

  return (
    <Dialog open={Boolean(action)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        dir="rtl"
        aria-describedby={descriptionId}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusRef.current?.focus();
        }}
        showCloseButton={false}
        overlayClassName="theme-new yekan-bakh-ui bg-text-primary/50 backdrop-blur-none [backdrop-filter:none]"
        className="theme-new yekan-bakh-ui top-auto bottom-0 max-w-none translate-y-0 rounded-t-2xl border-0 bg-surface p-4 text-text-primary sm:top-1/2 sm:bottom-auto sm:max-w-lg sm:-translate-y-1/2 sm:rounded-2xl sm:p-6 lg:max-w-lg! lg:px-6! lg:py-6!"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3 border-b border-border-default pb-5">
            <div className="flex flex-col gap-2">
              <DialogTitle className="text-right text-h4">{title}</DialogTitle>
              <DialogDescription id={descriptionId} className="text-small text-text-secondary">
                {isCancel
                  ? "لطفا دلیل لغو سفارش را ثبت کنید"
                  : action === "delivery"
                    ? "لطفا پس از ثبت کد تحویل، سفارش را به مشتری تحویل دهید."
                    : "لطفا کد ارائه شده توسط مامور پستی را ثبت کنید"}
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <button
                type="button"
                aria-label="بستن"
                className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-subtle"
              >
                <CloseIcon size={20} />
              </button>
            </DialogClose>
          </div>
          {isCancel ? (
            <>
              <div className="flex flex-col gap-2">
                <span className="text-small">دلیل لغو سفارش <span className="text-error">*</span></span>
                <FigmaDropdown
                  aria-label="دلیل لغو سفارش"
                  value={reason}
                  onChange={setReason}
                  options={CANCEL_REASONS}
                />
                <p className="text-caption text-text-muted">
                  دلایل عدم موجودی کالا، درخواست خریدار، سایر. انتخاب دلیل الزامی است.
                </p>
              </div>
              <label className="flex flex-col gap-2 text-small">
                توضیحات (اختیاری)
                <Input
                  variant="sellerProfileStrong"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="توضیحات درباره لغو سفارش"
                />
              </label>
              <label className="flex items-center gap-2 text-small">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(event) => setConfirmed(event.target.checked)}
                  className="size-5 accent-primary"
                />
                لغو سفارش {orderId} را تأیید می‌کنم.
              </label>
            </>
          ) : (
            <>
              <label className="flex flex-col gap-2 text-small">
                <span>{action === "delivery" ? "کد تحویل" : "کد رهگیری پستی"} <span className="text-error">*</span></span>
                <Input
                  variant="sellerProfileStrong"
                  required
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder={
                    action === "delivery"
                      ? "کد اعلام شده توسط خریدار"
                      : "کد ارائه شده توسط مامور پستی"
                  }
                />
              </label>
              {action === "tracking" && (
                <p className="rounded-xl bg-primary-50 p-3 text-small text-primary">
                  فروشنده محترم پس از پایان بازه زمانی مرجوعی سفارش، مبلغ سفارش به کیف پول اعتباری
                  شما واریز می‌شود.
                </p>
              )}
            </>
          )}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="submit"
              disabled={
                isCancel ? !confirmed || (reason === "سایر" && !description.trim()) : !code.trim()
              }
              className={`h-12 flex-1 rounded-xl text-small font-semibold text-white disabled:opacity-50 ${isCancel ? "bg-error" : "bg-success"}`}
            >
              {title}
            </button>
            <DialogClose asChild>
              <button
                type="button"
                className="h-12 flex-1 rounded-xl border border-border-default text-small"
              >
                انصراف
              </button>
            </DialogClose>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const ORDER_ITEMS = [
  {
    image: "/assets/images/seller/poco-1.png",
    variant: "مشکی | ۲۵۶ گیگ",
    quantity: "۱ عدد",
  },
  {
    image: "/assets/images/seller/poco-2.png",
    variant: "مشکی | ۲۵۶ گیگ",
    quantity: "۱ عدد",
  },
  {
    image: "/assets/images/seller/poco-3.png",
    variant: "مشکی | ۲۵۶ گیگ",
    quantity: "۱ عدد",
  },
  {
    image: "/assets/images/seller/poco-4.png",
    variant: "مشکی | ۲۵۶ گیگ",
    quantity: "۱ عدد",
  },
];

function SellerOrderDetail({ orderId = "DM-۴۸۱۹" }) {
  const [action, setAction] = useState(null);
  const returnFocusRef = useRef(null);
  const openAction = (next, event) => {
    returnFocusRef.current = event.currentTarget;
    setAction(next);
  };
  const recent = useSellerRecentOrders();
  const order = getSellerOrders({ recent_orders: recent.orders }).find((item) => item.id === orderId);
  const hasDetail = !order?.live && orderId === SELLER_ORDERS[0].id;

  if (!order && recent.loading) return <SellerPageSkeleton variant="order-detail" />;
  if (!order && recent.error) {
    return (
      <div className="flex flex-col gap-4 p-6 text-text-primary">
        <p role="alert">{recent.error}</p>
        <button type="button" onClick={recent.retry} className="w-fit text-primary underline">تلاش مجدد</button>
        <Link href="/seller/orders" className="text-primary">بازگشت به سفارشات</Link>
      </div>
    );
  }
  if (!order) {
    return (
      <div className="flex flex-col gap-4 p-6 text-text-primary">
        <p role="status">سفارش مورد نظر پیدا نشد.</p>
        <Link href="/seller/orders" className="text-primary">
          بازگشت به سفارشات
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1140px] flex-1 flex-col gap-6 px-4 pb-28 pt-5 sm:p-6 lg:p-10 lg:pb-10">
      {recent.error && (
        <p role="alert" className="text-small text-error">
          {recent.error} {" "}
          <button type="button" className="underline" onClick={recent.retry}>تلاش مجدد</button>
        </p>
      )}
      <div className="hidden lg:block">
        <SellerHeader />
      </div>

      <div className="mx-auto flex w-full flex-col gap-6 lg:max-w-[1058px]">
        <section className="flex flex-col gap-4 rounded-2xl bg-surface p-5 text-text-primary lg:hidden">
          <h1 className="text-[22px] leading-[30px] [font-weight:450]">
            جزئیات سفارش <span dir="ltr">{order?.number || orderId}</span>
          </h1>
          <span className={`w-fit rounded-lg px-3 py-1 text-small ${(ORDER_STATUS_STYLES[order.statusGroup || order.status] || "bg-surface-muted text-text-secondary")}`}>
            {order.status}
          </span>
          <dl className="flex flex-col gap-2 text-small">
            <div><dt className="inline">تاریخ ثبت: </dt><dd className="inline">{order.date}</dd></div>
            <div><dt className="inline">روش تحویل: </dt><dd className="inline">{order.method}</dd></div>
            <div><dt className="inline">مبلغ کل: </dt><dd className="inline">{order.total}</dd></div>
          </dl>
          <p className="border-t border-border-default pt-4 text-mobile-body">
            {hasDetail ? "اقلام سفارش (۴ قلم / ۴ عدد)" : `تعداد اقلام: ${order.items}`}
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={(event) => openAction("delivery", event)}
              className="h-12 rounded-xl bg-success text-small text-white"
            >
              ثبت کد تحویل
            </button>
            <button
              type="button"
              onClick={(event) => openAction("tracking", event)}
              className="h-12 rounded-xl bg-primary text-small text-white"
            >
              ثبت کد رهگیری
            </button>
            <button
              type="button"
              onClick={(event) => openAction("cancel", event)}
              className="h-12 rounded-xl border border-border-default text-small"
            >
              لغو سفارش
            </button>
          </div>
        </section>
        <nav
          aria-label="مسیر صفحه"
          className="hidden items-center gap-2 text-[14px] leading-[22px] [font-weight:325] text-text-muted lg:flex"
        >
          <Link href="/seller" className="hover:underline">
            داشبورد فروشنده
          </Link>
          <span>/</span>
          <Link href="/seller/orders" className="hover:underline">
            سفارشات
          </Link>
          <span>/</span>
          <span>جزئیات سفارش</span>
        </nav>
        <section dir="ltr" className="hidden gap-4 lg:grid lg:grid-cols-2 lg:gap-6">
          <article dir="rtl" className="rounded-card bg-surface p-5 lg:h-[252px] lg:p-6">
            <div className="flex h-10 items-center gap-3 border-b border-border-subtle pb-4 text-text-primary">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <SellerUserIcon size={20} />
              </span>
              <h2 className="text-body leading-[26px] [font-weight:325]">اطلاعات خریدار</h2>
            </div>
            <dl className="mt-4 flex flex-col gap-2 text-[14px] leading-[22px] [font-weight:325] text-text-primary">
              <div>
                <dt className="inline">نام خریدار: </dt>
                <dd className="inline">{order.buyer}</dd>
              </div>
              {hasDetail && (
                <>
                  <div>
                    <dt className="inline">شماره تماس: </dt>
                    <dd className="inline" dir="ltr">
                      ۰۹۰۲۹۳۲۰۹۱۸
                    </dd>
                  </div>
                  <div>
                    <dt className="inline">آدرس تحویل: </dt>
                    <dd className="inline">
                      تهران، خیابان ولیعصر، نرسیده به میدان ونک، کوچه حمید، پلاک ۱۲
                    </dd>
                  </div>
                  <div>
                    <dt className="inline">کد پستی: </dt>
                    <dd className="inline">۷۴۷۴۱۴۴۸۵۷</dd>
                  </div>
                </>
              )}
            </dl>
          </article>

          <article dir="rtl" className="rounded-card bg-surface p-5 lg:h-[252px] lg:p-6">
            <div className="flex h-10 items-center gap-3 border-b border-border-subtle pb-4 text-text-primary">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <ToteBagIcon size={20} />
              </span>
              <h2 className="text-body leading-[26px] [font-weight:325]">اطلاعات کلی سفارش</h2>
            </div>
            <div className="mt-4 flex flex-col gap-2 text-[14px] leading-[22px] [font-weight:325] text-text-primary">
              <p className="flex items-center gap-3">
                <span>شماره سفارش: {order?.number || orderId}</span>
                <span className={`flex h-[30px] w-[107px] items-center justify-center rounded-md text-small ${(ORDER_STATUS_STYLES[order.statusGroup || order.status] || "bg-surface-muted text-text-secondary")}`}>
                  {order.status}
                </span>
              </p>
              <p>تاریخ ثبت: {hasDetail ? "۳۰ مرداد ۱۴۰۵ ساعت ۱۲:۲۴" : order.date}</p>
              {!hasDetail && (
                <>
                  <p>روش تحویل: {order.method}</p>
                  <p>مبلغ کل: {order.total}</p>
                </>
              )}
              {hasDetail && (
                <>
                  <p>روش تحویل: تحویل در فروشگاه</p>
                  <p>تعهد ارسال: آماده‌سازی و ارسال در ۱ روز کاری</p>
                </>
              )}
            </div>
          </article>
        </section>

        <section className="hidden rounded-card bg-surface p-5 lg:block lg:p-6">
          <div className="mb-4 flex items-center justify-between text-text-primary">
            <h2 className="text-h5 [font-weight:450]">{hasDetail ? "اقلام سفارش (۴ قلم / ۴ عدد)" : "اقلام سفارش"}</h2>
          </div>
          {!hasDetail && <p className="text-small text-text-muted">جزئیات اقلام در دسترس نیست.</p>}
          {hasDetail && (
            <div className="overflow-x-auto">
              <div className="min-w-[850px]">
                <div className="grid h-[46px] grid-cols-[64px_minmax(190px,1fr)_130px_80px_140px_140px_104px] items-center justify-items-center rounded-xl bg-surface-muted px-4 text-center text-[14px] leading-[22px] [font-weight:325] text-text-muted">
                  <span>تصویر</span>
                  <span>نام محصول و کد کالا</span>
                  <span>تنوع/ویژگی</span>
                  <span>تعداد</span>
                  <span>قیمت واحد (تومان)</span>
                  <span>قیمت کل (تومان)</span>
                  <span>لیبل محصول</span>
                </div>
                {ORDER_ITEMS.map((item, index) => (
                  <div
                    key={item.image}
                    className="grid h-20 grid-cols-[64px_minmax(190px,1fr)_130px_80px_140px_140px_104px] items-center justify-items-center border-b border-border-subtle px-4 text-center text-[14px] leading-[22px] [font-weight:325] text-text-primary"
                  >
                    <Image
                      src={item.image}
                      alt="گوشی شیائومی پوکو X6 پرو ۵G"
                      width={44}
                      height={44}
                      className="h-11 w-11 justify-self-center rounded-lg object-cover"
                    />
                    <div className="flex flex-col items-center gap-0.5 text-center">
                      <span>گوشی شیائومی پوکو X6 پرو ۵G</span>
                      <span className="text-[11px] [font-weight:325] text-text-muted">DKP-۴۲۱</span>
                    </div>
                    <span className="text-[12px] leading-[16px] [font-weight:450] text-text-muted">{item.variant}</span>
                    <span>{item.quantity}</span>
                    <span>۱۷,۴۹۰,۰۰۰</span>
                    <span>۱۷,۴۹۰,۰۰۰</span>
                    <button
                      type="button"
                      onClick={() => toast.error("لیبل محصول در دسترس نیست.")}
                      aria-label={`مشاهده لیبل محصول ${index + 1}`}
                      className="flex h-8 w-8 items-center justify-center justify-self-center rounded-lg bg-surface-subtle text-primary"
                    >
                      <Image
                        src="/assets/icons/seller/order-label.svg"
                        alt=""
                        width={20}
                        height={20}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {hasDetail && (
            <p className="mt-3 flex items-start gap-2 rounded-lg bg-secondary-50 p-3 text-small text-secondary">
              <HintIcon size={20} className="shrink-0" />
              <span>
              لطفا پیش از ارسال سفارش، لیبل محصولات را تهیه و روی هر محصول بچسبانید و تا پایان بازه
              مرجوعی سفارش تصاویر مستند سفارش را نزد خود نگه دارید.
              </span>
            </p>
          )}
        </section>

        <footer
          dir="ltr"
          className="hidden flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center lg:flex"
        >
          <button
            type="button"
            onClick={(event) => openAction("cancel", event)}
            className="inline-flex h-[46px] items-center justify-center rounded-xl border border-border-default bg-surface px-5 text-small text-text-primary"
          >
            لغو سفارش
          </button>
          <div dir="ltr" className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => toast.error("چاپ لیبل در دسترس نیست.")}
              className="h-[46px] rounded-xl bg-primary px-6 text-small font-semibold text-white"
            >
              چاپ لیبل بسته‌بندی
            </button>
            <button
              type="button"
              onClick={(event) => openAction("tracking", event)}
              className="h-[46px] rounded-xl bg-success-strong px-6 text-small font-semibold text-white"
            >
              ثبت کد رهگیری
            </button>
          </div>
        </footer>
      </div>
      {action && (
        <OrderActionDialog
          key={action}
          action={action}
          orderId={orderId}
          returnFocusRef={returnFocusRef}
          onClose={() => setAction(null)}
        />
      )}
    </div>
  );
}

export default SellerOrderDetail;
