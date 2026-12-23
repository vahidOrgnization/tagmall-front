"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeftIcon, MessageTextIcon } from "@/icons";
import { FigmaSearchInput } from "@/components/ui/figma-inputs";
import { getSellerCatalogProducts, getSellerProducts } from "@/lib/server/actions/seller-panel";
import { getSellerProductImage } from "@/lib/client/sellerSummaryProducts";
import SellerProductThumbnail from "./SellerProductThumbnail";

function ProductCard({ product, draft, onSelect }) {
  return (
    <article className="group flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-border-default bg-surface p-4 transition-colors hover:border-primary focus-within:border-primary">
      <div className={`flex items-center gap-3 ${draft ? "min-h-26" : "min-h-24"}`}>
        <SellerProductThumbnail src={getSellerProductImage(product.image_url, { allowLocal: true })} alt={product.name} className="size-18 rounded-lg" cover />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h4 className={`line-clamp-2 text-text-primary ${draft ? "text-body" : "text-small"}`}>{product.name || "—"}</h4>
          <span className="text-small text-text-secondary">شناسه محصول: <bdi>{product.code || product.sku || "—"}</bdi></span>
          <span className="text-small text-text-muted">{product.category?.name || (typeof product.category === "string" && product.category) || "—"}</span>
        </div>
      </div>
      {!draft && product.can_list === false ? (
        <button type="button" disabled title="مجوز فروش تأییدشده لازم است" className="min-h-12 cursor-not-allowed rounded-lg bg-success-strong px-4 text-body text-text-on-primary">ثبت مجوز فروش</button>
      ) : (
        <button type="button" onClick={() => onSelect(product, Boolean(draft))} className={`min-h-11 bg-surface-muted px-4 py-3 text-text-primary transition-colors group-hover:bg-primary group-hover:text-text-on-primary group-focus-within:bg-primary group-focus-within:text-text-on-primary focus-visible:outline-2 focus-visible:outline-primary ${draft ? "rounded-lg text-body lg:min-h-12 lg:py-2" : "rounded-md text-small"}`}>
          {draft ? "ادامه و تکمیل" : "ثبت محصول"}
        </button>
      )}
    </article>
  );
}

function ProductRequestNotice() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border-default bg-surface-subtle p-4 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:p-6">
      <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-50">
          <Image src="/assets/icons/seller/search-info.svg" alt="" width={24} height={24} />
        </span>
        <div className="contents lg:flex lg:flex-col">
          <h3 className="text-body text-text-primary lg:text-h5 lg:font-normal">محصول موردنظر را پیدا نکردید؟</h3>
          <p className="w-full text-body text-text-secondary lg:w-auto lg:text-small">محصول پس از بررسی، برای تکمیل اطلاعات فروش در دسترس شما قرار می‌گیرد</p>
        </div>
      </div>
      <button type="button" disabled title="درخواست معرفی محصول در دسترس نیست" aria-label="درخواست معرفی محصول، در دسترس نیست"
        className="flex min-h-12 shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-body text-text-on-primary lg:rounded-lg">
        <MessageTextIcon size={20} />درخواست معرفی محصول
      </button>
    </div>
  );
}

