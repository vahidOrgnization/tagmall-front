"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SellerHeader from "./SellerHeader";
import SellerPageSkeleton from "./SellerPageSkeleton";
import SellerSelectControl from "./SellerSelectControl";
import SellerOrderConversation from "./SellerOrderConversation";
import { ORDER_STATUS_STYLES } from "@/lib/client/sellerOrders";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import useSellerOrders from "@/hooks/useSellerOrders";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  EditIcon,
  MessagesTextIcon,
  SearchIcon,
} from "@/icons";

const ORDER_STATUSES = [
  { label: "همه سفارشات", width: "lg:min-w-[156px]" },
  { label: "در انتظار تأیید", value: "pending", width: "lg:min-w-[144px]" },
  { label: "در حال پردازش", value: "processing", width: "lg:min-w-[155px]" },
  { label: "ارسال شده", value: "shipped", width: "lg:min-w-[134px]" },
  { label: "تحویل داده شده", value: "delivered", width: "lg:min-w-[163px]" },
  { label: "لغو شده", value: "cancelled", width: "lg:min-w-[112px]" },
];

const ORDER_SORTS = [
  { value: "newest", label: "جدیدترین" },
  { value: "oldest", label: "قدیمی‌ترین" },
];

const TABLE_COLUMNS = [
  "شماره سفارش",
  "تاریخ ثبت",
  "نام خریدار",
  "تعداد اقلام",
  "روش تحویل",
  "تعهد ارسال/ تحویل",
  "وضعیت",
  "عملیات",
];

const formatNumber = (value) => new Intl.NumberFormat("fa-IR").format(value);
const MOBILE_PAGE_SIZE = 10;
const DESKTOP_PAGE_SIZE = 10;

function pageNumbers(current, total) {
  const pages = total <= 5
    ? Array.from({ length: total }, (_, index) => index + 1)
    : current <= 3
      ? [1, 2, 3, total]
      : current >= total - 2
        ? [1, total - 2, total - 1, total]
        : [1, current - 1, current, current + 1, total];
  return pages.flatMap((page, index) =>
    index && page - pages[index - 1] > 1 ? ["…", page] : [page],
  );
}

function OrderPagination({ current, total, onChange, mobile = false }) {
  if (total <= 1) return null;
  return (
    <nav dir="ltr" aria-label="صفحه‌بندی سفارش‌ها" className="flex items-center justify-center gap-1">
      {!mobile && <button type="button" disabled={current === 1} onClick={() => onChange(current - 1)}
        className="h-8 rounded-md border border-border-default text-[13px] leading-5 text-text-primary disabled:cursor-not-allowed first:mr-1 first:w-[51px] last:ml-1 last:w-[54px]">
        قبلی
      </button>}
      {pageNumbers(current, total).map((page) => page === "…" ? (
        <span key={page} className="px-1 text-text-muted lg:w-[11px] lg:px-0 lg:text-center" aria-hidden="true">…</span>
      ) : (
        <button key={page} type="button" aria-current={current === page ? "page" : undefined}
          onClick={() => onChange(page)}
          className={`${mobile ? "size-12 text-caption" : "size-7 text-[13px] leading-5 lg:rounded-[6px]"} rounded-md ${current === page ? "bg-primary text-white lg:[font-weight:600]" : `${mobile ? "bg-surface" : "bg-[#f5f6f8]"} text-text-primary lg:[font-weight:325]`}`}>
          {formatNumber(page)}
        </button>
      ))}
      {!mobile && <button type="button" disabled={current === total} onClick={() => onChange(current + 1)}
        className="h-8 rounded-md border border-border-default text-[13px] leading-5 text-text-primary disabled:cursor-not-allowed first:mr-1 first:w-[51px] last:ml-1 last:w-[54px]">
        بعدی
      </button>}
    </nav>
  );
}

