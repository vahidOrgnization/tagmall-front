"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  PlusSimpleIcon,
  ChevronDownIcon,
  EditIcon,
  MessagesTextIcon,
  CursorClickIcon,
  CloseIcon,
  ListIcon,
  HintIcon,
  StrokeSearchIcon,
} from "@/icons";
import { Input } from "@/components/ui/input";
import ClippedText from "@/components/ui/ClippedText";
import SellerHeader from "./SellerHeader";
import SellerPageSkeleton from "./SellerPageSkeleton";
import SellerProductThumbnail from "./SellerProductThumbnail";
import SellerProductStatusDialog from "./SellerProductStatusDialog";
import { ProductMetricsDialog } from "./SellerProductMetrics";
import { getSellerProductImage } from "@/lib/client/sellerSummaryProducts";
import { getSellerProducts } from "@/lib/server/actions/seller-panel";
import { formatPrice } from "@/lib/client/utils";

export function mapSellerProduct(product) {
  const active = product.is_active && product.listing_status === "published";
  const limited = product.is_active && !active;
  const price = (value, prefix) => value == null ? "—" : prefix + " " + formatPrice(Number(value) / 10);
  return {
    ...product,
    id: String(product.id),
    category: product.category || "—",
    code: product.code || "—",
    priceFrom: price(product.price_from, "از"),
    priceTo: price(product.price_to, "تا"),
    stockCount: product.stock_count,
    stock: product.stock_count ? product.stock_count.toLocaleString("fa-IR") + " عدد" : "(ناموجود)",
    isOutOfStock: product.stock_count === 0,
    image: getSellerProductImage(product.image_url, { allowLocal: true }),
    status: active
      ? { label: "فعال", bg: "bg-success-strong/10", color: "text-success-strong" }
      : limited
        ? { label: "دارای محدودیت", bg: "bg-primary/10", color: "text-primary" }
        : { label: "در حال تعلیق", bg: "bg-error-light", color: "text-error" },
  };
}

const STATUSES = [
  "همه",
  "فعال",
  "دارای محدودیت",
  "در حال تعلیق",
];

const SORTS = ["جدیدترین", "ارزان‌ترین", "گران‌ترین", "بیشترین موجودی"];


