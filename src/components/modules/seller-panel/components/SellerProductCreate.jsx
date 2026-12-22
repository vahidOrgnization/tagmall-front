"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { formatPrice, toEnglishNumber } from "@/lib/client/utils";
import { attachSellerInventory, getSellerStores, updateSellerInventories } from "@/lib/server/actions/seller-panel";
import { getSellerProductImage } from "@/lib/client/sellerSummaryProducts";
import SellerProductThumbnail from "./SellerProductThumbnail";
import { FigmaCheckbox, FigmaRadio } from "@/components/ui/figma-inputs";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  MessageTextIcon,
  TrashIcon,
  PlusIcon,
  CheckCircleIcon,
  HintIcon,
} from "@/icons";

const SEARCH_RESULTS = [
  {
    id: 1,
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
    buttonType: "outline",
    buttonText: "ثبت محصول",
  },
  {
    id: 2,
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
    buttonType: "primary",
    buttonText: "ثبت محصول",
  },
  {
    id: 3,
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
    buttonType: "outline",
    buttonText: "ثبت محصول",
  },
  {
    id: 4,
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
    buttonType: "teal",
    buttonText: "ثبت مجوز فروش",
  },
  {
    id: 5,
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
    buttonType: "outline",
    buttonText: "ثبت محصول",
  },
  {
    id: 6,
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
    buttonType: "outline",
    buttonText: "ثبت محصول",
  },
];

const DRAFT_PRODUCTS = [
  {
    id: "draft-1",
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
  },
  {
    id: "draft-2",
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
  },
  {
    id: "draft-3",
    title: "گوشی موبایل سامسونگ Galaxy S24 Ultra",
    code: "شناسه محصول: SM-S928B/DS",
    category: "گوشی موبایل",
    image: "/assets/images/seller/new-product/s24_ultra.png",
  },
];

