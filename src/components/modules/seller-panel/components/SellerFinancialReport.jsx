"use client";

import { Fragment, useState } from "react";
import DateRangeFilterContent from "@/components/ui/date-range/DateRangeFilterContent";
import { FigmaDropdown } from "@/components/ui/figma-inputs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import SellerStats from "./SellerStats";
import SellerSalesChart from "./SellerSalesChart";
import { BoxUserIcon, CoinFrontSwapIcon, CursorClickIcon, ListIcon } from "@/icons";

const PERIODS = ["امروز", "این هفته", "این ماه", "۳ ماه اخیر", "سفارشی"];
const REPORT_DATE = 14050530;
const PERIOD_START = {
  امروز: REPORT_DATE,
  "این هفته": 14050524,
  "این ماه": 14050501,
  "۳ ماه اخیر": 14050301,
};

function dateKey(date) {
  return date ? date.year * 10000 + date.month.number * 100 + date.day : null;
}
const CATEGORIES = [
  { label: "دیجیتال (۵۵٪)", color: "bg-primary" },
  { label: "پوشاک (۲۵٪)", color: "bg-secondary" },
  { label: "خانه و آشپزخانه (۲۰٪)", color: "bg-success-strong" },
];
const TRANSACTIONS = [
  {
    id: "settlement",
    type: "income",
    description: "تسویه بابت سفارش",
    order: "DM-۴۸۱۹",
    amount: "۱,۴۹۰,۰۰۰",
    balance: "۹۸,۲۰۰,۰۰۰",
  },
  {
    id: "commission",
    type: "expense",
    description: "سهم پلتفرم بابت سفارش",
    order: "DM-۴۸۱۹",
    amount: "۱۳۴,۰۰۰",
    balance: "۹۶,۷۱۰,۰۰۰",
  },
];
const CONTROL_STYLE =
  "rounded-md text-[13px] leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none";
const TRANSACTION_TYPE_OPTIONS = [
  { value: "all", label: "همه تراکنش‌ها" },
  { value: "income", label: "واریز" },
  { value: "expense", label: "برداشت" },
];
// Existing design preview values, pending the seller financial service.
const MOBILE_METRICS = [
  {
    title: "کل فروش ( امروز )",
    value: "۱۲۴,۵۰۰,۰۰۰ تومان",
    change: "+۱۴.۲٪",
    icon: CoinFrontSwapIcon,
  },
  { title: "هزینه کلیک ها", value: "۹۸,۲۰۰,۰۰۰ تومان", change: "+۱۸.۵٪", icon: CoinFrontSwapIcon },
  { title: "تعداد کلیک های معتبر", value: "نرخ کلیک", change: "پلکانی", icon: CursorClickIcon },
  { title: "تعداد تراکنش", value: "۳۴۲ تراکنش", change: "+۸٪", icon: BoxUserIcon },
];

