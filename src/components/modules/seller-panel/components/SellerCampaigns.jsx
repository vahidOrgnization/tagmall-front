"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
  PlusSimpleIcon,
  SearchIcon,
} from "@/icons";
import SellerHeader from "./SellerHeader";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import { ProfileCard, mergeProfileClasses } from "./SellerProfile";
import {
  CAMPAIGN_PRODUCTS,
  CAMPAIGN_STATUSES,
  CAMPAIGN_STATUS_STYLE,
  formatCampaignNumber as number,
  matchesCampaignProduct,
} from "@/lib/client/sellerCampaigns";

export const CAMPAIGN_CONTROL =
  "inline-flex items-center justify-center gap-2 rounded-lg text-small transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50";

export function CampaignSelect({
  label,
  value,
  onChange,
  options,
  className = "",
  disabled = false,
}) {
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={label}
          disabled={disabled}
          className={mergeProfileClasses(
            CAMPAIGN_CONTROL,
            "h-10 justify-between border border-border-default bg-surface px-3 text-text-primary",
            className,
          )}
        >
          <span>{options.find((option) => option.value === value)?.label}</span>
          <ChevronDownIcon size={16} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        dir="rtl"
        className="theme-new yekan-bakh-ui border border-border-default bg-surface text-text-primary shadow-dropdown"
      >
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className="text-small focus:bg-primary-50 focus:text-primary"
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CampaignProduct({ product, code = product.id, editor = false }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-right">
      <Image
        src={product.image}
        alt={product.name}
        width={70}
        height={70}
        className="size-14 shrink-0 rounded-md object-cover lg:size-[70px]"
      />
      <div className="min-w-0">
        <p className="text-body [font-weight:325] text-text-primary lg:text-small lg:leading-[22px]">{product.name}</p>
        <p className={`mt-1 text-text-secondary ${editor ? "font-[family-name:Inter,YekanBakhUI,sans-serif] text-[12px] font-normal leading-[18px]" : "text-small [font-weight:325] lg:text-[13px]"}`} dir="ltr">
          PRD–{code}
        </p>
      </div>
    </div>
  );
}

