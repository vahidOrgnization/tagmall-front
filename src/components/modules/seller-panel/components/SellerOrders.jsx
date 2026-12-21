"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import SellerHeader from "./SellerHeader";
import SellerPageSkeleton from "./SellerPageSkeleton";
import { getSellerOrders, ORDER_STATUS_STYLES } from "@/lib/client/sellerOrders";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import useSellerRecentOrders from "@/hooks/useSellerRecentOrders";
import { toEnglishNumber } from "@/lib/client/utils";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChevronDownIcon,
  EditIcon,
  MessagesTextIcon,
  ReceiptTextIcon,
  SearchIcon,
  VerticalListIcon,
} from "@/icons";

const ORDER_STATUSES = [
  { label: "همه سفارشات" },
  { label: "در انتظار تأیید" },
  { label: "در حال پردازش" },
  { label: "ارسال شده" },
  { label: "تحویل داده شده" },
  { label: "لغو شده" },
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
  "تعهد ارسال / تحویل",
  "وضعیت",
  "عملیات",
];

const formatNumber = (value) => new Intl.NumberFormat("fa-IR").format(value);
const MOBILE_PAGE_SIZE = 5;
const DESKTOP_PAGE_SIZE = 10;

function SellerOrders() {
  const session = useSellerSession();
  const recent = useSellerRecentOrders();
  const hasRecentOrders = Array.isArray(recent.orders);
  const orders = useMemo(() => getSellerOrders({ recent_orders: recent.orders }), [recent.orders]);
  const [activeStatus, setActiveStatus] = useState("همه سفارشات");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");

  const visibleOrders = useMemo(() => {
    const normalizedQuery = toEnglishNumber(query.trim()).toLowerCase();

    const filtered = orders.filter((order) => {
      const matchesStatus = activeStatus === "همه سفارشات" || (order.statusGroup || order.status) === activeStatus;
      const matchesQuery =
        !normalizedQuery ||
        toEnglishNumber(order.id).toLowerCase().includes(normalizedQuery) ||
        toEnglishNumber(order.number || "").toLowerCase().includes(normalizedQuery) ||
        order.buyer.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesQuery;
    });
    return sort === "oldest" ? filtered.reverse() : filtered;
  }, [activeStatus, query, sort, orders]);

  const mobilePageCount = Math.max(1, Math.ceil(visibleOrders.length / MOBILE_PAGE_SIZE));
  const mobilePage = Math.min(page, mobilePageCount);
  const mobileOrders = visibleOrders.slice(
    (mobilePage - 1) * MOBILE_PAGE_SIZE,
    mobilePage * MOBILE_PAGE_SIZE,
  );
  const desktopPageCount = Math.max(1, Math.ceil(visibleOrders.length / DESKTOP_PAGE_SIZE));
  const desktopPage = Math.min(page, desktopPageCount);
  const desktopOrders = visibleOrders.slice(
    (desktopPage - 1) * DESKTOP_PAGE_SIZE,
    desktopPage * DESKTOP_PAGE_SIZE,
  );

  const selectStatus = (status) => {
    setActiveStatus(status);
    setPage(1);
  };

  if (recent.loading && !recent.orders) return <SellerPageSkeleton variant="orders" />;

  return (
    <div aria-busy={recent.loading} className="mx-auto flex w-full min-w-0 max-w-[1140px] flex-1 flex-col gap-6 px-4 pb-28 pt-5 sm:p-6 lg:p-10 lg:pb-10">
      {recent.error && (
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
              className={`inline-flex h-12 shrink-0 items-center justify-between gap-2 rounded-lg border px-3 text-mobile-body [font-weight:325] transition-colors lg:h-[43px] lg:justify-start lg:px-4 lg:text-small lg:[font-weight:600] ${isActive ? "border-primary bg-primary text-white" : "border-border-default bg-surface text-text-primary hover:bg-surface-subtle"}`}
            >
              {status.label}
              <span
                className={`rounded-md px-1.5 py-0.5 text-[13px] leading-[20px] [font-weight:325] lg:text-[12px] lg:leading-[18px] lg:[font-weight:600] ${isActive ? "bg-white/20 text-white" : "bg-surface-muted text-text-primary"}`}
              >
                {formatNumber(status.label === "همه سفارشات" ? orders.length : orders.filter((order) => (order.statusGroup || order.status) === status.label).length)}
              </span>
            </button>
          );
        })}
      </section>

      <div className="flex min-w-0 flex-col gap-6">
        <section
          aria-label="جستجو و فیلتر سفارش‌ها"
          className="flex flex-col gap-3 rounded-2xl bg-surface p-4 lg:hidden"
        >
          <div className="flex items-center gap-2 text-small text-text-primary">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <ReceiptTextIcon size={24} />
            </span>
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
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-border-default bg-surface px-3 text-small text-text-primary"
                >
                  مرتب‌سازی: {ORDER_SORTS.find((item) => item.value === sort)?.label}
                  <ChevronDownIcon size={18} className="shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="theme-new yekan-bakh-ui border border-border-default bg-surface text-text-primary">
                <DropdownMenuRadioGroup
                  value={sort}
                  onValueChange={(value) => {
                    setSort(value);
                    setPage(1);
                  }}
                >
                  {ORDER_SORTS.map((item) => (
                    <DropdownMenuRadioItem key={item.value} value={item.value}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex h-11 items-center gap-2 rounded-xl bg-primary-50 px-3 text-small text-primary"
                >
                  <VerticalListIcon size={20} /> فیلترها
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="theme-new yekan-bakh-ui border border-border-default bg-surface text-text-primary">
                <DropdownMenuRadioGroup value={activeStatus} onValueChange={selectStatus}>
                  {ORDER_STATUSES.map((status) => (
                    <DropdownMenuRadioItem key={status.label} value={status.label}>
                      {status.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </section>

        <section aria-label="فهرست سفارش‌ها" className="flex flex-col gap-3 md:mx-auto md:w-full md:max-w-2xl lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[22px] leading-[30px] [font-weight:450] text-text-primary">{activeStatus}</h2>
            <span className="text-mobile-caption text-text-muted">
              نمایش{" "}
              {formatNumber(visibleOrders.length ? (mobilePage - 1) * MOBILE_PAGE_SIZE + 1 : 0)} تا{" "}
              {formatNumber(Math.min(mobilePage * MOBILE_PAGE_SIZE, visibleOrders.length))} از{" "}
              {formatNumber(visibleOrders.length)} مورد
            </span>
          </div>
          {mobileOrders.map((order) => (
            <article
              key={order.number || order.id}
              className="flex flex-col gap-3 rounded-2xl bg-surface p-3 text-text-primary"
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
                  className={`rounded-lg px-2 py-1 text-small leading-[24px] [font-weight:325] ${(ORDER_STATUS_STYLES[order.statusGroup || order.status] || "bg-surface-muted text-text-secondary")}`}
                >
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-small leading-[24px] [font-weight:325]">
                <span>{order.buyer}</span>
                <span>{order.items}</span>
              </div>
              <p className="text-mobile-caption text-text-muted">
                تاریخ ثبت: <span className="text-text-secondary">{order.date}</span>
              </p>
              <dl className="grid grid-cols-2 gap-2 rounded-lg bg-surface-muted p-3 text-small leading-[24px] [font-weight:325]">
                <div className="flex flex-col gap-1">
                  <dt className="text-[13px] leading-[20px] [font-weight:325] text-text-muted">روش تحویل</dt>
                  <dd>{order.method}</dd>
                </div>
                <div className="flex flex-col gap-1">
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
                <Link
                  href="/seller/messages/customers"
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border-default text-text-secondary"
                >
                  <MessagesTextIcon size={20} /> پیام‌ها
                </Link>
              </div>
            </article>
          ))}
          {!mobileOrders.length && (
            <p className="rounded-2xl bg-surface p-4 text-small text-text-muted">
              {recent.loading ? "در حال دریافت سفارش‌های اخیر…" : "سفارشی یافت نشد."}
            </p>
          )}
          {mobilePageCount > 1 && (
            <nav aria-label="صفحه‌بندی سفارش‌ها" className="flex justify-center gap-2">
              {Array.from({ length: mobilePageCount }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-current={mobilePage === number ? "page" : undefined}
                  onClick={() => setPage(number)}
                  className={`size-12 rounded-xl text-small ${mobilePage === number ? "bg-primary text-white" : "bg-surface text-text-primary"}`}
                >
                  {formatNumber(number)}
                </button>
              ))}
            </nav>
          )}
        </section>

        <section
          aria-label="جستجو و فیلتر سفارش‌ها"
          dir="ltr"
          className="mx-auto hidden h-[72px] w-full max-w-[1060px] flex-row items-center gap-3 rounded-2xl bg-surface p-4 lg:flex"
        >
          <div className="hidden lg:block">
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex h-10 items-center gap-3 rounded-xl border border-border-default bg-surface px-4 text-small text-text-primary hover:bg-surface-subtle"
                >
                  <ChevronDownIcon size={18} />
                  مرتب‌سازی: {ORDER_SORTS.find((item) => item.value === sort)?.label}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="theme-new yekan-bakh-ui border border-border-default bg-surface text-text-primary">
                <DropdownMenuRadioGroup
                  value={sort}
                  onValueChange={(value) => {
                    setSort(value);
                    setPage(1);
                  }}
                >
                  {ORDER_SORTS.map((item) => (
                    <DropdownMenuRadioItem key={item.value} value={item.value}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <label
            dir="rtl"
            className="flex h-10 min-w-0 flex-1 items-center gap-3 rounded-xl bg-surface-muted px-4 text-text-muted lg:flex-[1_1_444px]"
          >
            <SearchIcon size={20} className="shrink-0" />
            <Input
              variant="plain"
              aria-label="جستجو در شماره سفارش یا نام خریدار"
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
          className="hidden min-w-0 lg:block lg:rounded-card lg:bg-surface lg:p-6"
        >
          <div className="mb-4 flex items-center justify-between text-[16px] leading-[26px] [font-weight:325] text-text-primary">
            <h2>سفارشات</h2>
            <span className="text-[14px] leading-[22px] [font-weight:325] text-text-muted">
              {formatNumber(visibleOrders.length)} سفارش
            </span>
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[940px]">
              <div className="grid h-11 grid-cols-[140px_110px_100px_100px_110px_125px_108px_100px] items-center justify-between rounded-xl bg-surface-muted px-4 text-[13px] leading-5 [font-weight:600] text-text-muted lg:rounded-lg">
                {TABLE_COLUMNS.map((column) => (
                  <span key={column} className={column === "عملیات" ? "lg:text-center" : ""}>
                    {column}
                  </span>
                ))}
              </div>

              <div className="mt-1 lg:mt-0 lg:space-y-1">
                {desktopOrders.map((order) => (
                  <div
                    key={order.number || order.id}
                    className="grid h-[56px] grid-cols-[140px_110px_100px_100px_110px_125px_108px_100px] items-center justify-between border-b border-border-subtle px-4 text-small [font-weight:325] text-text-primary last:border-b-0 lg:h-[52px] lg:border-border-default lg:last:border-b"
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
                    <span>{order.method}</span>
                    <span>{order.promise}</span>
                    <span
                      className={`inline-flex h-[27px] w-fit items-center justify-center rounded-[8px] px-3 text-caption leading-4 [font-weight:450] lg:w-[108px] ${(ORDER_STATUS_STYLES[order.statusGroup || order.status] || "bg-surface-muted text-text-secondary")}`}
                    >
                      {order.status}
                    </span>
                    <span dir="ltr" className="flex items-center justify-center gap-2 lg:gap-3">
                      <Link
                        href={`/seller/orders/${encodeURIComponent(order.id)}`}
                        aria-label={`ویرایش سفارش ${order.id}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-text-primary hover:bg-surface-muted lg:rounded-md"
                      >
                        <EditIcon size={20} />
                      </Link>
                      <Link
                        href="/seller/messages/customers"
                        aria-label={`پیام درباره سفارش ${order.id}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-text-primary hover:bg-surface-muted lg:rounded-md"
                      >
                        <MessagesTextIcon size={20} />
                      </Link>
                    </span>
                  </div>
                ))}
              </div>
              {!desktopOrders.length && (
                <p role="status" className="py-6 text-center text-small text-text-muted">
                  {recent.loading ? "در حال دریافت سفارش‌های اخیر…" : "سفارشی یافت نشد."}
                </p>
              )}
            </div>
          </div>

          <footer
            dir="ltr"
            className="mt-5 flex flex-col-reverse items-center justify-between gap-3 text-caption text-text-muted sm:flex-row"
          >
            <span dir="rtl">
              نمایش{" "}
              {formatNumber(visibleOrders.length ? (desktopPage - 1) * DESKTOP_PAGE_SIZE + 1 : 0)}{" "}
              تا {formatNumber(Math.min(desktopPage * DESKTOP_PAGE_SIZE, visibleOrders.length))} از{" "}
              {formatNumber(visibleOrders.length)} مورد
            </span>
            {desktopPageCount > 1 && (
              <nav dir="ltr" aria-label="صفحه‌بندی سفارش‌ها" className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={desktopPage === 1}
                  onClick={() => setPage(desktopPage - 1)}
                  className="h-8 rounded-md border border-border-default px-3 text-small text-text-primary disabled:opacity-50"
                >
                  قبلی
                </button>
                {Array.from({ length: desktopPageCount }, (_, index) => index + 1).map((number) => (
                  <button
                    key={number}
                    type="button"
                    aria-current={desktopPage === number ? "page" : undefined}
                    onClick={() => setPage(number)}
                    className={`size-7 rounded-md text-caption ${desktopPage === number ? "bg-primary text-white" : "bg-surface-muted text-text-primary"}`}
                  >
                    {formatNumber(number)}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={desktopPage === desktopPageCount}
                  onClick={() => setPage(desktopPage + 1)}
                  className="h-8 rounded-md border border-border-default px-3 text-small text-text-primary disabled:opacity-50"
                >
                  بعدی
                </button>
              </nav>
            )}
          </footer>
        </section>
      </div>
      <p role="status" className="text-caption text-text-muted">
        {hasRecentOrders
          ? "نمایش آخرین سفارش‌های دریافتی از داشبورد. فهرست کامل سفارش‌ها در دسترس نیست."
          : "اطلاعات سفارش‌ها در دسترس نیست."}
      </p>
    </div>
  );
}

export default SellerOrders;