export default function SellerFinancialReport() {
  const [period, setPeriod] = useState("امروز");
  const [filterOpen, setFilterOpen] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [type, setType] = useState("all");
  const [filters, setFilters] = useState({ type: "all", from: null, to: null });
  const [appliedSelection, setAppliedSelection] = useState({
    type: "all",
    fromDate: null,
    toDate: null,
  });

  const openFilters = () => {
    setType(appliedSelection.type);
    setFromDate(appliedSelection.fromDate);
    setToDate(appliedSelection.toDate);
    setFilterOpen(true);
  };

  // Only the two transactions supplied by the design are available locally.
  const rows = TRANSACTIONS.filter(
    (row) =>
      (filters.type === "all" || row.type === filters.type) &&
      (!filters.from || filters.from <= REPORT_DATE) &&
      (!filters.to || filters.to >= REPORT_DATE),
  );

  const applyFilters = () => {
    if (fromDate && toDate && fromDate.toUnix() > toDate.toUnix()) return;
    if (fromDate || toDate) setPeriod("سفارشی");
    else if (period === "سفارشی") setPeriod("امروز");
    setFilters({
      type,
      from: dateKey(fromDate),
      to: dateKey(toDate),
    });
    setAppliedSelection({ type, fromDate, toDate });
    setFilterOpen(false);
  };

  return (
    <>
      <p role="status" className="text-caption text-text-muted">
        پیش‌نمایش موقت با داده‌های نمونه · گزارش مالی به سرویس فروشنده متصل نیست.
      </p>

      {/* Keep the reference's physical order while preserving Persian text direction. */}
      <section
        aria-label="بازه زمانی گزارش مالی"
        className="flex min-h-16 flex-col-reverse items-stretch justify-between gap-2 rounded-xl bg-surface p-4 lg:flex-row lg:items-center"
        dir="ltr"
      >
        <button
          type="button"
          onClick={openFilters}
          className={`flex items-center justify-center gap-2 border border-border-default py-3 text-text-secondary hover:text-primary lg:border-0 lg:py-0 ${CONTROL_STYLE}`}
        >
          <ListIcon size={20} className="hidden text-primary lg:block" />
          <span dir="rtl">فیلترهای پیشرفته</span>
        </button>
        <div
          className="grid grid-cols-6 items-center gap-2 lg:flex lg:flex-wrap"
          role="group"
          aria-label="انتخاب بازه زمانی"
        >
          {PERIODS.map((item, index) => (
            <button
              key={item}
              type="button"
              aria-pressed={period === item}
              onClick={() => {
                if (item === "سفارشی") {
                  openFilters();
                } else {
                  setPeriod(item);
                  setFromDate(null);
                  setToDate(null);
                  setAppliedSelection((current) => ({ ...current, fromDate: null, toDate: null }));
                  setFilters((current) => ({
                    ...current,
                    from: PERIOD_START[item],
                    to: REPORT_DATE,
                  }));
                }
              }}
              className={`h-12 px-3 lg:h-8 ${index < 3 ? "col-span-2" : "col-span-3"} ${CONTROL_STYLE} ${item === period ? "bg-primary-50 font-semibold text-primary" : "bg-surface-subtle text-text-secondary hover:bg-primary-50"} ${item === "سفارشی" ? "border border-border-default" : ""}`}
              dir="rtl"
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <div className="hidden lg:block">
        <SellerStats variant="financial" />
      </div>
      <section aria-label="خلاصه گزارش مالی" className="grid grid-cols-2 gap-4 lg:hidden">
        {MOBILE_METRICS.map(({ title, value, change, icon: Icon }, index) => (
          <article
            key={title}
            className={`flex flex-col gap-3 rounded-xl bg-surface p-4 ${index < 2 ? "col-span-2" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-caption text-text-muted">{title}</h2>
              {index < 2 && <Icon size={24} className="text-secondary" />}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-small text-text-primary">{value}</p>
              <span className="text-caption text-success-strong" dir="ltr">
                {change}
              </span>
            </div>
          </article>
        ))}
      </section>

      <div className="flex flex-col gap-5 lg:flex-row" dir="ltr">
        <SellerSalesChart variant="financial" />
        <section
          aria-labelledby="revenue-category-title"
          className="order-first flex min-h-64 flex-col gap-4 rounded-card bg-surface p-6 lg:order-last lg:min-h-0 lg:flex-[22]"
          dir="rtl"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="revenue-category-title" className="text-body [font-weight:325] leading-[26px] lg:[font-weight:600] lg:leading-[25px]">
              درآمد بر اساس دسته‌بندی
            </h2>
            <span className="text-caption text-text-muted lg:hidden">سهم فروش</span>
          </div>
          <div className="border-t border-border-subtle" />
          <div
            className="relative flex min-h-48 flex-col items-center justify-center gap-5 lg:flex-row"
            dir="ltr"
          >
            <div
              className="order-last flex w-full shrink-0 flex-col items-end gap-2 text-[11px] leading-[17px] text-text-secondary lg:order-first lg:w-auto"
              dir="rtl"
            >
              {CATEGORIES.map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${item.color}`} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
            <div
              role="img"
              aria-label="نمودار سهم فروش دسته‌بندی‌ها"
              className="flex size-[100px] shrink-0 items-center justify-center rounded-full bg-revenue-share"
            >
              <div className="size-[70px] rounded-full bg-surface-subtle" />
            </div>
            <p
              className="hidden text-caption font-bold lg:absolute lg:left-1/2 lg:top-[34px] lg:block lg:-translate-x-full"
              dir="rtl"
            >
              سهم فروش
            </p>
          </div>
        </section>
      </div>

      <section
        aria-labelledby="financial-transactions-title"
        className="flex flex-col gap-4 rounded-card bg-surface p-6"
      >
        <div className="flex min-h-[25px] items-center justify-between gap-4">
          <h2 id="financial-transactions-title" className="text-body [font-weight:325] leading-[26px] lg:[font-weight:600] lg:leading-[25px]">
            ریزشبک تراکنش‌ها
          </h2>
          <p className="text-small [font-weight:325] text-text-muted">نمایش ۱۰ تراکنش اخیر</p>
        </div>
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[700px] table-fixed border-separate border-spacing-0 text-small [font-weight:325]">
            <caption className="sr-only">تراکنش‌های مالی فروشگاه در بازه انتخاب‌شده</caption>
            <colgroup>
              <col className="w-[136px]" />
              <col />
              <col className="w-[26%]" />
              <col className="w-[31%]" />
            </colgroup>
            <thead className="h-11 bg-surface-subtle text-[13px] leading-5 text-text-muted">
              <tr>
                <th scope="col" className="rounded-r-lg px-4 text-right font-semibold">
                  تاریخ
                </th>
                <th scope="col" className="text-right font-semibold">
                  شرح تراکنش
                </th>
                <th scope="col" className="text-center font-semibold">
                  مبلغ تراکنش
                </th>
                <th scope="col" className="rounded-l-lg pl-12 text-center font-semibold">
                  مانده پس از تراکنش
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <Fragment key={row.id}>
                  <tr aria-hidden="true">
                    <td colSpan={4} className="h-4 p-0" />
                  </tr>
                  <tr className="h-[55px]">
                    <td className="border-b border-border-subtle px-4 text-text-secondary">
                      ۳۰ مرداد ۱۴۰۵
                    </td>
                    <td className="border-b border-border-subtle text-right">
                      {row.description} <bdi>{row.order}</bdi>
                    </td>
                    <td
                      className={`border-b border-border-subtle text-center font-semibold ${row.type === "income" ? "text-success-strong" : "text-error"}`}
                    >
                      <span className="inline-flex gap-1" dir="ltr">
                        <span>تومان</span>
                        <span>
                          {row.amount}
                          {row.type === "income" ? "+" : "−"}
                        </span>
                      </span>
                    </td>
                    <td className="border-b border-border-subtle pl-12 text-center font-semibold">
                      {row.balance} تومان
                    </td>
                  </tr>
                </Fragment>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-text-muted">
                    تراکنشی در این بازه پیدا نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 lg:hidden">
          {rows.map((row) => (
            <article
              key={row.id}
              className="flex flex-col gap-2 rounded-lg border border-border-default p-4 text-small"
            >
              <p className="text-text-muted">۳۰ مرداد ۱۴۰۵</p>
              <p>
                {row.description} <bdi>{row.order}</bdi>
              </p>
              <p className={row.type === "income" ? "text-success-strong" : "text-error"}>
                مبلغ تراکنش ·{" "}
                <bdi>
                  {row.type === "income" ? "+" : "−"}
                  {row.amount}
                </bdi>{" "}
                تومان
              </p>
              <p className="border-t border-border-subtle pt-2">
                مانده پس از تراکنش · {row.balance} تومان
              </p>
            </article>
          ))}
          {rows.length === 0 && (
            <p role="status" className="py-8 text-center text-small text-text-muted">
              تراکنشی در این بازه پیدا نشد.
            </p>
          )}
        </div>
      </section>

      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent
          className="theme-new yekan-bakh-ui seller-panel-scroll max-h-[80dvh] overflow-y-auto bg-surface"
          overlayClassName="theme-new yekan-bakh-ui"
          dir="rtl"
        >
          <DialogHeader>
            <DialogTitle>فیلترهای گزارش مالی</DialogTitle>
            <DialogDescription>بازه زمانی و نوع تراکنش را انتخاب کنید.</DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-5">
            <DateRangeFilterContent
              variant="seller"
              fromDate={fromDate}
              setFromDate={setFromDate}
              toDate={toDate}
              setToDate={setToDate}
            />
            {fromDate && toDate && fromDate.toUnix() > toDate.toUnix() && (
              <p role="alert" className="text-small text-error">
                تاریخ پایان باید پس از تاریخ شروع باشد.
              </p>
            )}
            <div className="flex flex-col gap-2 text-small">
              <label htmlFor="financial-transaction-type">نوع تراکنش</label>
              <FigmaDropdown
                id="financial-transaction-type"
                aria-label="نوع تراکنش"
                size="medium"
                className="w-full"
                menuPlacement="above"
                triggerClassName="h-12 rounded-md bg-surface-subtle px-3 text-[14px] leading-[22px] focus-visible:border-primary focus-visible:outline-none"
                selectedLabelClassName="text-[14px] leading-[22px] tracking-normal [font-weight:400] text-text-primary!"
                menuClassName="h-auto min-h-0 py-2"
                optionClassName="h-8"
                optionLabelClassName="text-[14px] leading-[22px] tracking-normal font-[YekanBakhUI] [font-weight:400] text-text-secondary!"
                value={type}
                onChange={setType}
                options={TRANSACTION_TYPE_OPTIONS}
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={applyFilters}
                className={`bg-primary px-5 py-3 text-text-on-primary ${CONTROL_STYLE}`}
              >
                اعمال فیلترها
              </button>
              <button
                type="button"
                onClick={() => {
                  setFromDate(null);
                  setToDate(null);
                  setType("all");
                  setAppliedSelection({ type: "all", fromDate: null, toDate: null });
                  setPeriod("امروز");
                  setFilters({ type: "all", from: null, to: null });
                  setFilterOpen(false);
                }}
                className={`border border-border-default px-5 py-3 ${CONTROL_STYLE}`}
              >
                حذف فیلترها
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