function SellerProducts() {
  const [sourceProducts, setSourceProducts] = useState([]);
  const [statusProduct, setStatusProduct] = useState(null);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const first = await getSellerProducts({ per_page: 100, page: 1 });
        if (!active) return;
        if (!first.ok) {
          setLoadError(first.message || "دریافت محصولات انجام نشد.");
          setLoading(false);
          return;
        }
        const products = [...first.data.products];
        for (let page = 2; page <= first.data.pagination.last_page; page++) {
          const response = await getSellerProducts({ per_page: 100, page });
          if (!active) return;
          if (!response.ok) {
            setLoadError(response.message || "دریافت محصولات انجام نشد.");
            setLoading(false);
            return;
          }
          products.push(...response.data.products);
        }
        setSourceProducts(products.map(mapSellerProduct));
        setLoading(false);
      } catch {
        if (active) {
          setLoadError("دریافت محصولات انجام نشد.");
          setLoading(false);
        }
      }
    }
    load();
    return () => { active = false; };
  }, [revision]);
  const [metricsProduct, setMetricsProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSort, setSelectedSort] = useState("جدیدترین");
  const sortOptions = SORTS;
  const categoryOptions = useMemo(() => ["همه", ...new Set(sourceProducts.map(p => p.category).filter(c => c !== "—"))], [sourceProducts]);
  const statusOptions = STATUSES;
  const displayedSort = selectedSort;
  const [selectedStatus, setSelectedStatus] = useState("همه");
  const [selectedCategory, setSelectedCategory] = useState("همه");

  // Mobile Filter Drawer modal states (Figma: 44:44530)
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [tempCategory, setTempCategory] = useState("همه");
  const [tempStatus, setTempStatus] = useState("همه");
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  // Desktop dropdown states
  const [desktopSortOpen, setDesktopSortOpen] = useState(false);
  const [desktopCategoryOpen, setDesktopCategoryOpen] = useState(false);
  const [desktopStatusOpen, setDesktopStatusOpen] = useState(false);

  // Filter products based on search input & filters
  const filteredProducts = useMemo(() => {
    const products = sourceProducts.filter((p) => {
      const matchQuery =
        !searchQuery.trim() ||
        p.title.includes(searchQuery.trim()) ||
        p.code.includes(searchQuery.trim()) ||
        p.category.includes(searchQuery.trim()) ||
        (p.brand || "").includes(searchQuery.trim());

      const matchCategory =
        selectedCategory === "همه" ||
        p.category === selectedCategory;

      const matchStatus =
        selectedStatus === "همه" ||
        p.status.label === selectedStatus;

      return matchQuery && matchCategory && matchStatus;
    });
    if (selectedSort === "بیشترین موجودی") {
      return products.sort((a, b) => b.stockCount - a.stockCount);
    }
    if (selectedSort === "ارزان‌ترین" || selectedSort === "گران‌ترین") {
      const price = (item) => item.price_from ?? 0;
      return products.sort((a, b) => selectedSort === "ارزان‌ترین" ? price(a) - price(b) : price(b) - price(a));
    }
    return products;
  }, [sourceProducts, searchQuery, selectedCategory, selectedStatus, selectedSort]);

  const [page, setPage] = useState(1);
  const filterKey = JSON.stringify([searchQuery, selectedCategory, selectedStatus, selectedSort]);
  const [previousFilterKey, setPreviousFilterKey] = useState(filterKey);
  if (previousFilterKey !== filterKey) {
    setPreviousFilterKey(filterKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / 8));
  const currentPage = Math.min(page, pageCount);
  const pageProducts = filteredProducts.slice((currentPage - 1) * 8, currentPage * 8);

  const pagination = (
    <div dir="ltr" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-4 mt-4 border-t border-border-subtle">
          <span dir="rtl" className="text-[13px] text-text-muted">
            نمایش {filteredProducts.length ? ((currentPage - 1) * 8 + 1).toLocaleString("fa-IR") : "۰"} تا {Math.min(currentPage * 8, filteredProducts.length).toLocaleString("fa-IR")} از {filteredProducts.length.toLocaleString("fa-IR")} کالا
          </span>

          <div dir="rtl" className="flex items-center gap-1.5 select-none shrink-0">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="border border-border-default rounded-lg px-3.5 h-9 text-[13px] text-text-muted disabled:opacity-60 shrink-0"
            >
              قبلی
            </button>
            {Array.from({ length: Math.min(pageCount, 5) }, (_, index) => Math.min(Math.max(1, currentPage - 2), Math.max(1, pageCount - 4)) + index).map(number => (
              <button key={number} type="button" aria-current={number === currentPage ? "page" : undefined} onClick={() => setPage(number)} className={`w-9 min-w-9 h-9 rounded-lg flex items-center justify-center ${number === currentPage ? "bg-primary text-white" : "bg-surface-subtle text-text-muted"}`}>{number.toLocaleString("fa-IR")}</button>
            ))}
            <button
              type="button"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
              className="border border-border-default rounded-lg px-3.5 h-9 text-[13px] text-text-muted disabled:opacity-60 shrink-0"
            >
              بعدی
            </button>
          </div>
        </div>
  );

  // Active filters count in modal
  const activeFiltersCount =
    (tempCategory !== "همه" ? 1 : 0) + (tempStatus !== "همه" ? 1 : 0);

  if (loading && !sourceProducts.length) return <SellerPageSkeleton variant="products" />;

  return (
    <div className="flex-1 w-full max-w-[1140px] mx-auto px-4 pt-5 pb-28 sm:p-6 lg:p-10 lg:pb-10 min-[1400px]:pr-16! flex flex-col gap-4 lg:gap-6">
      {/* 1. Header (Desktop: title + date / Mobile: title + items count + Add button) */}
      <div className="flex flex-col gap-4">
        {/* Desktop top title & date (Figma Node 44:44037) */}
        <div className="hidden lg:block">
          <SellerHeader />
        </div>

        {/* Action row (Title + Add product button) */}
        <div className="flex items-center justify-between lg:hidden">
          <div className="flex flex-col gap-1 text-right">
            <h2 className="text-[18px] leading-[26px] [font-weight:450] text-text-primary">
              <span className="lg:hidden">محصولات من</span>
              <span className="hidden lg:inline">لیست محصولات من</span>
            </h2>
            <p className="text-[12px] text-text-muted lg:hidden">
              {sourceProducts.length.toLocaleString("fa-IR")} کالا در فروشگاه
            </p>
          </div>

          <Link
            href="/seller/products/new"
            className="h-11 px-4 lg:px-5 rounded-xl bg-primary text-white text-small [font-weight:325] flex items-center gap-2 hover:bg-primary/90 transition-colors shrink-0 shadow-sm"
          >
            <PlusSimpleIcon size={18} />
            <span>افزودن محصول جدید</span>
          </Link>
        </div>
      </div>

      {loading && <p role="status" className="text-caption text-text-muted">در حال دریافت محصولات…</p>}
      {loadError && <p role="alert" className="text-caption text-error">{loadError}</p>}

      {/* 2. Filters & Search Bar */}
      {/* Desktop Filter Bar (Figma Node: 44:44046) */}
      <div className="hidden min-[1400px]:flex h-[72px] bg-surface rounded-xl p-4 items-center justify-between gap-3">
        {/* Right side in RTL: Search Input (Figma Node: 44:44052 x=636) */}
        <div className="relative flex-1 min-w-0">
          <Input
            variant="plain"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جست و جو در گروه کالایی، برند ها، محصولات، شناسه محصولات"
            className="w-full h-10 bg-surface-subtle rounded-xl pr-10 pl-3 text-[12px] leading-[18px] [font-weight:325] text-text-primary placeholder:text-text-muted focus-visible:ring-1 focus-visible:ring-primary/30 text-right"
          />
          <StrokeSearchIcon size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
        </div>

        {/* Left side in RTL: 3 Filter Dropdowns (Figma Nodes: 44:44048, 44:44050, 44:44051) */}
        <div className="flex items-center gap-3">
          {/* Dropdown 1: Sort */}
          <div className="relative order-3">
            <button
              type="button"
              onClick={() => {
                setDesktopSortOpen(!desktopSortOpen);
                setDesktopCategoryOpen(false);
                setDesktopStatusOpen(false);
              }}
              className="h-10 w-[200px] flex-row-reverse px-4 border border-border-default rounded-field flex items-center justify-between gap-3 text-text-primary text-[14px] [font-weight:325] bg-surface hover:border-primary/40 transition-colors"
            >
              <ChevronDownIcon
                size={18}
                className={`text-text-muted shrink-0 transition-transform ${
                  desktopSortOpen ? "rotate-180" : ""
                }`}
              />
              <span>مرتب سازی: {displayedSort}</span>
            </button>
            {desktopSortOpen && (
              <div className="absolute top-full mt-1.5 right-0 w-44 bg-surface border border-border-default rounded-xl shadow-card z-30 py-1">
                {sortOptions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSelectedSort(s);
                      setDesktopSortOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-right text-[13px] hover:bg-surface-subtle transition-colors ${
                      displayedSort === s
                        ? "text-primary font-semibold bg-primary-50"
                        : "text-text-primary"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dropdown 2: Category */}
          <div className="relative order-1">
            <button
              type="button"
              onClick={() => {
                setDesktopCategoryOpen(!desktopCategoryOpen);
                setDesktopSortOpen(false);
                setDesktopStatusOpen(false);
              }}
              className="h-10 w-[184px] flex-row-reverse px-4 border border-border-default rounded-field flex items-center justify-between gap-3 text-text-primary text-[14px] [font-weight:325] bg-surface hover:border-primary/40 transition-colors"
            >
              <ChevronDownIcon
                size={18}
                className={`text-text-muted shrink-0 transition-transform ${
                  desktopCategoryOpen ? "rotate-180" : ""
                }`}
              />
              <span>
                {selectedCategory === "همه"
                  ? "دسته بندی: همه"
                  : `دسته بندی: ${selectedCategory}`}
              </span>
            </button>
            {desktopCategoryOpen && (
              <div className="seller-panel-scroll absolute top-full mt-1.5 right-0 w-48 bg-surface border border-border-default rounded-xl shadow-card z-30 py-1 max-h-56 overflow-y-auto">
                {categoryOptions.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setDesktopCategoryOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-right text-[13px] hover:bg-surface-subtle transition-colors ${
                      selectedCategory === cat
                        ? "text-primary font-semibold bg-primary-50"
                        : "text-text-primary"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dropdown 3: Status */}
          <div className="relative order-2">
            <button
              type="button"
              onClick={() => {
                setDesktopStatusOpen(!desktopStatusOpen);
                setDesktopSortOpen(false);
                setDesktopCategoryOpen(false);
              }}
              className="h-10 w-[183px] flex-row-reverse px-4 border border-border-default rounded-field flex items-center justify-between gap-3 text-text-primary text-[14px] [font-weight:325] bg-surface hover:border-primary/40 transition-colors"
            >
              <ChevronDownIcon
                size={18}
                className={`text-text-muted shrink-0 transition-transform ${
                  desktopStatusOpen ? "rotate-180" : ""
                }`}
              />
              <span>
                {selectedStatus === "همه"
                  ? "وضعیت: همه"
                  : `وضعیت: ${selectedStatus}`}
              </span>
            </button>
            {desktopStatusOpen && (
              <div className="seller-panel-scroll absolute top-full mt-1.5 right-0 w-44 bg-surface border border-border-default rounded-xl shadow-card z-30 py-1 max-h-56 overflow-y-auto">
                {statusOptions.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setSelectedStatus(st);
                      setDesktopStatusOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-right text-[13px] hover:bg-surface-subtle transition-colors ${
                      selectedStatus === st
                        ? "text-primary font-semibold bg-primary-50"
                        : "text-text-primary"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter & Search Box (Figma Node: 44:45032) */}
      <div className="min-[1400px]:hidden bg-surface rounded-xl p-3 border border-border-subtle shadow-card flex flex-col gap-2.5">
        {/* Row 1: Search Input */}
        <div className="relative">
          <Input
            variant="plain"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در تگ مال ..."
            className="w-full h-14 bg-surface-subtle rounded-lg pr-10 pl-3 text-right text-small text-text-primary placeholder:text-text-muted focus-visible:ring-1 focus-visible:ring-primary/30"
          />
          <StrokeSearchIcon size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
        </div>

        {/* Row 2: Search scope subtext */}
        <p className="text-[12px] leading-[18px] text-text-muted text-right">
          گروه کالایی، برند ها، محصولات، شناسه محصولات
        </p>

        {/* Row 3: Filter tools buttons matching Figma exact coordinates (44:45038 x=0, 44:45039 x=234) */}
        {/* In Figma: Filters button (purple) is on the RIGHT (x=234), Sort dropdown is on the LEFT (x=0) */}
        <div className="flex items-center gap-2.5">
          {/* 1. Filter button on the RIGHT in RTL (Figma Node: 44:45039) */}
          <button
            type="button"
            onClick={() => {
              setTempCategory(selectedCategory);
              setTempStatus(selectedStatus);
              setIsFilterModalOpen(true);
            }}
            className="w-[100px] h-11 bg-primary/10 border border-primary/20 rounded-lg px-3 flex items-center justify-center gap-1.5 text-primary text-small [font-weight:325] hover:bg-primary/20 transition-colors shrink-0"
          >
            <span>فیلترها</span>
            <ListIcon size={16} />
          </button>

          {/* 2. Dropdown button on the LEFT in RTL (Figma Node: 44:45038) */}
          <div className="relative flex-1">
            <select
              aria-label="مرتب سازی محصولات"
              value={displayedSort}
              onChange={(event) => setSelectedSort(event.target.value)}
              className="h-11 w-full appearance-none rounded-field border border-border-default bg-surface pr-4 pl-10 text-body text-text-primary"
            >
              {sortOptions.map((sort) => <option key={sort} value={sort}>مرتب سازی: {sort}</option>)}
            </select>
            <ChevronDownIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
          </div>
        </div>
      </div>

      {!loading && !loadError && !filteredProducts.length && (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl bg-surface p-4 text-small text-text-secondary">
          <span>محصولی مطابق جست‌وجو و فیلترها یافت نشد.</span>
          <button type="button" className="text-primary underline" onClick={() => {
            setSearchQuery("");
            setSelectedCategory("همه");
            setSelectedStatus("همه");
          }}>پاک کردن فیلترها</button>
        </div>
      )}

      {/* 3. Mobile Products List (Figma Node: 44:45043) */}
      <div className="flex flex-col gap-3 min-[1400px]:hidden">
        {/* Result count indicator */}
        <div className="flex items-center justify-between text-[13px] px-1">
          <span className="font-semibold text-text-primary">
            لیست محصولات من
          </span>
          <span className="text-[12px] text-text-muted">{filteredProducts.length ? ((currentPage - 1) * 8 + 1).toLocaleString("fa-IR") : "۰"} تا {Math.min(currentPage * 8, filteredProducts.length).toLocaleString("fa-IR")} از {filteredProducts.length.toLocaleString("fa-IR")} کالا</span>
        </div>

        {/* Product Cards */}
        {pageProducts.map((product) => (
          <div
            key={`mobile-${product.id}`}
            className="bg-surface rounded-xl p-3.5 flex flex-col gap-3"
          >
            {/* Row 1: Image on RIGHT (Figma: x=266), Title & SKU on LEFT (Figma: x=0) */}
            <div className="flex items-start gap-3">
              <SellerProductThumbnail src={product.image} alt={product.title} className="size-16 ring-1 ring-inset ring-border-default" sizes="64px" cover />

              <div className="flex-1 min-w-0 flex flex-col gap-1 text-right">
                <h3 className="text-[14px] [font-weight:325] text-text-primary line-clamp-2 leading-[22px]">
                  {product.title}
                </h3>
                <span className="text-[12px] leading-[18px] [font-weight:325] text-text-muted">
                  {product.code}
                </span>
              </div>
            </div>

            {/* Row 2: Category on RIGHT (Figma: x=260), Status Badge on LEFT (Figma: x=0) */}
            <div className="flex items-center justify-between">
              <span className="text-[12px] leading-[18px] [font-weight:325] text-text-muted">
                {product.category}
              </span>

              <button type="button" onClick={() => setStatusProduct(product)} aria-label={`تغییر وضعیت ${product.title}`}
                className={`h-[26px] px-2.5 rounded-md whitespace-nowrap text-[12px] [font-weight:325] flex items-center justify-center ${product.status.bg} ${product.status.color}`}
              >
                {product.status.label}
              </button>
            </div>

            {/* Row 3: Price range on RIGHT (Figma: x=107), Stock on LEFT (Figma: x=10) */}
            <div className="bg-surface-subtle rounded-lg p-3 flex items-center justify-between text-right h-[84px]">
              {/* Price range on RIGHT */}
              <div className="flex flex-col gap-0.5 text-right">
                <span className="text-[12px] leading-[18px] [font-weight:325] text-text-muted">
                  بازه قیمتی (تومان)
                </span>
                <div className="text-[14px] [font-weight:325] text-text-primary leading-[22px] flex flex-col items-start">
                  <span>{product.priceFrom}</span>
                  <span>{product.priceTo}</span>
                </div>
              </div>

              <div className="w-px h-10 bg-border-default/60 mx-3" />

              {/* Stock on LEFT */}
              <div className="flex flex-col gap-0.5 min-w-[70px] text-left">
                <span className="text-[12px] leading-[18px] [font-weight:325] text-text-muted">موجودی</span>
                <span
                  className={`text-[14px] [font-weight:325] ${
                    product.isOutOfStock ? "text-error" : "text-text-secondary"
                  }`}
                >
                  {product.stock}
                </span>
              </div>
            </div>

            {/* Row 4: Actions (Edit on RIGHT (Figma x=225), Messages in MIDDLE (Figma x=113), Views on LEFT (Figma x=0)) */}
            <div className="grid grid-cols-3 items-center h-11 border-t border-border-subtle/70">
              {/* 1. Edit button on RIGHT in RTL */}
              <Link
                href={`/seller/products/${product.id}`}
                className="h-11 rounded-lg bg-primary/10 text-primary text-[12px] [font-weight:325] flex items-center justify-center gap-1.5 hover:bg-primary/20 transition-colors"
              >
                <EditIcon size={16} />
                <span>ویرایش</span>
              </Link>

              {/* 2. Messages in MIDDLE */}
              <Link
                href="/seller/messages/products"
                className="h-11 flex items-center justify-center gap-1.5 text-text-muted hover:text-text-primary transition-colors text-caption [font-weight:325]"
              >
                <MessagesTextIcon size={18} />
                <span>پیام‌ها</span>
              </Link>

              {/* 3. Views on LEFT */}
              <button
                type="button"
                onClick={() => setMetricsProduct(product)}
                className="h-11 flex items-center justify-center gap-1.5 text-text-muted hover:text-text-primary transition-colors text-[12px] [font-weight:325]"
              >
                <CursorClickIcon size={18} />
                <span>بازدید</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="min-[1400px]:hidden rounded-xl bg-surface px-3 pb-3">{pagination}</div>

      {/* 4. Desktop Products Table (Figma Node: 44:44055) */}
      <div className="hidden min-[1400px]:block bg-surface rounded-card p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-[18px] leading-[28px] [font-weight:600] text-text-primary">لیست محصولات من</h2>
          <Link href="/seller/products/new" className="flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-small [font-weight:450] text-text-on-primary hover:bg-primary-600">
            <PlusSimpleIcon size={20} /> افزودن محصول جدید
          </Link>
        </div>
        {/* Table Header */}
        <div className="grid grid-cols-[minmax(260px,1fr)_130px_126px_104px_116px_120px] items-center h-11 rounded-xl bg-surface-subtle px-6 text-[13px] [font-weight:600] text-text-muted select-none">
          <div className="text-right pr-2">نام محصول و کد کالا</div>
          <div className="text-center">گروه کالایی</div>
          <div className="text-center">بازه قیمتی (تومان)</div>
          <div className="text-center">موجودی</div>
          <div className="text-center">وضعیت</div>
          <div className="text-center">عملیات</div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-border-subtle/80 mt-1">
          {pageProducts.map((product) => (
            <div
              key={`desktop-${product.id}`}
              className="grid grid-cols-[minmax(260px,1fr)_130px_126px_104px_116px_120px] h-[92px] items-center px-6 transition-colors hover:bg-surface-subtle/40"
            >
              {/* Product Info & Thumb */}
              <div className="flex items-center gap-3 overflow-hidden pr-2">
                <SellerProductThumbnail src={product.image} alt={product.title} className="size-11 rounded-md ring-1 ring-inset ring-border-default" sizes="44px" cover />
                <div className="flex min-w-0 flex-col gap-0.5 text-right">
                  <ClippedText className="text-[14px] leading-[22px] [font-weight:325] text-text-primary truncate">
                    {product.title}
                  </ClippedText>
                  <span className="text-[12px] leading-[16px] [font-weight:450] text-text-muted">
                    {product.code}
                  </span>
                </div>
              </div>

              {/* Category */}
              <div className="text-center text-[14px] leading-[22px] [font-weight:325] text-text-muted px-2">
                <ClippedText className="block truncate">{product.category}</ClippedText>
              </div>

              {/* Price Range */}
              <div className="text-center text-[14px] leading-[22px] [font-weight:325] text-text-primary flex flex-col items-center justify-center">
                <span>{product.priceFrom}</span>
                <span>{product.priceTo}</span>
              </div>

              {/* Stock */}
              <div
                className={`text-center text-[14px] leading-[22px] [font-weight:325] ${
                  product.isOutOfStock ? "text-error" : "text-text-secondary"
                }`}
              >
                {product.stock}
              </div>

              {/* Status */}
              <div className="flex items-center justify-center">
                <button type="button" onClick={() => setStatusProduct(product)} aria-label={`تغییر وضعیت ${product.title}`}
                  className={`h-[26px] w-[100px] whitespace-nowrap rounded-md text-[12px] leading-[18px] [font-weight:325] inline-flex items-center justify-center ${product.status.bg} ${product.status.color}`}
                >
                  {product.status.label}
                </button>
              </div>

              {/* Operations (3 icons matching Figma: cursor-click on RIGHT (x=88), messages-text in MIDDLE (x=44), pen-line on LEFT (x=0)) */}
              <div className="flex items-center justify-center gap-3 text-text-primary">
                <button
                  type="button"
                  title="آمار بازدید"
                  onClick={() => setMetricsProduct(product)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle hover:text-primary transition-colors"
                >
                  <CursorClickIcon size={18} />
                </button>
                <Link
                  href="/seller/messages/products"
                  title="پیام‌ها"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle hover:text-primary transition-colors"
                >
                  <MessagesTextIcon size={18} />
                </Link>
                <Link
                  href={`/seller/products/${product.id}`}
                  title="ویرایش محصول"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle hover:text-primary transition-colors"
                >
                  <EditIcon size={18} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {pagination}
      </div>

      {/* 5. Mobile Filter Bottom Sheet Modal (Figma Node: 44:44530 & 44:44659) */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 min-[1400px]:hidden flex flex-col justify-end">
          {/* Backdrop with smooth fade-in */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={() => setIsFilterModalOpen(false)}
            aria-hidden="true"
          />

          {/* Bottom Sheet Container (Figma: [390x454], r:mixed -> rounded-t-[32px]) */}
          <div
            className="relative z-10 w-full max-w-[440px] mx-auto bg-surface rounded-t-2xl px-5 pt-2.5 pb-6 flex flex-col gap-5 shadow-modal animate-in slide-in-from-bottom duration-200 motion-reduce:animate-none"
            dir="rtl"
          >
            {/* Drag Handle (Figma Node: 44:44660) */}
            <div className="w-10 h-1 rounded-full bg-border-default mx-auto" />

            {/* Header (Figma Node: 44:44662) - Title on RIGHT, Close button on LEFT */}
            <div className="flex items-center justify-between">
              <div className="flex flex-col text-right">
                <h3 className="text-[22px] leading-[30px] font-semibold text-text-primary">
                  فیلتر محصولات
                </h3>
                <span className="text-[12px] text-text-muted mt-0.5">
                  {activeFiltersCount === 0
                    ? "هیچ فیلتری انتخاب نشده"
                    : `${
                        activeFiltersCount === 2
                          ? "۲"
                          : activeFiltersCount === 1
                            ? "۱"
                            : activeFiltersCount
                      } فیلتر انتخاب شده`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-subtle transition-colors"
                aria-label="بستن"
              >
                <CloseIcon size={20} />
              </button>
            </div>

            {/* Category Filter Field (Figma Node: 44:44669) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] leading-[22px] font-normal text-text-secondary text-right">
                دسته بندی
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setCategoryDropdownOpen(!categoryDropdownOpen);
                    setStatusDropdownOpen(false);
                  }}
                  className="w-full h-12 border border-border-default rounded-field px-4 flex items-center justify-between text-[14px] text-text-primary bg-surface hover:border-primary/40 transition-colors"
                >
                  <span className="truncate">
                    {tempCategory === "همه"
                      ? "دسته بندی: همه"
                      : `دسته بندی: ${tempCategory}`}
                  </span>
                  <ChevronDownIcon
                    size={18}
                    className={`text-text-muted shrink-0 transition-transform ${
                      categoryDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Category Dropdown Menu */}
                {categoryDropdownOpen && (
                  <div className="seller-panel-scroll absolute top-full mt-1 inset-x-0 bg-surface border border-border-default rounded-xl shadow-lg z-20 max-h-48 overflow-y-auto py-1">
                    {categoryOptions.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setTempCategory(cat);
                          setCategoryDropdownOpen(false);
                        }}
                        className={`w-full px-4 py-2 text-right text-[13px] hover:bg-surface-subtle transition-colors ${
                          tempCategory === cat
                            ? "text-primary font-semibold bg-primary-50"
                            : "text-text-primary"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Status Filter Field (Figma Node: 44:44672) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] leading-[22px] font-normal text-text-secondary text-right">
                وضعیت
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setStatusDropdownOpen(!statusDropdownOpen);
                    setCategoryDropdownOpen(false);
                  }}
                  className="w-full h-12 border border-border-default rounded-field px-4 flex items-center justify-between text-[14px] text-text-primary bg-surface hover:border-primary/40 transition-colors"
                >
                  <span className="truncate">
                    {tempStatus === "همه"
                      ? "وضعیت: همه"
                      : `وضعیت: ${tempStatus}`}
                  </span>
                  <ChevronDownIcon
                    size={18}
                    className={`text-text-muted shrink-0 transition-transform ${
                      statusDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Status Dropdown Menu */}
                {statusDropdownOpen && (
                  <div className="seller-panel-scroll absolute top-full mt-1 inset-x-0 bg-surface border border-border-default rounded-xl shadow-lg z-20 max-h-48 overflow-y-auto py-1">
                    {statusOptions.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setTempStatus(st);
                          setStatusDropdownOpen(false);
                        }}
                        className={`w-full px-4 py-2 text-right text-[13px] hover:bg-surface-subtle transition-colors ${
                          tempStatus === st
                            ? "text-primary font-semibold bg-primary-50"
                            : "text-text-primary"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Info Alert (Figma Node: 44:44675) - Info icon on RIGHT (x=320), Text on LEFT (x=12) */}
            <div className="bg-surface-subtle rounded-xl p-3 flex items-center gap-2.5 border border-border-subtle/80 text-right">
              <HintIcon size={18} className="shrink-0 text-primary" />
              <span className="text-[12px] text-text-muted">
                برای دیدن همه کالاها، فیلترها را پاک کنید.
              </span>
            </div>

            {/* Action Buttons (Figma Node: 44:44679) - اعمال فیلترها on RIGHT (x=120), پاک کردن on LEFT (x=0) */}
            <div className="flex items-center gap-3">
              {/* اعمال فیلترها (Right in RTL) */}
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(tempCategory);
                  setSelectedStatus(tempStatus);
                  setIsFilterModalOpen(false);
                }}
                className="flex-1 h-12 bg-primary text-white rounded-lg text-[14px] [font-weight:325] hover:bg-primary/90 transition-colors flex items-center justify-center shadow-sm"
              >
                اعمال فیلترها
              </button>

              {/* پاک کردن (Left in RTL) */}
              <button
                type="button"
                onClick={() => {
                  setTempCategory("همه");
                  setTempStatus("همه");
                  setSelectedCategory("همه");
                  setSelectedStatus("همه");
                  setIsFilterModalOpen(false);
                }}
                className="w-[108px] h-12 border border-border-default rounded-lg bg-surface text-text-secondary text-[14px] [font-weight:325] hover:bg-surface-subtle transition-colors flex items-center justify-center shrink-0"
              >
                پاک کردن
              </button>
            </div>
          </div>
        </div>
      )}
      {statusProduct && <SellerProductStatusDialog product={statusProduct} onOpenChange={open => !open && setStatusProduct(null)} onSaved={() => setRevision(value => value + 1)} />}
      <ProductMetricsDialog product={metricsProduct || undefined} open={Boolean(metricsProduct)} onOpenChange={(open) => !open && setMetricsProduct(null)} />
    </div>
  );
}

export default SellerProducts;