function SellerProductCreate({ detail = false, product, productStatus = "فعال", onChangeStatus, variant, onVariantChange, locked = false, onSaved }) {
  const session = useSellerSession();
  // Phase 1: 'search' (Figma Node: 44:45285) vs Phase 2: 'configure' (Figma Node: 44:45502)
  const [activeStep, setActiveStep] = useState(detail ? "configure" : "search");

  // Search state
  const [searchQuery, setSearchQuery] = useState("گوشی موبایل سامسونگ Galaxy S24 Ultra");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [draftsOpen, setDraftsOpen] = useState(false);
  const results = SEARCH_RESULTS.filter((item) =>
    `${item.title} ${item.code} ${item.category}`.toLowerCase().includes(appliedSearch.trim().toLowerCase()),
  );

  // Configure Form State (Screen 2)
  const [selectedProduct, setSelectedProduct] = useState(() => product ? {
    ...product, image: getSellerProductImage(variant?.image_url, { allowLocal: true }) || product.image, code: `شناسه محصول: ${product.code}`,
  } : SEARCH_RESULTS[1]);
  const RadioInput = detail ? FigmaRadio : "input";
  const CheckboxInput = detail ? FigmaCheckbox : "input";
  const inventory = variant?.inventories[0];
  const capacityPattern = /ظرفیت|حافظه|capacity|storage/i;
  const colorPattern = /رنگ|color/i;
  const attribute = (pattern, item = variant) => item?.attributes?.find(value => pattern.test(value.name || ""))?.value || "—";
  const variantChoices = detail ? product.variants.filter(item => item.inventories.length > 0) : [];
  const capacityOptions = [...new Set(variantChoices.map(item => attribute(capacityPattern, item)))];
  const colorOptions = [...new Set(variantChoices.map(item => attribute(colorPattern, item)))];
  function selectVariant(pattern, value) {
    const otherPattern = pattern === capacityPattern ? colorPattern : capacityPattern;
    const matches = variantChoices.filter(item => attribute(pattern, item) === value);
    const next = matches.find(item => attribute(otherPattern, item) === attribute(otherPattern)) || matches[0];
    if (next) onVariantChange(next.id);
  }
  const [saving, setSaving] = useState(false);
  const [shippingMethod, setShippingMethod] = useState(String(inventory?.shipping_method_id ?? ""));
  const [pickupPreparation, setPickupPreparation] = useState(inventory?.pickup_preparation_days ?? 1);
  const [shippingPreparation, setShippingPreparation] = useState(inventory?.shipping_preparation_days ?? 1);
  const [capacity, setCapacity] = useState(detail ? attribute(capacityPattern) : "۲۵۶ گیگابایت");
  const [color, setColor] = useState(detail ? attribute(colorPattern) : "زرد تیتانیوم");
  const [warranty, setWarranty] = useState(detail ? (inventory?.warranty_title || "") : "۲ ساله آونگ");
  const [authenticity, setAuthenticity] = useState(detail && inventory?.authenticity === "non_original" ? "غیر اصل" : "اصل");

  // Pricing State
  const [pricingType, setPricingType] = useState(detail ? ({ fixed_rate: "regulatory", mrp_rate: "printed" }[inventory?.pricing_type] || "free") : "free");
  const [sellingPrice, setSellingPrice] = useState(detail ? formatPrice(Number(inventory?.unit_price || 0) / 10) : "۸۹٬۵۰۰٬۰۰۰");

  // Branches Stock State
  const [branches, setBranches] = useState(detail ? variant.inventories.map(item => ({ id: item.id, name: item.store_name, storeId: item.store_id, stock: String(item.available_quantity), reserved: item.reserved_quantity })) : [
    { id: 1, name: "تهران مرکزی", stock: "۳" },
    { id: 2, name: "تهران ونک", stock: "۲" },
  ]);
  const [branchDialogOpen, setBranchDialogOpen] = useState(false);
  const [availableStores, setAvailableStores] = useState([]);
  const [branchName, setBranchName] = useState("");
  const [branchPostalCode, setBranchPostalCode] = useState("");

  // Delivery & Sale Method State
  const [saleMethod, setSaleMethod] = useState(detail ? inventory?.sale_mode : "in_person");
  const [inPersonCommitment, setInPersonCommitment] = useState(detail ? variant.inventories.every(item => item.pickup_commitment) : true);
  const [onlineCommitment, setOnlineCommitment] = useState(detail ? variant.inventories.every(item => item.shipping_commitment) : true);

  async function saveDetail() {
    if (locked || saving) return;
    const number = value => Number(toEnglishNumber(String(value)).replace(/[٬,]/g, ""));
    const price = number(sellingPrice);
    if (!sellingPrice.trim() || !Number.isFinite(price) || price < 0 ||
        branches.some(branch => !String(branch.stock).trim() || !Number.isSafeInteger(number(branch.stock)) || number(branch.stock) < 0)) {
      return toast.error("قیمت و موجودی معتبر وارد کنید.");
    }
    const pricing = { free: "free", printed: "mrp_rate", regulatory: "fixed_rate" }[pricingType];
    const originalPricing = inventory.pricing_type;
    const fields = {};
    if (price * 10 !== Number(inventory.unit_price)) fields.unit_price = price * 10;
    if (pricing !== originalPricing) fields.pricing_type = pricing;
    if (warranty !== (inventory.warranty_title || "")) fields.warranty_title = warranty || null;
    const original = authenticity === "اصل" ? "original" : "non_original";
    if (original !== inventory.authenticity) fields.authenticity = original;
    if (saleMethod !== inventory.sale_mode) fields.sale_mode = saleMethod;
    if (shippingMethod !== String(inventory.shipping_method_id ?? "")) fields.shipping_method_id = shippingMethod ? Number(shippingMethod) : null;
    if (saleMethod !== "online") {
      if (Number(pickupPreparation) !== Number(inventory.pickup_preparation_days)) fields.pickup_preparation_days = Number(pickupPreparation);
      fields.pickup_commitment = inPersonCommitment;
    }
    if (saleMethod !== "in_person") {
      if (Number(shippingPreparation) !== Number(inventory.shipping_preparation_days)) fields.shipping_preparation_days = Number(shippingPreparation);
      fields.shipping_commitment = onlineCommitment;
    }
    if ((saleMethod !== "online" && !inPersonCommitment) || (saleMethod !== "in_person" && !onlineCommitment)) {
      return toast.error("تعهدات تحویل را تأیید کنید.");
    }
    setSaving(true);
    try {
      const result = await updateSellerInventories(branches.map(branch => ({
        id: branch.id, available_quantity: number(branch.stock), ...fields,
      })));
      if (!result.ok) return toast.error(result.message || "ذخیره تغییرات انجام نشد.");
      toast.success("تغییرات ذخیره شد.");
      onSaved();
    } finally { setSaving(false); }
  }

  const handleSelectProduct = (product) => {
    setDraftsOpen(false);
    setSelectedProduct(product);
    setActiveStep("configure");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddBranch = async () => {
    if (detail) {
      const result = await getSellerStores();
      if (!result.ok) return toast.error(result.message || "دریافت شعب ناموفق بود.");
      setAvailableStores(result.data.stores.filter(store => !branches.some(branch => branch.storeId === store.id)));
    }
    setBranchName("");
    setBranchPostalCode("");
    setBranchDialogOpen(true);
  };

  const submitBranch = async (event) => {
    event.preventDefault();
    if (detail) {
      setSaving(true);
      try {
        const result = await attachSellerInventory({ source_inventory_id: inventory.id, store_id: Number(branchName) });
        if (!result.ok) return toast.error(result.message || "افزودن شعبه ناموفق بود.");
        const item = result.data.inventory;
        setBranches(previous => [...previous, { id: item.id, name: item.store_name, storeId: item.store_id, stock: String(item.available_quantity), reserved: item.reserved_quantity }]);
        setBranchDialogOpen(false);
        toast.success("شعبه اضافه شد.");
      } finally { setSaving(false); }
      return;
    }
    if (!branchName.trim() || !/^\d{10}$/.test(toEnglishNumber(branchPostalCode).trim())) {
      toast.error("نام شعبه و کد پستی ۱۰ رقمی را وارد کنید.");
      return;
    }
    setBranches((previous) => [...previous, {
      id: Date.now(), name: branchName.trim(), postalCode: branchPostalCode, stock: "۰",
    }]);
    setBranchDialogOpen(false);
  };

  const handleRemoveBranch = (id) => {
    if (branches.length > 1) {
      setBranches((prev) => prev.filter((b) => b.id !== id));
    }
  };

  return (
    <div
      className={detail ? "w-full flex flex-col gap-3 select-text" : "w-full flex-1 flex flex-col px-4 sm:px-6 lg:px-10 py-6 lg:py-10 pb-24 lg:pb-12 max-w-[1440px] mx-auto gap-6 select-text"}
      dir="rtl"
    >
      {/* Top Header Bar (Desktop - Figma Node: 44:45287) */}
      {!detail && <header className="hidden lg:flex items-center justify-between">
        <div className="flex flex-col gap-1 text-right">
          <h1 className="text-[22px] leading-[30px] [font-weight:450] text-text-primary">
            پنل فروشگاه تگ مال
          </h1>
          <p className="text-[12px] leading-[18px] text-text-muted">
            {session?.summary?.server_time?.jalali_formatted}
          </p>
        </div>

      </header>}

      {/* ========================================================================= */}
      {/* SCREEN 1: Search & Select Product (Figma Node: 44:45285) */}
      {/* ========================================================================= */}
      {activeStep === "search" && (
        <div className="w-full bg-surface rounded-card p-6 lg:p-[28px] flex flex-col gap-4">
          {/* Section 1: Search Header & Input */}
          <div className="flex flex-col text-right">
            {/* CardHeader (1004x44 @ 0,0 in Figma) */}
            <div className="flex items-center justify-start gap-3">
              {/* Icon 44x44 on RIGHT in RTL (Figma: Frame 44x44 @ 960,0) */}
              <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
                <Image src="/assets/icons/seller/box-front-search.svg" alt="" width={24} height={24} />
              </div>

              {/* Title on the LEFT of Icon in RTL (Figma: TEXT @ 813,9) */}
              <h2 className="text-[16px] leading-[26px] [font-weight:325] text-text-primary">
                جست‌وجوی محصول
              </h2>
            </div>

            {/* Figma Line Divider (1004x0 @ 0,60 stroke:#f3f4f6) */}
            <div className="w-full h-px bg-surface-muted mt-4 mb-4" />

            {/* SearchRow: Input on Right, Button on Left in RTL */}
            <form className="flex items-center gap-3 w-full" onSubmit={(event) => {
              event.preventDefault();
              setAppliedSearch(searchQuery);
            }}>
              {/* SearchBarContainer (Figma: 903x50 @ 101,0 r:16 fill:#f9fafb) */}
              <div className="relative flex-1">
                <input
                  type="text"
                  aria-label="جست‌وجوی محصول"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="نام محصول، برند یا شناسه کالا را وارد کنید..."
                  className="w-full h-[50px] rounded-xl bg-surface-subtle border border-surface-subtle px-4 text-right text-[14px] text-text-primary placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 focus:border-primary/40 focus:bg-surface transition-colors"
                  dir="rtl"
                />
              </div>

              {/* Search Button on far left (Figma: Frame 89x50 @ 0,0 r:12 fill:#f9fafb) */}
              <button
                type="submit"
                className="w-[89px] h-[50px] rounded-xl bg-surface-subtle text-text-muted text-[16px] [font-weight:325] hover:bg-primary-50 hover:text-primary transition-colors shrink-0 flex items-center justify-center cursor-pointer"
              >
                جست‌وجو
              </button>
            </form>
          </div>

          {/* Section 2: Search Results Grid (6 Results) */}
          <div className="flex flex-col gap-4">
            {/* ResultsHeader (Figma: 1004x26) */}
            <div className="flex items-center justify-between">
              {/* Right: نتایج جست‌وجو (size 16, weight 325, #1a1a2e) */}
              <h3 className="text-[16px] [font-weight:325] text-text-primary">نتایج جست‌وجو</h3>

              {/* Left: ۶ نتیجه (size 14, weight 325, #4a4a68) */}
              <span className="text-[14px] text-text-secondary">{results.length.toLocaleString("fa-IR")} نتیجه</span>
            </div>

            {/* ResultsGrid (Figma: 3 columns, 2 rows, gap 16px) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((product) => {
                const isSelectedBorder = product.buttonType === "primary";
                return (
                  <div
                    key={product.id}
                    className={`bg-surface rounded-2xl p-4 border flex flex-col justify-between gap-3 min-h-[190px] transition-colors ${
                      isSelectedBorder
                        ? "border-primary"
                        : "border-border-default hover:border-primary/40"
                    }`}
                  >
                    {/* Top info row: Image on RIGHT in RTL, Text on LEFT */}
                    <div className="flex items-start gap-3 min-h-[96px] text-right">
                      {/* Image on Right in RTL (Figma: Rectangle 72x72 @ 220,12 r:12) */}
                      <div className="relative w-[72px] h-[72px] rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                        <Image
                          src={product.image}
                          alt={product.title}
                          fill
                          sizes="72px"
                          className="object-contain"
                        />
                      </div>

                      {/* Text on Left (Figma: Frame 208x96 @ 0,0) */}
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <h4 className="text-[14px] leading-[22px] [font-weight:325] text-text-primary line-clamp-2">
                          {product.title}
                        </h4>
                        <span className="text-[14px] text-text-secondary [font-weight:325]">
                          {product.code}
                        </span>
                        <span className="text-[14px] text-text-muted [font-weight:325]">
                          {product.category}
                        </span>
                      </div>
                    </div>

                    {/* Bottom Action Button */}
                    {product.buttonType === "primary" ? (
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(product)}
                        className="w-full h-[46px] rounded-lg bg-primary text-white text-small [font-weight:325] max-lg:text-body max-lg:leading-[22px] max-lg:[font-weight:325] hover:bg-primary-600 transition-colors cursor-pointer"
                      >
                        {product.buttonText}
                      </button>
                    ) : product.buttonType === "teal" ? (
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(product)}
                        className="w-full h-[50px] rounded-xl bg-success-strong text-white text-small [font-weight:325] max-lg:text-body max-lg:leading-[22px] max-lg:[font-weight:325] hover:bg-success transition-colors cursor-pointer"
                      >
                        {product.buttonText}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(product)}
                        className="w-full h-[46px] rounded-lg bg-surface-muted text-text-secondary text-small [font-weight:325] max-lg:text-body max-lg:leading-[22px] max-lg:[font-weight:325] hover:bg-border-default hover:text-text-primary transition-colors cursor-pointer"
                      >
                        {product.buttonText}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {!results.length && <p role="status" className="text-small text-text-muted">محصولی با این مشخصات پیدا نشد.</p>}

            {/* NoResultState Banner (Figma: 1004x110 @ 0,520 r:16 fill:#f9fafb stroke:#e5e7eb p:24) */}
            <div className="rounded-2xl bg-surface-subtle border border-dashed border-border-default p-6 min-h-[110px] flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Right block: Icon + Texts */}
              <div className="flex items-center gap-3 text-right">
                {/* Icon 44x44 on RIGHT (Figma: Frame 44x44 r:12 fill:#eeeff6) */}
                <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
                  <Image src="/assets/icons/seller/search-info.svg" alt="" width={24} height={24} />
                </div>

                <div className="flex flex-col">
                  <span className="text-[18px] leading-[28px] [font-weight:325] max-lg:text-body max-lg:[font-weight:325] text-text-primary">
                    محصول موردنظر را پیدا نکردید؟
                  </span>
                  <span className="text-[14px] leading-6 lg:leading-[22px] [font-weight:325] text-text-secondary col-span-2 lg:col-auto">
                    محصول پس از بررسی، برای تکمیل اطلاعات فروش در دسترس شما قرار می‌گیرد
                  </span>
                </div>
              </div>

              {/* Left block: Action Button (Figma: Frame 252x50 r:12 fill:#3d3183) */}
              <button
                type="button"
                className="h-[50px] px-6 rounded-xl bg-primary text-white text-[16px] [font-weight:325] flex items-center gap-2 hover:bg-primary-600 transition-colors shrink-0 cursor-pointer"
              >
                <MessageTextIcon size={24} />
                <span>درخواست معرفی محصول</span>
              </button>
            </div>
          </div>

          {/* Section 4: Drafts Section (Figma: 1004x258 @ 28,758) */}
          <div className="flex flex-col gap-4 mt-2">
            {/* Drafts Header */}
            <div className="flex items-center justify-between">
              {/* Right: Icon 44x44 + "محصولات پیش نویس شده" (size 16, #1a1a2e) */}
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
                  <Image src="/assets/icons/seller/receipt-pen.svg" alt="" width={24} height={24} />
                </div>
                <h3 className="text-[16px] [font-weight:325] text-text-primary">محصولات پیش نویس شده</h3>
              </div>

              {/* The view-all action uses the primary link color. */}
              <button
                type="button"
                onClick={() => setDraftsOpen(true)}
                className="min-h-11 text-[12px] text-text-primary hover:text-primary transition-colors flex items-center gap-1 select-none cursor-pointer"
              >
                <span className="translate-y-0.5">مشاهده همه</span>
                <ChevronLeftIcon size={18} />
              </button>
            </div>

            {/* Draft Cards */}
            {DRAFT_PRODUCTS.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {DRAFT_PRODUCTS.map((draft) => (
                  <div
                    key={draft.id}
                    className="bg-surface rounded-2xl p-4 border border-border-default flex flex-col md:flex-row lg:flex-col md:items-center lg:items-stretch justify-between gap-4 min-h-[198px] md:min-h-[104px] lg:min-h-[198px]"
                  >
                    <div className="flex items-start md:items-center lg:items-start gap-3 text-right md:flex-1 min-w-0">
                      {/* Image 72x72 on Right */}
                      <div className="relative w-[72px] h-[72px] rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                        <Image
                          src={draft.image}
                          alt={draft.title}
                          fill
                          sizes="72px"
                          className="object-contain"
                        />
                      </div>

                      {/* Text on Left */}
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <h4 className="text-[16px] leading-[26px] [font-weight:325] text-text-primary line-clamp-2">
                          {draft.title}
                        </h4>
                        <span className="text-[14px] text-text-secondary [font-weight:325]">
                          {draft.code}
                        </span>
                        <span className="text-[14px] text-text-muted [font-weight:325]">
                          {draft.category}
                        </span>
                      </div>
                    </div>

                    {/* Button (Figma: Frame 292x46 r:12 fill:#f3f4f6 text:#1a1a2e size 16) */}
                    <button
                      type="button"
                      onClick={() => handleSelectProduct(draft)}
                      className="w-full md:w-40 lg:w-full h-[46px] rounded-xl bg-surface-muted text-text-primary text-[16px] [font-weight:325] hover:bg-border-default transition-colors cursor-pointer shrink-0"
                    >
                      ادامه و تکمیل
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Empty Drafts State (Figma Node: 44:45374) */}
            {DRAFT_PRODUCTS.length === 0 && <><div className="flex items-center gap-3 mt-2">
              <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                <Image src="/assets/icons/seller/receipt-pen.svg" alt="" width={24} height={24} />
              </div>
              <h3 className="text-[16px] [font-weight:325] text-text-primary">محصولات پیش نویس شده</h3>
            </div></>}
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <div className="relative w-44 h-36">
                <Image
                  src="/assets/images/seller/new-product/empty_drafts.png"
                  alt="محصولات پیش‌نویس شده وجود ندارد"
                  fill
                  loading="eager"
                  sizes="176px"
                  className="object-contain"
                />
              </div>
              <p className="text-[14px] text-text-muted [font-weight:325]">
                محصولات پیش نویس شده وجود ندارد
              </p>
            </div>
          </div>
        </div>
      )}

      <Dialog open={draftsOpen} onOpenChange={setDraftsOpen}>
        <DialogContent dir="rtl" overlayClassName="theme-new yekan-bakh-ui" className="theme-new yekan-bakh-ui bg-surface">
          <DialogHeader>
            <DialogTitle>محصولات پیش‌نویس شده</DialogTitle>
            <DialogDescription>پیش‌نویس موردنظر را برای ادامه انتخاب کنید.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {DRAFT_PRODUCTS.map((draft) => (
              <button key={draft.id} type="button" onClick={() => handleSelectProduct(draft)} className="rounded-lg border border-border-default p-3 text-right text-small hover:bg-surface-subtle">
                {draft.title} · {draft.code}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* SCREEN 2: Configure & Submit Product (Figma Node: 44:45502) */}
      {/* ========================================================================= */}
      {activeStep === "configure" && (
        <div className={detail ? "w-full flex flex-col gap-4 lg:gap-3 text-right" : "w-full flex flex-col gap-6 text-right"}>
          {/* ===================================================================== */}
          {/* Section 1: Product and authenticity (Figma: 1060x665 r:20 fill:#ffffff p:28) */}
          {/* ===================================================================== */}
          <section className={detail ? "bg-surface rounded-xl lg:rounded-card p-4 lg:p-7 flex flex-col gap-4 lg:gap-5" : "bg-surface rounded-card p-6 lg:p-[28px] border border-border-default/60 flex flex-col gap-6 shadow-xs"}>
            {/* CardHeader (Figma: 1004x40) */}
            <div className={detail ? "flex min-h-10 items-center justify-between lg:h-[50px]" : "flex items-center justify-between"}>
              {/* Right: Icon 40x40 + "محصول انتخاب‌شده" (size 18, #1a1a2e) */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary flex items-center justify-center shrink-0">
                  {detail ? <Image src="/assets/images/seller/products/figma/product-heading.svg" alt="" width={20} height={20} /> : <CheckCircleIcon size={20} />}
                </div>
                <h2 className="text-[18px] leading-[26px] [font-weight:600] text-text-primary lg:leading-[28px] lg:[font-weight:325]">{detail ? "محصول" : "محصول انتخاب‌شده"}</h2>
              </div>

              {/* Left: Change / Re-search Link */}
              {detail ? <span className="text-[12px] leading-[22px] [font-weight:325] text-text-muted lg:px-3 lg:text-[16px] lg:leading-[26px]">آخرین به‌روزرسانی: {product.updated_at ? new Date(product.updated_at).toLocaleDateString("fa-IR") : "—"}</span> : <button
                type="button"
                onClick={() => setActiveStep("search")}
                className="text-[13px] text-primary hover:underline [font-weight:325] cursor-pointer"
              >
                تغییر یا جست‌وجوی مجدد محصول
              </button>}
            </div>

            {/* Selected product card (Figma: 1004x120 r:16 fill:#ffffff stroke:#e5e7eb p:24) */}
            <div className={detail ? "rounded-lg lg:rounded-xl border border-border-default p-3 lg:p-6 flex items-center justify-between bg-surface" : "rounded-2xl border border-border-default p-6 flex items-center justify-between bg-surface"}>
              <div className="flex min-w-0 items-center gap-3">
                {/* Image 72x72 on Right (Figma: Rectangle 72x72 @ 884,0 r:12) */}
                <SellerProductThumbnail src={selectedProduct.image} alt={selectedProduct.title} className="size-18 rounded-xl" sizes="72px" />

                {/* Text Block (Figma: Frame 872x70) */}
                <div className={detail ? "contents lg:flex lg:flex-col lg:gap-1" : "flex flex-col gap-1 text-right"}>
                  <h3 className="text-[14px] [font-weight:325] text-text-primary leading-snug">
                    {selectedProduct.title}
                  </h3>
                  <span className="text-[13px] leading-5 lg:text-[14px] lg:leading-[22px] text-text-secondary [font-weight:325]">
                    شناسه محصول: <bdi dir="ltr" className="inline-block whitespace-nowrap">{selectedProduct.code.split(": ")[1]}</bdi>
                  </span>
                </div>
              </div>
              {detail && <span className={`hidden h-12 items-center justify-center rounded-lg px-2.5 text-[16px] leading-[26px] [font-weight:325] lg:inline-flex ${productStatus === "فعال" ? "bg-success-strong/10 text-success-strong" : "bg-error-light text-error"}`}>وضعیت محصول: {productStatus}</span>}
            </div>
            {detail && <span className={`flex h-10 items-center justify-center rounded-lg px-2.5 text-center text-[12px] leading-4 [font-weight:325] lg:hidden ${productStatus === "فعال" ? "bg-success-strong/10 text-success-strong" : "bg-error-light text-error"}`}>وضعیت محصول: {productStatus}</span>}

            {/* Section Divider (Figma: Section divider 1004x1 fill:#f3f4f6) */}
            <div className="w-full h-px bg-surface-muted" />

            {/* STEP 1: انتخاب تنوع محصول (Figma: Section heading 1004x54) */}
            <div className="flex flex-col gap-5">
              <div className={detail ? "grid grid-cols-[40px_1fr] items-center gap-x-3 gap-y-2 lg:flex lg:gap-3" : "flex items-center justify-start gap-3"}>
                {/* Section marker 40x40 with "۱" (Figma: r:12 fill:#eeeff6 text:#3d3183 size 16) */}
                <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary font-medium text-[16px] flex items-center justify-center shrink-0">
                  ۱
                </div>

                <div className="flex flex-col gap-1 text-right">
                  <h3 className="text-[18px] leading-[26px] [font-weight:600] text-text-primary lg:leading-[28px] lg:[font-weight:325]">
                    {detail ? "تنوع محصول" : "انتخاب تنوع محصول"}
                  </h3>
                  <span className="text-[14px] leading-6 lg:leading-[22px] [font-weight:325] text-text-secondary col-span-2 lg:col-auto">
                    اطلاعات این بخش برای خریدار نمایش داده می‌شود. انتخاب اصالت الزامی است.
                  </span>
                </div>
              </div>

              {/* Form Grid: 4 fields (Figma: Variation fields + Product declarations) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 lg:gap-y-5">
                {/* 1. Capacity (Figma: Capacity field @ 514,0 on RIGHT in RTL) */}
                <div className={detail ? "order-2 flex flex-col gap-2 sm:order-none" : "flex flex-col gap-2"}>
                  <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">ظرفیت</label>
                  <div className="relative">
                    <select
                      disabled={detail && capacityOptions.length < 2}
                      aria-label="ظرفیت"
                      value={capacity}
                      onChange={(e) => detail ? selectVariant(capacityPattern, e.target.value) : setCapacity(e.target.value)}
                      className="w-full h-12 rounded-lg border border-border-default px-4 text-[16px] leading-[26px] [font-weight:325] bg-surface text-text-primary appearance-none cursor-pointer focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                      dir="rtl"
                    >
                      {detail && capacityOptions.map(value => <option key={value} value={value}>{value}</option>)}
                      <option hidden={detail} value="۲۵۶ گیگابایت">۲۵۶ گیگابایت</option>
                      <option hidden={detail} value="۵۱۲ گیگابایت">۵۱۲ گیگابایت</option>
                      <option hidden={detail} value="۱ ترابایت">۱ ترابایت</option>
                    </select>
                    <ChevronDownIcon
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-text-primary pointer-events-none"
                    />
                  </div>
                </div>

                {/* 2. Color (Figma: Color field @ 0,0 on LEFT in RTL) */}
                <div className={detail ? "order-1 flex flex-col gap-2 sm:order-none" : "flex flex-col gap-2"}>
                  <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">رنگ</label>
                  <div className="relative">
                    <select
                      disabled={detail && colorOptions.length < 2}
                      aria-label="رنگ"
                      value={color}
                      onChange={(e) => detail ? selectVariant(colorPattern, e.target.value) : setColor(e.target.value)}
                      className="w-full h-12 rounded-lg border border-border-default px-4 text-[16px] leading-[26px] [font-weight:325] bg-surface text-text-primary appearance-none cursor-pointer focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                      dir="rtl"
                    >
                      {detail && colorOptions.map(value => <option key={value} value={value}>{value}</option>)}
                      <option hidden={detail} value="زرد تیتانیوم">زرد تیتانیوم</option>
                      <option hidden={detail} value="مشکی ذغالی">مشکی ذغالی</option>
                      <option hidden={detail} value="خاکستری تیتانیوم">خاکستری تیتانیوم</option>
                    </select>
                    <ChevronDownIcon
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-text-primary pointer-events-none"
                    />
                  </div>
                </div>

                {/* 3. Warranty (Figma: Form field Warranty @ 514,0 on RIGHT in RTL) */}
                <div className={detail ? "order-3 flex flex-col gap-2 sm:order-none" : "flex flex-col gap-2"}>
                  <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">گارانتی</label>
                  <div className="relative">
                    {detail ? <input aria-label="گارانتی" value={warranty} onChange={event => setWarranty(event.target.value)} className="w-full h-12 rounded-lg border border-border-default pr-4 pl-10 bg-surface text-[16px] leading-[26px] [font-weight:325]" /> : <select
                      aria-label="گارانتی"
                      value={warranty}
                      onChange={(e) => setWarranty(e.target.value)}
                      className="w-full h-12 rounded-lg border border-border-default px-4 text-[16px] leading-[26px] [font-weight:325] bg-surface text-text-primary appearance-none cursor-pointer focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                      dir="rtl"
                    >
                      <option value="۲ ساله آونگ">۲ ساله آونگ</option>
                      <option value="۱۸ماهه شرکت آوای پارس">۱۸ماهه شرکت آوای پارس</option>
                      <option value="گارانتی شرکتی">گارانتی شرکتی</option>
                    </select>}
                    <ChevronDownIcon
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-text-primary pointer-events-none"
                    />
                  </div>
                </div>

                {/* 4. Authenticity (Figma: Authenticity @ 0,0 on LEFT in RTL) */}
                <div className={detail ? "order-4 flex flex-col gap-2 sm:order-none" : "flex flex-col gap-2"}>
                  <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">
                    اصالت کالا (الزامی)
                  </label>
                  <div className={detail ? "flex items-center justify-start gap-6 h-12" : "flex items-center justify-end gap-6 h-12 px-4 rounded-xl border border-border-default bg-surface"}>
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <span className="text-[14px] text-text-primary">غیر اصل</span>
                      <RadioInput
                        type="radio"
                        name="authenticity"
                        value="غیر اصل"
                        checked={authenticity === "غیر اصل"}
                        onChange={() => setAuthenticity("غیر اصل")}
                        className={detail ? "cursor-pointer" : "accent-primary w-4 h-4 cursor-pointer"}
                      />
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <span className="text-[14px] text-text-primary">اصل</span>
                      <RadioInput
                        type="radio"
                        name="authenticity"
                        value="اصل"
                        checked={authenticity === "اصل"}
                        onChange={() => setAuthenticity("اصل")}
                        className={detail ? "cursor-pointer" : "accent-primary w-4 h-4 cursor-pointer"}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Help box: تنوع محصول مورد نظر را پیدا نکردید ؟ (Figma: 1004x110 r:16 fill:#f9fafb) */}
              {!detail && <div className="rounded-2xl bg-surface-subtle border border-border-default p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
                <div className="flex items-center gap-3 text-right">
                  <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
                    <HintIcon size={24} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[18px] leading-[28px] [font-weight:325] text-text-primary">
                      تنوع محصول مورد نظر را پیدا نکردید ؟
                    </span>
                    <span className="text-[14px] leading-6 lg:leading-[22px] [font-weight:325] text-text-secondary col-span-2 lg:col-auto">
                      تنوع محصول پس از بررسی، برای تکمیل اطلاعات فروش در دسترس شما قرار می‌گیرد
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="h-[50px] px-6 rounded-xl bg-primary text-white text-[16px] [font-weight:325] flex items-center gap-2 hover:bg-primary-600 transition-colors shrink-0 cursor-pointer"
                >
                  <MessageTextIcon size={24} />
                  <span>درخواست معرفی تنوع</span>
                </button>
              </div>}
            </div>
          </section>

          {/* ===================================================================== */}
          {/* Section 2: Form section - قیمت‌گذاری (Figma: 1060x437 r:20 fill:#ffffff p:28) */}
          {/* ===================================================================== */}
          <section className={detail ? "bg-surface rounded-xl lg:rounded-card p-4 lg:p-7 flex flex-col gap-4 lg:gap-5" : "bg-surface rounded-card p-6 lg:p-[28px] border border-border-default/60 flex flex-col gap-6 shadow-xs"}>
            <div className={detail ? "grid grid-cols-[40px_1fr] items-center gap-x-3 gap-y-2 lg:flex lg:gap-3" : "flex items-center justify-start gap-3"}>
              <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary font-medium text-[16px] flex items-center justify-center shrink-0">
                ۲
              </div>
              <div className={detail ? "contents lg:flex lg:flex-col lg:gap-1" : "flex flex-col text-right"}>
                <h3 className="text-[18px] leading-[26px] [font-weight:600] text-text-primary lg:leading-[28px] lg:[font-weight:325]">
                  قیمت‌گذاری
                </h3>
                <span className="text-[14px] leading-6 lg:leading-[22px] [font-weight:325] text-text-secondary col-span-2 lg:col-auto">
                  مبنای قیمت‌گذاری را انتخاب کنید؛ سپس قیمت فروش همین تنوع را وارد کنید. (الزامی)
                </span>
              </div>
            </div>

            {/* Pricing Modes (Figma: 3 cards 327x98, Order in RTL: نظارتی, مصوب روی کالا, آزاد) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Card 1 (Far right in RTL): قیمت مصوب نظارتی */}
              <button
                type="button"
                onClick={() => setPricingType("regulatory")}
                className={`p-4 rounded-lg border text-right flex flex-col gap-3 transition-colors motion-reduce:transition-none cursor-pointer ${
                  pricingType === "regulatory"
                    ? "bg-primary-50 border-primary"
                    : "border-border-default bg-surface hover:border-border-hover"
                }`}
              >
                <div className={detail ? "flex w-full items-center gap-2 [&>span:last-child]:order-first" : "flex w-full items-center justify-between"}>
                  <span className="text-[16px] [font-weight:325] text-text-primary">
                    قیمت مصوب نظارتی
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      pricingType === "regulatory"
                        ? "border-primary bg-primary"
                        : "border-border-default bg-surface"
                    }`}
                  >
                    {pricingType === "regulatory" && (
                      <span className="w-2.5 h-2.5 rounded-full bg-white" />
                    )}
                  </span>
                </div>
                <span className="text-[12px] text-text-secondary leading-relaxed">
                  مبلغ مصوب مرجع نظارتی را وارد کنید؛ فروش بالاتر از آن مجاز نیست.
                </span>
              </button>

              {/* Card 2 (Center in RTL): قیمت مصوب روی کالا */}
              <button
                type="button"
                onClick={() => setPricingType("printed")}
                className={`p-4 rounded-lg border text-right flex flex-col gap-3 transition-colors motion-reduce:transition-none cursor-pointer ${
                  pricingType === "printed"
                    ? "bg-primary-50 border-primary"
                    : "border-border-default bg-surface hover:border-border-hover"
                }`}
              >
                <div className={detail ? "flex w-full items-center gap-2 [&>span:last-child]:order-first" : "flex w-full items-center justify-between"}>
                  <span className="text-[16px] [font-weight:325] text-text-primary">
                    قیمت مصوب روی کالا
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      pricingType === "printed"
                        ? "border-primary bg-primary"
                        : "border-border-default bg-surface"
                    }`}
                  >
                    {pricingType === "printed" && (
                      <span className="w-2.5 h-2.5 rounded-full bg-white" />
                    )}
                  </span>
                </div>
                <span className="text-[12px] text-text-secondary leading-relaxed">
                  قیمت درج‌شده روی کالا را مبنا قرار دهید؛ مبلغ فروش نباید بیشتر از آن باشد.
                </span>
              </button>

              {/* Card 3 (Left in RTL): قیمت‌گذاری آزاد (Selected in Figma) */}
              <button
                type="button"
                onClick={() => setPricingType("free")}
                className={`p-4 rounded-lg border text-right flex flex-col gap-3 transition-colors motion-reduce:transition-none cursor-pointer ${
                  pricingType === "free"
                    ? "bg-primary-50 border-primary-200"
                    : "border-border-default bg-surface hover:border-border-hover"
                }`}
              >
                <div className={detail ? "flex w-full items-center gap-2 [&>span:last-child]:order-first" : "flex w-full items-center justify-between"}>
                  <span
                    className={`text-[16px] [font-weight:325] ${
                      pricingType === "free" ? "text-primary" : "text-text-primary"
                    }`}
                  >
                    قیمت‌گذاری آزاد
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      pricingType === "free"
                        ? "border-primary bg-surface"
                        : "border-border-default bg-surface"
                    }`}
                  >
                    {pricingType === "free" && (
                      <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                    )}
                  </span>
                </div>
                <span className="text-[12px] text-text-secondary leading-relaxed">
                  بدون محدودیت قیمت مصوب؛ قیمت فروش را خودتان تعیین کنید.
                </span>
              </button>
            </div>

            {/* Price Input (Figma: Form field 327x108 @ 677,0 on RIGHT in RTL) */}
            <div className="flex flex-col gap-2 w-full lg:max-w-[327px] ml-auto">
              <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">
                قیمت فروش (الزامی) · تومان
              </label>
              <input
                type="text"
                aria-label="قیمت فروش به تومان"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="مبلغ را به تومان وارد کنید"
                className="w-full h-12 rounded-lg border border-border-default px-4 text-right text-[16px] text-text-primary [font-weight:325] focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                dir="rtl"
              />
              <span className="text-[12px] text-text-muted">
                این قیمت برای هر دستگاه از تنوع انتخاب‌شده ثبت می‌شود.
              </span>
            </div>

            {/* Pricing divider (Figma: 1004x1 fill:#f3f4f6) */}
            <div className="w-full h-px bg-surface-muted" />

            {/* Competitor Price Alert Banner (Figma: status-badge 1004x40 r:8 fill:#108981 with 0.1 opacity) */}
            <div className="w-full min-h-10 rounded-lg bg-success-strong/10 p-3 lg:px-4 lg:py-1 flex items-start lg:items-center justify-center gap-2 text-right">
              <Image src="/assets/images/seller/products/figma/price-comparison.svg" alt="" width={24} height={24} className="shrink-0" />
              <span className="text-[16px] [font-weight:325] text-success-strong">
                {detail && variant.competitor_price != null ? "کم ترین قیمت اعلام شده توسط سایر فروشندگان " + formatPrice(Number(variant.competitor_price) / 10) + " تومان" : "اطلاعات قیمت سایر فروشندگان در دسترس نیست."}
              </span>
            </div>
          </section>

          {/* ===================================================================== */}
          {/* Section 3: Form section - موجودی در شعب (Figma: 1060x478 r:20 fill:#ffffff p:28) */}
          {/* ===================================================================== */}
          <section className={detail ? "bg-surface rounded-xl lg:rounded-card p-4 lg:p-7 flex flex-col gap-4 lg:gap-5" : "bg-surface rounded-card p-6 lg:p-[28px] border border-border-default/60 flex flex-col gap-6 shadow-xs"}>
            <div className={detail ? "grid grid-cols-[40px_1fr] items-center gap-x-3 gap-y-2 lg:flex lg:gap-3" : "flex items-center justify-start gap-3"}>
              <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary font-medium text-[16px] flex items-center justify-center shrink-0">
                ۳
              </div>
              <div className={detail ? "contents lg:flex lg:flex-col lg:gap-1" : "flex flex-col text-right"}>
                <h3 className="text-[18px] leading-[26px] [font-weight:600] text-text-primary lg:leading-[28px] lg:[font-weight:325]">
                  موجودی در شعب
                </h3>
                <span className="text-[14px] leading-[22px] [font-weight:325] text-text-secondary mt-1">
                  موجودی قابل فروش همین تنوع را برای هر شعبه وارد کنید. حداقل یک شعبه الزامی است.
                </span>
              </div>
            </div>

            {/* Inventory Rows (Figma: Branch inventory 1004x114 r:12 fill:#f9fafb p:16) */}
            <div className="flex flex-col gap-3">
              {branches.map((branch) => (
                <div
                  key={branch.id}
                  className={detail ? "rounded-lg bg-surface-subtle p-4 flex flex-col items-stretch gap-4 lg:flex-row lg:items-end" : "rounded-lg bg-surface-subtle p-4 flex items-center gap-4"}
                >
                  {/* Far Right: Branch field (Figma: 696x82) */}
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">شعبه</label>
                    <div className="relative">
                      <select
                        disabled={detail}
                        aria-label="شعبه"
                        defaultValue={branch.name}
                        onChange={(event) => setBranches((previous) => previous.map((item) => item.id === branch.id ? { ...item, name: event.target.value } : item))}
                        className="w-full h-12 rounded-lg border border-border-default px-4 text-[16px] leading-[26px] [font-weight:325] text-text-primary bg-surface appearance-none focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 cursor-pointer"
                        dir="rtl"
                      >
                        {detail && <option value={branch.name}>{branch.name}</option>}
                        <option hidden={detail} value="تهران مرکزی">تهران مرکزی</option>
                        <option hidden={detail} value="تهران ونک">تهران ونک</option>
                        <option hidden={detail} value="تهران غرب">تهران غرب</option>
                        <option hidden={detail} value="اصفهان">اصفهان</option>
                        <option hidden={detail} value="شیراز">شیراز</option>
                        {branch.postalCode && !["تهران مرکزی", "تهران ونک", "تهران غرب", "اصفهان", "شیراز"].includes(branch.name) && <option value={branch.name}>{branch.name}</option>}
                      </select>
                      <ChevronDownIcon
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-text-primary pointer-events-none"
                      />
                    </div>
                  </div>

                  {/* Middle: Available stock field (Figma: 220x82) */}
                  <div className={detail ? "w-full lg:w-56 flex flex-col gap-2" : "w-44 sm:w-56 flex flex-col gap-2"}>
                    <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">
                      موجودی قابل فروش
                    </label>
                    <input
                      aria-label={`موجودی قابل فروش در ${branch.name}`}
                      type="text"
                      defaultValue={detail ? Number(branch.stock).toLocaleString("fa-IR") : branch.stock}
                      onChange={(event) => setBranches((previous) => previous.map((item) => item.id === branch.id ? { ...item, stock: event.target.value } : item))}
                      className="h-12 w-full rounded-lg border border-border-default px-4 text-right text-[16px] [font-weight:325] text-text-primary bg-surface focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                      dir="rtl"
                    />
                  </div>

                  {/* Far Left: Trash icon (Figma: trash 16x16 @ 16,50 fill:#ef4444) */}
                  <div className={detail ? "hidden shrink-0" : "pt-7 shrink-0"}>
                    <button
                      type="button"
                      onClick={() => handleRemoveBranch(branch.id)}
                      className="p-2 text-error hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="حذف شعبه"
                      aria-label={`حذف شعبه ${branch.name}`}
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Inventory actions (Figma: 1004x50 @ 28,362) */}
            <div className={detail ? "flex flex-col items-stretch justify-between gap-3 pt-1 lg:flex-row lg:items-center" : "flex items-center justify-between pt-1"}>
              {/* Right: Total stock badge (Figma: Inventory total 255x42 @ 749,4 r:8 fill:#eeeff6) */}
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-50 ${detail ? "max-lg:w-full" : ""}`}>
                <span className="text-[14px] text-text-secondary [font-weight:325]">مجموع موجودی:</span>
                <span className="text-[16px] [font-weight:325] text-primary">{detail ? `${branches.reduce((total, branch) => total + Number(toEnglishNumber(branch.stock).replace(/[^0-9]/g, "")), 0).toLocaleString("fa-IR")} عدد در ${branches.length.toLocaleString("fa-IR")} شعبه` : "۵ عدد در ۲ شعبه"}</span>
              </div>

              {/* Left: Add Branch Button (Figma: Action 168x50 @ 0,0 r:12 fill:#ffffff stroke:#e5e7eb) */}
              <button
                type="button"
                disabled={locked || saving}
                onClick={handleAddBranch}
                className={`h-[50px] px-6 rounded-xl border border-border-default bg-surface text-primary text-[16px] [font-weight:325] hover:bg-surface-subtle transition-colors flex items-center gap-2 cursor-pointer ${detail ? "max-lg:w-full max-lg:justify-center" : ""}`}
              >
                <PlusIcon size={20} />
                <span>افزودن شعبه</span>
              </button>
            </div>

            {!detail && <p className="text-[12px] text-text-muted leading-relaxed">
              برای شعبه بدون موجودی، عدد صفر وارد کنید یا آن شعبه را حذف کنید. موجودی آنلاین و حضوری
              مشترک است؛ یک کالا را دو بار نشمارید.
            </p>}
          </section>

          {/* ===================================================================== */}
          {/* Section 4: Form section - روش فروش و تعهدات تحویل (Figma: 1060x458 r:20 fill:#ffffff p:28) */}
          {/* ===================================================================== */}
          <section className={detail ? "bg-surface rounded-xl lg:rounded-card p-4 lg:p-7 flex flex-col gap-4 lg:gap-5" : "bg-surface rounded-card p-6 lg:p-[28px] border border-border-default/60 flex flex-col gap-6 shadow-xs"}>
            <div className={detail ? "grid grid-cols-[40px_1fr] items-center gap-x-3 gap-y-2 lg:flex lg:gap-3" : "flex items-center justify-start gap-3"}>
              <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary font-medium text-[16px] flex items-center justify-center shrink-0">
                ۴
              </div>
              <div className={detail ? "contents lg:flex lg:flex-col lg:gap-1" : "flex flex-col text-right"}>
                <h3 className="text-[18px] leading-[28px] [font-weight:325] text-text-primary">
                  روش فروش و تعهدات تحویل
                </h3>
                <span className="text-[14px] leading-[22px] [font-weight:325] text-text-secondary mt-1">
                  با انتخاب روش فروش، فقط شرایط تحویل مرتبط را تکمیل کنید. (الزامی)
                </span>
              </div>
            </div>

            {/* Sales channels: Order in RTL: آنلاین, حضوری, آنلاین و حضوری */}
            <div className={detail ? "flex flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-8" : "flex items-center justify-start gap-8 py-1"}>
              <label className={detail ? `flex items-center gap-2 cursor-pointer select-none rounded-lg h-12 p-3 lg:p-0 ${saleMethod === "online" ? "bg-primary-50 text-primary" : "bg-surface-subtle"}` : "flex items-center gap-2 cursor-pointer select-none"}>
                <RadioInput
                  type="radio"
                  name="saleMethod"
                  value="online"
                  checked={saleMethod === "online"}
                  onChange={() => setSaleMethod("online")}
                  className={detail ? "cursor-pointer" : "accent-primary w-4 h-4 cursor-pointer"}
                />
                <span className="text-[14px] text-text-primary">آنلاین</span>
              </label>

              <label className={detail ? `flex items-center gap-2 cursor-pointer select-none rounded-lg h-12 p-3 lg:p-0 ${saleMethod === "in_person" ? "bg-primary-50 text-primary" : "bg-surface-subtle"}` : "flex items-center gap-2 cursor-pointer select-none"}>
                <RadioInput
                  type="radio"
                  name="saleMethod"
                  value="in_person"
                  checked={saleMethod === "in_person"}
                  onChange={() => setSaleMethod("in_person")}
                  className={detail ? "cursor-pointer" : "accent-primary w-4 h-4 cursor-pointer"}
                />
                <span className="text-[14px] text-text-primary">حضوری</span>
              </label>

              <label className={detail ? `flex items-center gap-2 cursor-pointer select-none rounded-lg h-12 p-3 lg:p-0 ${saleMethod === "both" ? "bg-primary-50 text-primary" : "bg-surface-subtle"}` : "flex items-center gap-2 cursor-pointer select-none"}>
                <RadioInput
                  type="radio"
                  name="saleMethod"
                  value="both"
                  checked={saleMethod === "both"}
                  onChange={() => setSaleMethod("both")}
                  className={detail ? "cursor-pointer" : "accent-primary w-4 h-4 cursor-pointer"}
                />
                <span className="text-[14px] text-text-primary">آنلاین و حضوری</span>
              </label>
            </div>

            {/* 2 Subsections: Pickup conditions (Right) + Shipping conditions (Left) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
              {/* Box A: Pickup conditions (Figma: 492x260 @ 512,0 on RIGHT in RTL) */}
              <fieldset disabled={detail && saleMethod === "online"} className="order-2 lg:order-1 min-w-0 rounded-lg bg-surface-subtle p-4 lg:p-5 flex flex-col gap-4">
                <h4 className="text-[18px] [font-weight:325] text-text-primary">
                  فروش حضوری · تحویل در شعبه
                </h4>

                <div className="flex flex-col gap-2">
                  <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">
                    زمان آماده‌سازی برای تحویل
                  </label>
                  <div className="relative">
                    <select
                      value={detail ? pickupPreparation : undefined}
                      onChange={event => setPickupPreparation(Number(event.target.value))}
                      aria-label="زمان آماده‌سازی برای تحویل"
                      className="w-full h-12 rounded-lg border border-border-default px-4 text-[16px] leading-[26px] [font-weight:325] bg-surface text-text-primary appearance-none focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 cursor-pointer"
                      dir="rtl"
                    >
                      <option value="0">همان روز · در ساعات کاری شعبه</option>
                      <option value="1">آماده‌سازی: ۱ روز کاری</option>
                      <option value="2">آماده‌سازی: ۲ روز کاری</option>
                      {detail && pickupPreparation > 2 && <option value={pickupPreparation}>{pickupPreparation} روز کاری</option>}
                    </select>
                    <ChevronDownIcon
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-text-primary pointer-events-none"
                    />
                  </div>
                </div>

                <span className="text-[14px] lg:text-[12px] leading-6 lg:leading-[18px] [font-weight:325] text-text-muted">
                  تحویل حضوری فقط در شعب دارای موجودی انجام می‌شود.
                </span>

                <label className="flex items-start gap-2.5 cursor-pointer text-[14px] text-text-primary leading-relaxed mt-auto select-none">
                  <CheckboxInput
                    type="checkbox"
                    checked={inPersonCommitment}
                    onChange={(e) => setInPersonCommitment(e.target.checked)}
                    className={detail ? "mt-1 cursor-pointer" : "accent-primary size-5 mt-1 shrink-0 cursor-pointer"}
                  />
                  <span>
                    متعهد می‌شوم کالا را در زمان اعلام‌شده آماده کنم و در شعبه منتخب به خریدار تحویل
                    دهم.
                  </span>
                </label>
              </fieldset>

              {/* Box B: Shipping conditions (Figma: 492x260 @ 0,0 on LEFT in RTL) */}
              <fieldset disabled={detail && saleMethod === "in_person"} className="order-1 lg:order-2 min-w-0 rounded-lg bg-surface-subtle p-4 lg:p-5 flex flex-col gap-4">
                <h4 className="text-[18px] [font-weight:325] text-text-primary">
                  فروش آنلاین · ارسال سفارش
                </h4>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Right: آماده‌سازی و ارسال */}
                  <div className="order-2 lg:order-1 flex flex-col gap-2">
                    <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">
                      آماده‌سازی و ارسال
                    </label>
                    <div className="relative">
                      <select
                        value={detail ? shippingPreparation : undefined}
                        onChange={event => setShippingPreparation(Number(event.target.value))}
                        aria-label="آماده‌سازی و ارسال"
                        className="w-full h-12 rounded-lg border border-border-default px-4 text-[16px] leading-[26px] [font-weight:325] bg-surface text-text-primary appearance-none focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 cursor-pointer"
                        dir="rtl"
                      >
                        <option value="1">۱ روز کاری</option>
                        <option value="2">۲ روز کاری</option>
                        <option value="0">ارسال همان روز</option>
                        {detail && shippingPreparation > 2 && <option value={shippingPreparation}>{shippingPreparation} روز کاری</option>}
                      </select>
                      <ChevronDownIcon
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-text-primary pointer-events-none"
                      />
                    </div>
                  </div>

                  {/* Left: روش ارسال */}
                  <div className="order-1 lg:order-2 flex flex-col gap-2">
                    <label className="text-[16px] leading-6 lg:leading-[26px] text-text-secondary [font-weight:325]">روش ارسال</label>
                    <div className="relative">
                      <select
                        value={detail ? shippingMethod : undefined}
                        onChange={event => setShippingMethod(event.target.value)}
                        aria-label="روش ارسال"
                        className="w-full h-12 rounded-lg border border-border-default px-4 text-[16px] leading-[26px] [font-weight:325] bg-surface text-text-primary appearance-none focus:border-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 cursor-pointer"
                        dir="rtl"
                      >
                        {detail && <option value="">انتخاب روش ارسال</option>}
                        {detail && product.shipping_methods.map(method => <option key={method.id} value={method.id}>{method.name}</option>)}
                        <option hidden={detail}>پست پیشتاز</option>
                        <option hidden={detail}>تیپاکس</option>
                        <option hidden={detail}>پیک اختصاصی</option>
                      </select>
                      <ChevronDownIcon
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-text-primary pointer-events-none"
                      />
                    </div>
                  </div>
                </div>

                <span className="text-[14px] lg:text-[12px] leading-6 lg:leading-[18px] [font-weight:325] text-text-muted">
                  این زمان تا تحویل به شرکت حمل است، نه زمان رسیدن به خریدار.
                </span>

                <label className="flex items-start gap-2.5 cursor-pointer text-[14px] text-text-primary leading-relaxed mt-auto select-none">
                  <CheckboxInput
                    type="checkbox"
                    checked={onlineCommitment}
                    onChange={(e) => setOnlineCommitment(e.target.checked)}
                    className={detail ? "mt-1 cursor-pointer" : "accent-primary size-5 mt-1 shrink-0 cursor-pointer"}
                  />
                  <span>
                    متعهد می‌شوم سفارش را در زمان اعلام‌شده آماده و ارسال کنم و کد رهگیری را در
                    سفارش ثبت کنم.
                  </span>
                </label>
              </fieldset>
            </div>
          </section>

          {/* ===================================================================== */}
          {/* Section 5: Review and submission (Figma: 1060x378) */}
          {/* ===================================================================== */}
          {!detail && <div className="w-full flex flex-col gap-6">
            {/* Form Section Card (Figma: 1060x308 r:20 fill:#ffffff p:28) */}
            <section className={detail ? "bg-surface rounded-xl lg:rounded-card p-4 lg:p-7 flex flex-col gap-4 lg:gap-5" : "bg-surface rounded-card p-6 lg:p-[28px] border border-border-default/60 flex flex-col gap-6 shadow-xs"}>
              <div className="flex items-start justify-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary font-medium text-[16px] flex items-center justify-center shrink-0">
                  ۵
                </div>
                <div className="flex flex-col text-right">
                  <h3 className="text-[18px] leading-[28px] [font-weight:325] text-text-primary">
                    مرور و ثبت محصول
                  </h3>
                  <span className="text-[14px] leading-[22px] [font-weight:325] text-text-secondary mt-1">
                    اطلاعات زیر برای تنوع {color}، {capacity} و گارانتی {warranty} ثبت می‌شود.
                  </span>
                </div>
              </div>

              {/* Registration summary (Figma: 1004x90 r:12 fill:#f9fafb p:20, Order in RTL: اصالت, قیمت, موجودی, روش فروش) */}
              <div className="rounded-xl bg-surface-subtle p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* 1. Far Right: اصالت و گارانتی */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[12px] text-text-muted">اصالت و گارانتی</span>
                  <span className="text-[16px] [font-weight:325] text-text-primary">
                    {authenticity} · {warranty}
                  </span>
                </div>

                {/* 2. قیمت هر دستگاه */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[12px] text-text-muted">قیمت هر دستگاه · آزاد</span>
                  <span className="text-[16px] [font-weight:325] text-text-primary">
                    {sellingPrice} تومان
                  </span>
                </div>

                {/* 3. موجودی قابل فروش */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[12px] text-text-muted">موجودی قابل فروش</span>
                  <span className="text-[16px] [font-weight:325] text-text-primary">۵ عدد · ۲ شعبه</span>
                </div>

                {/* 4. Far Left: روش فروش */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[12px] text-text-muted">روش فروش</span>
                  <span className="text-[16px] [font-weight:325] text-text-primary">
                    {saleMethod === "both"
                      ? "آنلاین و حضوری"
                      : saleMethod === "online"
                        ? "آنلاین"
                        : "حضوری"}
                  </span>
                </div>
              </div>

              {/* Contextual guidance (Figma: 1004x68 r:12 fill:#f9fafb p:12) */}
              <div className="rounded-xl bg-surface-subtle p-3 flex items-start gap-3">
                <div className="pt-0.5 shrink-0 text-primary">
                  <HintIcon size={20} />
                </div>
                <span className="flex-1 text-right text-[14px] leading-relaxed text-text-secondary">
                  با ثبت نهایی، این تنوع به محصولات شما اضافه و برای کاربران نمایش داده می‌شود.
                  ویرایش قیمت، موجودی و شرایط فروش بعد از ثبت از بخش «محصولات من ← محصولات تأییدشده»
                  انجام می‌شود.
                </span>
              </div>
            </section>

            {/* Final Actions Footer (Figma: Final actions 1060x50 @ 0,328 OUTSIDE the card!) */}
            <div className="flex items-center justify-between w-full pt-1">
              {/* Right Side (In RTL): Submit and Draft Buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toast.error("ثبت محصول هنوز به سرویس متصل نیست؛ محصولی ثبت نشد.")}
                  className="h-[50px] px-6 rounded-xl bg-primary text-white text-[16px] [font-weight:325] hover:bg-primary-600 transition-colors shadow-xs cursor-pointer"
                >
                  ثبت نهایی محصول
                </button>

                <button
                  type="button"
                  onClick={() => toast.error("ذخیره پیش‌نویس هنوز به سرویس متصل نیست.")}
                  className="h-[50px] px-6 rounded-lg border border-primary bg-transparent text-primary text-[14px] [font-weight:325] hover:bg-primary-50 transition-colors cursor-pointer"
                >
                  پیش نویس محصول
                </button>
              </div>

              {/* Left Side (In RTL): Cancel Button (Figma: Frame 97x50 r:12 fill:#ffffff stroke:#e5e7eb) */}
              <button
                type="button"
                onClick={() => setActiveStep("search")}
                className="h-[50px] px-6 rounded-xl border border-border-default bg-surface text-text-secondary text-[16px] [font-weight:325] hover:bg-surface-muted transition-colors cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </div>}
          {detail && <footer className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 lg:flex-row">
              <button type="button" disabled={locked || saving} onClick={saveDetail} className="h-12 lg:h-[50px] rounded-xl bg-primary px-6 text-[14px] [font-weight:325] text-text-on-primary hover:bg-primary-600">ذخیره تغییرات</button>
              <button type="button" disabled={locked || saving} onClick={onChangeStatus} className="h-12 lg:h-[50px] rounded-lg lg:rounded-xl border border-primary lg:border-border-default bg-transparent lg:bg-surface px-6 text-[14px] [font-weight:325] text-primary lg:text-text-secondary hover:bg-surface-subtle">تغییر وضعیت محصول</button>
            </div>
            <Link href="/seller/products" className="flex h-12 lg:h-[50px] items-center justify-center rounded-xl border border-border-default bg-surface px-6 text-text-secondary hover:bg-surface-subtle">انصراف</Link>
          </footer>}
      <Dialog open={branchDialogOpen} onOpenChange={setBranchDialogOpen}>
            <DialogContent dir="rtl" overlayClassName="theme-new yekan-bakh-ui" className="theme-new yekan-bakh-ui max-w-lg bg-surface [&>button]:left-4 [&>button]:right-auto">
              <DialogHeader>
                <DialogTitle>افزودن شعبه</DialogTitle>
                <DialogDescription>{detail ? "شعبه موجود را برای عرضه این تنوع انتخاب کنید." : "لطفاً نام و آدرس شعبه را جهت مدیریت موجودی محصول ثبت کنید"}</DialogDescription>
              </DialogHeader>
              <form onSubmit={submitBranch} className="flex flex-col gap-5 border-t border-border-subtle pt-5">
                <label className="flex flex-col gap-2 text-small text-text-secondary">
                  <span>نام شعبه <span className="text-error">*</span></span>
                  {detail ? <select required value={branchName} onChange={event => setBranchName(event.target.value)} className="h-14 rounded-xl border border-border-default bg-surface px-3 text-text-primary">
                    <option value="">انتخاب شعبه</option>
                    {availableStores.map(store => <option key={store.id} value={store.id}>{store.name}</option>)}
                  </select> : <input required value={branchName} onChange={(event) => setBranchName(event.target.value)} placeholder="نام شعبه را بنویسید" className="h-14 rounded-xl border border-border-default bg-surface px-3 text-text-primary placeholder:text-text-disabled" />}
                </label>
                {!detail && <label className="flex flex-col gap-2 text-small text-text-secondary">
                  <span>آدرس شعبه <span className="text-error">*</span></span>
                  <input required inputMode="numeric" value={branchPostalCode} onChange={(event) => setBranchPostalCode(event.target.value)} placeholder="کد پستی شعبه" className="h-14 rounded-xl border border-border-default bg-surface px-3 text-text-primary placeholder:text-text-disabled" />
                </label>}
                <div className="grid grid-cols-2 gap-3 pt-4">
                  <button type="submit" disabled={saving} className="h-12 rounded-xl bg-primary text-text-on-primary">افزودن شعبه</button>
                  <button type="button" onClick={() => setBranchDialogOpen(false)} className="h-12 rounded-xl border border-border-default text-text-secondary">انصراف</button>
                </div>
              </form>
            </DialogContent>
      </Dialog>
        </div>
      )}
    </div>
  );
}

export default SellerProductCreate;