function SellerOrders() {
  const session = useSellerSession();
  const [activeStatus, setActiveStatus] = useState("همه سفارشات");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [conversationOrder, setConversationOrder] = useState(null);
  const conversationTrigger = useRef(null);
  const recent = useSellerOrders({ query, statusGroup: ORDER_STATUSES.find((status) => status.label === activeStatus)?.value,
    sort, page, perPage: DESKTOP_PAGE_SIZE });

  function openConversation(order, event) {
    conversationTrigger.current = event.currentTarget;
    setConversationOrder(order);
  }

  const mobilePageCount = Math.max(1, Math.ceil(recent.total / MOBILE_PAGE_SIZE));
  const mobilePage = Math.min(page, mobilePageCount);
  const mobileOrders = recent.fetching ? [] : recent.orders;
  const desktopPageCount = Math.max(1, Math.ceil(recent.total / DESKTOP_PAGE_SIZE));
  const desktopPage = Math.min(page, desktopPageCount);
  const desktopOrders = recent.fetching ? [] : recent.orders;

  const selectStatus = (status) => {
    setActiveStatus(status);
    setPage(1);
  };

  if (recent.loading) return <SellerPageSkeleton variant="orders" />;

  return (
    <div aria-busy={recent.loading} className="mx-auto flex w-full min-w-0 max-w-[1140px] flex-1 flex-col gap-4 px-4 pb-6 pt-5 sm:p-6 lg:gap-6 lg:p-10">
      {recent.error && !recent.fetching && (
        <p role="alert" className="text-small text-error">
          {recent.error} {" "}
          <button type="button" className="underline" onClick={recent.retry}>تلاش مجدد</button>
        </p>
      )}
      <div className="hidden lg:block">
        <SellerHeader />
      </div>
      <header className="flex flex-col gap-1 lg:hidden">
        <h1 className="text-[22px] leading-[30px] [font-weight:450] text-text-primary">سفارشات</h1>
        <p className="text-mobile-caption text-text-muted">{session?.summary?.server_time?.jalali_formatted}</p>
      </header>

      <section
        aria-label="وضعیت سفارش‌ها"
        className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap lg:justify-start"
      >
        {ORDER_STATUSES.map((status) => {
          const isActive = activeStatus === status.label;

          return (
            <button
              key={status.label}
              type="button"
              dir="rtl"
              aria-pressed={isActive}
              onClick={() => selectStatus(status.label)}
              className={`inline-flex h-12 shrink-0 items-center justify-between gap-2 rounded-lg border px-3 text-mobile-body [font-weight:325] transition-colors lg:h-[43px] lg:justify-between lg:px-[15px] lg:text-small lg:[font-weight:600] ${status.width} ${isActive ? "border-primary bg-primary text-white" : "border-border-default bg-surface text-text-primary hover:bg-surface-subtle"}`}
            >
              {status.label}
              <span
                className={`rounded-md px-1.5 py-0.5 text-[13px] leading-[20px] [font-weight:325] lg:text-[12px] lg:leading-[19px] lg:[font-weight:600] ${isActive ? "bg-white/20 text-white" : "bg-surface-muted text-text-primary"}`}
              >
                {formatNumber(recent.counts[status.value || "all"] || 0)}
              </span>
            </button>
          );
        })}
      </section>

      <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
        <section
          aria-label="جستجو و فیلتر سفارش‌ها"
          className="flex flex-col gap-3 rounded-2xl bg-surface p-4 lg:hidden"
        >
          <div className="flex items-center gap-2 text-small text-text-primary">
            <Image src="/assets/icons/seller/order-search-title.svg" alt="" width={44} height={44} />
            جستجوی سفارشات
          </div>
          <label
            dir="rtl"
            className="flex h-14 items-center gap-3 rounded-xl border border-border-default bg-surface-subtle px-3 text-text-muted"
          >
            <SearchIcon size={20} className="shrink-0" />
            <Input
              variant="plain"
              aria-label="جستجو در شماره سفارش یا نام خریدار"
              maxLength={100}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="جستجو در تگ مال..."
              containerClassName="min-w-0 flex-1"
              className="h-10 w-full min-w-0 bg-transparent text-small text-text-primary placeholder:text-text-muted"
            />
          </label>
          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              <SellerSelectControl label="مرتب‌سازی" prefix="مرتب‌سازی: " value={sort} options={ORDER_SORTS} compact
                onChange={(value) => { setSort(value); setPage(1); }} />
            </div>
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex h-11 w-[100px] items-center justify-center gap-2 rounded-xl bg-primary-50 px-3 text-small text-primary"
                >
                  <Image src="/assets/icons/seller/order-filters.svg" alt="" width={18} height={18} /> فیلترها
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent dir="rtl" align="start" collisionPadding={8} className="theme-new yekan-bakh-ui z-210 min-w-40 rounded-xl border border-border-default bg-surface p-1 text-text-primary">
                <DropdownMenuRadioGroup value={activeStatus} onValueChange={selectStatus}>
                  {ORDER_STATUSES.map((status) => (
                    <DropdownMenuRadioItem key={status.label} value={status.label} className="min-h-9 whitespace-nowrap rounded-lg text-small [font-weight:325]">
                      {status.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </section>

        <section aria-label="فهرست سفارش‌ها" aria-busy={recent.fetching} className="flex flex-col gap-2 md:mx-auto md:w-full md:max-w-2xl lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-body [font-weight:450] text-text-primary">{activeStatus}</h2>
            {!recent.fetching && <span className="text-caption text-text-muted">
              نمایش{" "}
              {formatNumber(recent.total ? (mobilePage - 1) * MOBILE_PAGE_SIZE + 1 : 0)} تا{" "}
              {formatNumber(Math.min(mobilePage * MOBILE_PAGE_SIZE, recent.total))} از{" "}
              {formatNumber(recent.total)} مورد
            </span>}
          </div>
          {mobileOrders.map((order) => (
            <article
              key={order.number || order.id}
              className="flex flex-col gap-2 rounded-2xl bg-surface p-3 text-text-primary"
            >
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/seller/orders/${encodeURIComponent(order.id)}`}
                  dir="ltr"
                  className="text-base leading-[24px] [font-weight:450] text-primary hover:underline"
                >
                  {order.number || order.id}
                </Link>
                <span
                  className={`rounded-[8px] px-2 py-1 text-small leading-[24px] [font-weight:325] ${(ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES[order.statusGroup] || "bg-surface-muted text-text-secondary")}`}
                >
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-small leading-[24px] [font-weight:325]">
                <span>{order.buyer}</span>
                <span>{order.items}</span>
              </div>
              <p className="text-small leading-[24px] [font-weight:325] text-text-muted">
                تاریخ ثبت: <span className="text-text-secondary">{order.date}</span>
              </p>
              <dl className="grid min-h-16 grid-cols-2 gap-2 rounded-lg bg-surface-muted px-3 py-2 text-small leading-[24px] [font-weight:325]">
                <div className="flex flex-col">
                  <dt className="text-[13px] leading-[20px] [font-weight:325] text-text-muted">روش تحویل</dt>
                  <dd>{order.method}</dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-[13px] leading-[20px] [font-weight:325] text-text-muted">تعهد ارسال / تحویل</dt>
                  <dd>{order.promise}</dd>
                </div>
              </dl>
              <div className="grid grid-cols-2 gap-2 text-small">
                <Link
                  href={`/seller/orders/${encodeURIComponent(order.id)}`}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary-50 text-primary"
                >
                  <EditIcon size={20} /> ویرایش
                </Link>
                <button
                  type="button" onClick={(event) => openConversation(order, event)}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border-default text-text-secondary"
                >
                  <MessagesTextIcon size={20} /> پیام‌ها
                </button>
              </div>
            </article>
          ))}
          {!mobileOrders.length && (
            <p role="status" className="rounded-2xl bg-surface p-4 text-small text-text-muted">
              {recent.fetching ? "در حال دریافت سفارش‌های اخیر…" : recent.error ? "دریافت سفارش‌ها انجام نشد." : "سفارشی یافت نشد."}
            </p>
          )}
          <OrderPagination current={mobilePage} total={mobilePageCount} onChange={setPage} mobile />
        </section>

        <section
          aria-label="جستجو و فیلتر سفارش‌ها"
          dir="ltr"
          className="mx-auto hidden h-[72px] w-full max-w-[1060px] flex-row items-center gap-3 rounded-xl bg-surface p-4 lg:flex"
        >
          <div className="w-[178px] shrink-0 [&_button]:rounded-field" dir="rtl">
            <SellerSelectControl label="مرتب‌سازی" prefix="مرتب‌سازی: " value={sort} options={ORDER_SORTS} compact
              onChange={(value) => { setSort(value); setPage(1); }} />
          </div>
          <label
            dir="rtl"
            className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg bg-surface-muted px-3 text-text-muted lg:flex-[1_1_444px]"
          >
            <SearchIcon size={18} className="shrink-0" />
            <Input
              variant="plain"
              aria-label="جستجو در شماره سفارش یا نام خریدار"
              maxLength={100}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="جستجو در شماره سفارش، نام خریدار"
              containerClassName="min-w-0 flex-1"
              className="h-10 w-full min-w-0 bg-transparent text-small text-text-primary placeholder:text-text-muted"
            />
          </label>
        </section>

        <section
          aria-label="فهرست سفارش‌ها"
          aria-busy={recent.fetching}
          className="hidden min-w-0 lg:block lg:rounded-card lg:bg-surface lg:p-6"
        >
          <div className="mb-4 flex items-center justify-between text-[16px] leading-[26px] [font-weight:325] text-text-primary">
            <h2>سفارشات</h2>
            {!recent.fetching && <span className="text-[14px] leading-[22px] [font-weight:325] text-text-muted">
              {formatNumber(recent.total)} سفارش
            </span>}
          </div>
          <div role="region" aria-label="جدول سفارش‌ها" tabIndex={0}
            className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-primary">
            <div className="min-w-[940px]">
              <div className="grid h-11 grid-cols-[140fr_128fr_109fr_110fr_114fr_170fr_109fr_100fr] items-center rounded-lg bg-[#f5f6f8] px-4 text-[15px] leading-5 [font-weight:600] text-text-muted">
                {TABLE_COLUMNS.map((column) => (
                  <span key={column} className={column === "عملیات" ? "text-center" : "text-right"}>
                    {column}
                  </span>
                ))}
              </div>

              <div className="mt-1 lg:mt-0 lg:space-y-1">
                {desktopOrders.map((order) => (
                  <div
                    key={order.number || order.id}
                    className="grid h-[52px] grid-cols-[128fr_124fr_139fr_64fr_171fr_145fr_109fr_100fr] items-center border-b border-border-default px-4 text-[16px] leading-[22px] [font-weight:325] text-text-primary"
                  >
                    <Link
                      href={`/seller/orders/${encodeURIComponent(order.id)}`}
                      dir="ltr"
                      className="text-right font-semibold text-primary hover:underline"
                    >
                      {order.number || order.id}
                    </Link>
                    <span>{order.date}</span>
                    <span>{order.buyer}</span>
                    <span>{order.items}</span>
                    <span className="justify-self-center translate-x-5">{order.method}</span>
                    <span>{order.promise}</span>
                    <span
                      className={`inline-flex h-6 w-fit translate-x-8 -translate-y-px items-center justify-center whitespace-nowrap rounded-md px-3 text-small leading-4 [font-weight:450] lg:w-[108px] ${(ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES[order.statusGroup] || "bg-surface-muted text-text-secondary")}`}
                    >
                      {order.status}
                    </span>
                    <span dir="ltr" className="flex items-center justify-center gap-2 lg:translate-y-0.5 lg:gap-3">
                      <Link
                        href={`/seller/orders/${encodeURIComponent(order.id)}`}
                        aria-label={`ویرایش سفارش ${order.id}`}
                        className="flex size-8 items-center justify-center rounded-md hover:opacity-80 focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <Image src="/assets/icons/seller/order-edit.svg" alt="" width={32} height={32} />
                      </Link>
                      <button
                        type="button" onClick={(event) => openConversation(order, event)}
                        aria-label={`پیام درباره سفارش ${order.id}`}
                        className="flex size-8 items-center justify-center rounded-md hover:opacity-80 focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <Image src="/assets/icons/seller/order-messages.svg" alt="" width={32} height={32} />
                      </button>
                    </span>
                  </div>
                ))}
              </div>
              {!desktopOrders.length && (
                <p role="status" className="py-6 text-center text-small text-text-muted">
                  {recent.fetching ? "در حال دریافت سفارش‌های اخیر…" : recent.error ? "دریافت سفارش‌ها انجام نشد." : "سفارشی یافت نشد."}
                </p>
              )}
            </div>
          </div>

          <footer
            dir="ltr"
            className="mt-9 flex flex-col-reverse items-center justify-between gap-3 text-[13px] leading-5 [font-weight:325] text-text-muted sm:flex-row"
          >
            {!recent.fetching && <span dir="rtl">
              نمایش{" "}
              {formatNumber(recent.total ? (desktopPage - 1) * DESKTOP_PAGE_SIZE + 1 : 0)}{" "}
              تا {formatNumber(Math.min(desktopPage * DESKTOP_PAGE_SIZE, recent.total))} از{" "}
              {formatNumber(recent.total)} مورد
            </span>}
            <OrderPagination current={desktopPage} total={desktopPageCount} onChange={setPage} />
          </footer>
        </section>
      </div>
      {conversationOrder && <SellerOrderConversation order={conversationOrder}
        onClose={() => setConversationOrder(null)} returnFocusRef={conversationTrigger} />}
    </div>
  );
}

export default SellerOrders;