export default function SellerProductSearch({ onSelect, date }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [draftCount, setDraftCount] = useState(0);
  const [draftError, setDraftError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [draftLoading, setDraftLoading] = useState(true);
  const [appliedQuery, setAppliedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [resultCount, setResultCount] = useState(0);
  const [allDraftsOpen, setAllDraftsOpen] = useState(false);
  const [loadingDrafts, setLoadingDrafts] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDrafts() {
      try {
        const response = await getSellerProducts({ listing_status: "draft", per_page: 3 });
        if (!active) return;
        if (!response.ok) return setDraftError(response.message || "دریافت پیش‌نویس‌ها انجام نشد.");
        setDrafts(response.data.products || []);
        setDraftCount(response.data.pagination?.total || 0);
      } catch {
        if (active) setDraftError("دریافت پیش‌نویس‌ها انجام نشد.");
      } finally { if (active) setDraftLoading(false); }
    }
    loadDrafts();
    return () => { active = false; };
  }, []);

  async function showAllDrafts() {
    setLoadingDrafts(true);
    try {
      const first = await getSellerProducts({ listing_status: "draft", per_page: 100, page: 1 });
      if (!first.ok) return setDraftError(first.message || "دریافت پیش‌نویس‌ها انجام نشد.");
      const products = [...(first.data.products || [])];
      for (let page = 2; page <= (first.data.pagination?.last_page || 1); page++) {
        const response = await getSellerProducts({ listing_status: "draft", per_page: 100, page });
        if (!response.ok) return setDraftError(response.message || "دریافت پیش‌نویس‌ها انجام نشد.");
        products.push(...(response.data.products || []));
      }
      setDrafts(products);
      setDraftError("");
      setAllDraftsOpen(true);
    } catch { setDraftError("دریافت پیش‌نویس‌ها انجام نشد."); }
    finally { setLoadingDrafts(false); }
  }

  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    if (!query.trim()) return setError("نام یا شناسه محصول را وارد کنید.");
    setLoading(true);
    setError("");
    try {
      const response = await getSellerCatalogProducts({ search: query.trim(), per_page: 20, page: 1 });
      if (!response.ok) {
        setResults(null);
        setError(response.message || "جست‌وجوی محصول انجام نشد.");
      } else {
        setResults(response.data.products || []);
        setAppliedQuery(query.trim());
        setPage(1);
        setLastPage(response.data.pagination?.last_page || 1);
        setResultCount(response.data.pagination?.total ?? response.data.products?.length ?? 0);
      }
    } catch {
      setResults(null);
      setError("جست‌وجوی محصول انجام نشد.");
    } finally { setLoading(false); }
  }

  async function loadMore() {
    if (loading || page >= lastPage) return;
    setLoading(true);
    setError("");
    try {
      const response = await getSellerCatalogProducts({ search: appliedQuery, per_page: 20, page: page + 1 });
      if (!response.ok) return setError(response.message || "دریافت نتایج بیشتر انجام نشد.");
      setResults(previous => [...(previous || []), ...(response.data.products || [])]);
      setPage(page + 1);
    } catch { setError("دریافت نتایج بیشتر انجام نشد."); }
    finally { setLoading(false); }
  }

  return (
    <section className="flex w-full flex-col gap-6 text-right lg:rounded-card lg:bg-surface lg:p-6">
      <header className="flex flex-col gap-1 lg:hidden">
        <h1 className="text-mobile-h4 font-medium text-text-primary">انتخاب یا معرفی محصول</h1>
        {date && <p className="text-mobile-caption text-text-muted">{date}</p>}
      </header>
      <div className={`flex flex-col gap-4 ${results !== null && !results.length ? "lg:gap-16" : ""}`}>
        <div className="flex flex-col gap-3 rounded-xl bg-surface p-4 lg:gap-4 lg:rounded-none lg:bg-transparent lg:p-0">
        <div className="flex items-center gap-2 lg:gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary"><Image src="/assets/icons/seller/box-front-search.svg" alt="" width={24} height={24} /></span>
          <h2 className="text-small text-text-primary lg:text-body">جست‌وجوی محصول</h2>
        </div>
        <div className="hidden h-px bg-surface-muted lg:block" />
        <form onSubmit={submit} className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <FigmaSearchInput required value={query} placeholder="محصول، شناسه محصول" onChange={event => setQuery(event.target.value)} onClear={() => { setResults(null); setError(""); setAppliedQuery(""); setPage(1); setLastPage(1); }} aria-label="جست‌وجوی محصول" className="w-full rounded-lg border-border-default bg-surface-subtle focus-within:border-primary lg:h-12 lg:flex-1" />
          <button type="submit" disabled={loading} className={`min-h-12 rounded-lg px-4 text-small disabled:cursor-not-allowed lg:px-3 lg:py-3 lg:text-body ${results === null ? "bg-primary text-text-on-primary hover:bg-primary-600" : "bg-surface-subtle text-text-muted hover:bg-surface-muted hover:text-text-primary"}`}>{loading ? "در حال جست‌وجو..." : "جست‌وجو"}</button>
        </form>
        {error && <p role="alert" className="text-small text-error">{error}</p>}
        </div>
      {results !== null && <div className="flex flex-col gap-4">
          {results.length ? <>
            <div className="flex items-center justify-between"><h3 className="text-body text-text-primary">نتایج جست‌وجو</h3><span className="text-small text-text-secondary">{resultCount.toLocaleString("fa-IR")} نتیجه</span></div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">{results.map(product => <ProductCard key={product.id} product={product} onSelect={onSelect} />)}</div>
            {page < lastPage && <button type="button" disabled={loading} onClick={loadMore} className="min-h-12 self-center rounded-xl border border-border-default px-6 text-body text-primary">نمایش نتایج بیشتر</button>}
          </> : <div role="status" className="flex flex-col items-center gap-4 text-center">
            <Image src="/assets/images/seller/new-product/search_empty.svg" alt="" width={145} height={108} />
            <p className="text-small text-text-muted">موردی مرتبط با جست و جوی شما یافت نشد!</p>
          </div>}
      </div>}
      {results !== null && <ProductRequestNotice />}
      </div>
      <section className="flex flex-col gap-3 lg:gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-50"><Image src="/assets/icons/seller/receipt-pen.svg" alt="" width={24} height={24} /></span><h3 className="text-body text-text-primary">محصولات پیش نویس شده</h3></div>
          {draftCount > 3 && <button type="button" disabled={loadingDrafts} onClick={allDraftsOpen ? () => setAllDraftsOpen(false) : showAllDrafts} className="flex min-h-11 items-center gap-1 text-caption text-primary">{allDraftsOpen ? "نمایش کمتر" : "مشاهده همه"} <ChevronLeftIcon size={18} /></button>}
        </div>
        {draftLoading ? <div role="status" aria-label="در حال دریافت پیش‌نویس‌ها" className="grid grid-cols-1 gap-4 lg:grid-cols-3">{[1, 2, 3].map(key => <div key={key} className="min-h-44 animate-pulse rounded-xl bg-surface-muted" />)}</div> : draftError ? <p role="alert" className="text-small text-error">{draftError}</p> : drafts.length ? <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">{(allDraftsOpen ? drafts : drafts.slice(0, 3)).map(product => <ProductCard key={product.id} product={product} draft onSelect={onSelect} />)}</div> : <div className="flex flex-col items-center gap-3 text-center"><div className="relative h-36 w-44"><Image src="/assets/images/seller/new-product/empty_drafts.png" alt="" fill sizes="176px" className="object-contain" /></div><p className="text-small text-text-muted">محصولات پیش نویس شده وجود ندارد</p></div>}
      </section>
    </section>
  );
}