export default function SellerCampaigns() {
  const session = useSellerSession();
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [minimum, setMinimum] = useState("");
  const [maximum, setMaximum] = useState("");
  const [page, setPage] = useState(1);
  const rows = useMemo(
    () =>
      CAMPAIGN_PRODUCTS.filter(
        (product) =>
          (status === "all" || product.status === status) &&
          matchesCampaignProduct(product, query) &&
          (!minimum || product.offer >= Number(minimum)) &&
          (!maximum || product.offer <= Number(maximum)),
      ).sort((a, b) => {
        if (sort === "oldest") return CAMPAIGN_PRODUCTS.indexOf(b) - CAMPAIGN_PRODUCTS.indexOf(a);
        if (sort === "price") return a.offer - b.offer;
        if (sort === "visits") return b.visits - a.visits;
        return 0;
      }),
    [status, query, minimum, maximum, sort],
  );
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pageNumbers = Array.from({ length: pageCount }, (_, index) => index + 1);
  const clearFilters = () => {
    setPage(1);
    setStatus("all");
    setQuery("");
    setMinimum("");
    setMaximum("");
    setSort("newest");
  };
  return (
    <div className="flex-1 bg-surface-muted bg-pattern-diagonal-fine">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-4 pb-24 pt-8 lg:p-10">
        <div className="hidden lg:block"><SellerHeader /></div>
        <header className="flex flex-col gap-1 lg:hidden">
          <h1 className="text-h4 [font-weight:450] text-text-primary">کمپین‌های فروش</h1>
          <p className="text-caption text-text-muted">{session?.summary?.server_time?.jalali_formatted}</p>
        </header>
        <p className="text-small text-text-secondary" role="status">کمپین‌های نمایش‌داده‌شده نمونه‌اند. سرویس کمپین فروش در دسترس نیست.</p>
        <section
          aria-label="وضعیت کمپین‌ها"
          className="grid grid-cols-2 gap-2 lg:flex lg:overflow-x-auto"
        >
          {CAMPAIGN_STATUSES.map((item) => (
            <button
              key={item.id}
              type="button"
              dir="rtl"
              aria-pressed={status === item.id}
              onClick={() => {
                setStatus(item.id);
                setPage(1);
              }}
              className={`${CAMPAIGN_CONTROL} h-[46px] shrink-0 justify-between border px-4 text-small [font-weight:325] lg:justify-center lg:text-body lg:[font-weight:325] ${status === item.id ? "border-primary bg-primary text-text-on-primary" : "border-border-default bg-surface text-text-primary"}`}
            >
              {item.label}
              <span
                className={`rounded-md px-1.5 py-0.5 text-caption font-semibold ${status === item.id ? "bg-surface/20" : "bg-surface-muted"}`}
              >
                {number(item.id === "all" ? CAMPAIGN_PRODUCTS.length : CAMPAIGN_PRODUCTS.filter((product) => product.status === item.id).length)}
              </span>
            </button>
          ))}
        </section>
        <section
          aria-label="جست‌وجو و فیلتر کمپین‌ها"
          className="flex flex-wrap items-center gap-2 rounded-card bg-surface p-3 lg:gap-3 lg:p-4"
        >
          <div className="relative min-w-0 flex-1 basis-full lg:basis-0">
            <Input
              variant="plain"
              aria-label="جست‌وجوی محصول یا شناسه محصول"
              placeholder="جست‌وجو محصول یا شناسه محصول"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              className="h-10! rounded-lg bg-surface-muted pr-10 pl-3 text-[13px] placeholder:text-text-muted"
            />
            <SearchIcon
              size={20}
              className="pointer-events-none absolute top-2.5 right-3 text-text-muted"
            />
          </div>
          <CampaignSelect
            label="مرتب‌سازی کمپین‌ها"
            value={sort}
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
            options={[
              { value: "newest", label: "مرتب‌سازی: جدیدترین" },
              { value: "oldest", label: "مرتب‌سازی: قدیمی‌ترین" },
              { value: "price", label: "کمترین قیمت فروش ویژه" },
              { value: "visits", label: "بیشترین بازدید" },
            ]}
          />
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={`${CAMPAIGN_CONTROL} h-10 border border-border-default bg-surface px-3 text-caption [font-weight:325] text-text-primary lg:text-small lg:[font-weight:325]`}
              >
                فیلترهای پیشرفته
                <ChevronDownIcon size={16} />
              </button>
            </PopoverTrigger>
            <PopoverContent
              dir="rtl"
              className="theme-new yekan-bakh-ui border border-border-default bg-surface text-text-primary"
            >
              <p className="text-small font-semibold">قیمت فروش ویژه (تومان)</p>
              {[
                ["حداقل قیمت", minimum, setMinimum],
                ["حداکثر قیمت", maximum, setMaximum],
              ].map(([label, value, setValue]) => (
                <label key={label} className="flex flex-col gap-1 text-small">
                  {label}
                  <Input
                    variant="plain"
                    type="number"
                    min="0"
                    value={value}
                    onChange={(event) => {
                      setValue(event.target.value);
                      setPage(1);
                    }}
                    className="h-10 rounded-lg border border-border-default bg-surface"
                  />
                </label>
              ))}
              <button
                type="button"
                className={`${CAMPAIGN_CONTROL} px-3 py-2 text-primary`}
                onClick={() => {
                  setMinimum("");
                  setMaximum("");
                  setPage(1);
                }}
              >
                پاک کردن فیلترها
              </button>
            </PopoverContent>
          </Popover>
          <Link href="/seller/discounts/new" className={`${CAMPAIGN_CONTROL} h-12 w-full bg-primary text-text-on-primary lg:hidden`}>
            <PlusSimpleIcon size={20} /> ایجاد کمپین فروش
          </Link>
        </section>
        <h2 className="text-body text-text-primary lg:hidden">کمپین‌های فروش</h2>
        <div className="flex flex-col gap-2 lg:hidden">
          {!visibleRows.length && (
            <div className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-card bg-surface p-4">
              <p role="status" className="text-small text-text-secondary">کمپینی با این مشخصات پیدا نشد.</p>
              <button type="button" className={`${CAMPAIGN_CONTROL} border border-border-default px-4 py-2 text-primary`} onClick={clearFilters}>پاک کردن فیلترها</button>
            </div>
          )}
          {visibleRows.map((product) => (
            <article key={product.id} className="flex flex-col gap-4 rounded-card bg-surface p-4">
              <CampaignProduct product={product} />
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <span className="text-caption text-text-muted">قیمت فروش ویژه</span>
                  <span className="text-small text-text-primary">{number(product.offer)} تومان</span>
                </div>
                <span className={`rounded-lg px-3 py-1 text-caption ${CAMPAIGN_STATUS_STYLE[product.status].className}`}>
                  {CAMPAIGN_STATUS_STYLE[product.status].label}
                </span>
              </div>
              <div className="grid grid-cols-2 rounded-xl bg-surface-subtle p-3 text-center">
                <div><p className="text-small [font-weight:325] text-text-muted">بازدید</p><p className="font-[family-name:Inter,YekanBakhUI,sans-serif] text-[12px] font-normal leading-[18px]">{number(product.visits)}</p></div>
                <div><p className="text-small [font-weight:325] text-text-muted">فروش موفق</p><p className="font-[family-name:Inter,YekanBakhUI,sans-serif] text-[12px] font-normal leading-[18px]">{number(product.sold)}</p></div>
              </div>
              <div className="flex justify-between text-small"><span className="text-text-muted">بازه زمانی</span><span>۱۴۰۱/۰۷/۳۱</span></div>
              <div className="grid grid-cols-2 gap-2 border-t border-border-subtle pt-3">
                <Link href={`/seller/discounts/${product.id}`} className={`${CAMPAIGN_CONTROL} h-12 border border-border-default`}><EditIcon size={20} /> درخواست ویرایش</Link>
                <button type="button" className={`${CAMPAIGN_CONTROL} h-12 border border-border-default`} onClick={() => toast("پیامی برای این کمپین نمونه ثبت نشده است.")}><MessagesTextIcon size={20} /> پیام‌ها</button>
              </div>
            </article>
          ))}
        </div>
        <ProfileCard className="hidden flex-col gap-4 p-6 lg:flex lg:p-6 lg:min-h-[860px]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <h2 className="text-h5 [font-weight:450]">کمپین‌های فروش</h2>
            <Link
              href="/seller/discounts/new"
              className={`${CAMPAIGN_CONTROL} h-11 bg-primary px-4 font-semibold text-text-on-primary hover:bg-primary-600`}
            >
              <PlusSimpleIcon size={24} />
              ایجاد کمپین فروش
            </Link>
          </div>
          <div className="overflow-x-auto">
            <div className="relative min-w-[960px] pl-4 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-primary-50 after:absolute after:top-0 after:left-0 after:h-[94px] after:w-0.5 after:bg-primary-400">
              <table className="w-full table-fixed text-center text-[13px] leading-5">
                <colgroup>
                  <col className="w-[27%]" />
                  <col className="w-[15%]" />
                  <col className="w-[8%]" />
                  <col className="w-[8%]" />
                  <col className="w-[18%]" />
                  <col className="w-[12%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="h-11 bg-surface-subtle text-small [font-weight:325] text-text-muted">
                  <tr>
                    {[
                      "محصول و شناسه محصول",
                      "قیمت فروش ویژه",
                      "بازدید",
                      "فروش موفق",
                      "بازه زمانی",
                      "وضعیت",
                      "عملیات",
                    ].map((title, index) => (
                      <th
                        key={title}
                        scope="col"
                        className={`[font-weight:325] ${index === 0 ? "rounded-r-xl pr-4 text-right" : index === 6 ? "rounded-l-xl" : ""}`}
                      >
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((product) => (
                    <tr
                      key={product.id}
                      className="h-[102px] border-b border-border-subtle"
                    >
                      <td className="pr-4 py-3">
                        <CampaignProduct product={product} />
                      </td>
                      <td className="font-semibold text-text-primary">
                        {number(product.offer)} تومان
                      </td>
                      <td className="text-text-secondary">{number(product.visits)}</td>
                      <td className="text-text-secondary">
                        {number(product.sold)}
                      </td>
                      <td className="text-text-secondary">۱۴۰۱/۰۷/۳۱</td>
                      <td>
                        <span
                          className={`inline-flex h-7 w-[88px] items-center justify-center rounded-md text-caption font-semibold ${CAMPAIGN_STATUS_STYLE[product.status].className}`}
                        >
                          {CAMPAIGN_STATUS_STYLE[product.status].label}
                        </span>
                      </td>
                      <td>
                        <div
                          className="flex items-center justify-center gap-4"
                          dir="ltr"
                        >
                          <Link
                            href={`/seller/discounts/${product.id}`}
                            aria-label={`مشاهده و درخواست ویرایش ${product.name}`}
                            className={`${CAMPAIGN_CONTROL} size-8 bg-surface-subtle text-text-secondary hover:bg-primary-50`}
                          >
                            <EditIcon size={24} />
                          </Link>
                          <button
                            type="button"
                            aria-label={`پیام‌های کمپین ${product.name}`}
                            onClick={() =>
                              toast("پیامی برای این کمپین نمونه ثبت نشده است.")
                            }
                            className={`${CAMPAIGN_CONTROL} size-8 bg-surface-subtle text-text-secondary hover:bg-primary-50`}
                          >
                            <MessagesTextIcon size={24} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visibleRows.length && (
                <div
                  className="flex min-h-48 flex-col items-center justify-center gap-3 text-small text-text-muted"
                  role="status"
                >
                  <p>
                    {page > 1
                      ? "داده‌های این صفحه هنوز از سرویس دریافت نشده است."
                      : "کمپینی با این مشخصات پیدا نشد."}
                  </p>
                  <button
                    type="button"
                    className={`${CAMPAIGN_CONTROL} border border-border-default px-4 py-2 text-primary`}
                    onClick={clearFilters}
                  >
                    نمایش کمپین‌ها
                  </button>
                </div>
              )}
            </div>
          </div>
          <footer
            className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5"
            dir="ltr"
          >
            <p className="text-[13px] leading-5 text-text-muted" dir="rtl">
              {`نمایش ${number(rows.length ? (currentPage - 1) * pageSize + 1 : 0)} تا ${number(Math.min(currentPage * pageSize, rows.length))} از ${number(rows.length)} مورد`}
            </p>
            <nav
              aria-label="صفحه‌بندی کمپین‌ها"
              className="flex items-center gap-2"
            >
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setPage(page - 1)}
                className={`${CAMPAIGN_CONTROL} h-8 border border-border-default px-3 text-[13px]`}
              >
                قبلی
              </button>
              {pageNumbers.map((item) => (
                  <button
                    type="button"
                    key={item}
                    aria-current={item === page ? "page" : undefined}
                    onClick={() => setPage(item)}
                    className={`${CAMPAIGN_CONTROL} size-7 rounded-md text-[13px] ${page === item ? "bg-primary text-text-on-primary" : "bg-surface-muted"}`}
                  >
                    {number(item)}
                  </button>
              ))}
              <button
                type="button"
                disabled={currentPage === pageCount}
                onClick={() => setPage(page + 1)}
                className={`${CAMPAIGN_CONTROL} h-8 border border-border-default px-3 text-[13px]`}
              >
                بعدی
              </button>
            </nav>
          </footer>
        </ProfileCard>
        <footer className="flex flex-wrap justify-center gap-2 lg:hidden" aria-label="صفحه‌بندی کمپین‌ها">
          {pageNumbers.map((item) => (
            <button type="button" key={item} aria-current={page === item ? "page" : undefined} onClick={() => setPage(item)} className={`size-11 rounded-lg ${page === item ? "bg-primary text-text-on-primary" : "bg-surface text-text-primary"}`}>{number(item)}</button>
          ))}
        </footer>
      </div>
    </div>
  );
}
