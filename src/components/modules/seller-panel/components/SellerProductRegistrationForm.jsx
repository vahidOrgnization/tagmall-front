"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { MessageTextIcon, PlusIcon, TrashIcon } from "@/icons";
import { FigmaCheckbox, FigmaRadio } from "@/components/ui/figma-inputs";
import { getSellerCatalogProducts, getSellerStores, saveSellerListing } from "@/lib/server/actions/seller-panel";
import { getSellerProductImage } from "@/lib/client/sellerSummaryProducts";
import { formatPrice, toEnglishNumber } from "@/lib/client/utils";
import SellerProductThumbnail from "./SellerProductThumbnail";
import SellerSelectControl from "./SellerSelectControl";

function numeric(value) {
  return Number(toEnglishNumber(String(value)).replace(/[٬,]/g, ""));
}

function SectionHeading({ number, title, description }) {
  return <div className="flex flex-col gap-2">
    <div className="flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-body text-primary">{number}</span><h2 className="text-h5 font-medium text-text-primary lg:font-normal">{title}</h2></div>
    <p className="text-small text-text-secondary">{description}</p>
  </div>;
}

function FieldError({ children, id }) {
  return children ? <span id={id} role="alert" className="block text-caption text-error">{children}</span> : null;
}

function SelectField({ label, value, options, onChange, disabled = false, error, placeholder = "انتخاب کنید" }) {
  const id = useId();
  return <div className="flex min-w-0 flex-col gap-2">
    <span className="text-body text-text-secondary">{label}</span>
    <SellerSelectControl id={id} label={label} value={String(value ?? "")} options={options} onChange={onChange} disabled={disabled}
      placeholder={placeholder} includePlaceholder={false} invalid={Boolean(error)} registration />
    <FieldError id={`${id}-error`}>{error}</FieldError>
  </div>;
}

const sectionClass = "flex flex-col gap-4 rounded-xl bg-surface p-4 lg:rounded-card lg:gap-6 lg:p-6";
const fieldClass = "min-h-12 w-full rounded-xl border border-border-default bg-surface px-3 text-body text-text-primary focus:border-primary focus-visible:outline-2 focus-visible:outline-primary";

export default function SellerProductRegistrationForm({ product, draft, onBack, onPublished }) {
  const variants = product.variants || [];
  const initialVariant = (draft && variants.find(item => item.inventories?.some(inventory => inventory.listing_status === "draft"))) || variants[0];
  const initialInventories = draft ? (initialVariant?.inventories || []).filter(item => item.listing_status === "draft") : [];
  const initial = initialInventories[0];
  const [variantId, setVariantId] = useState(initialVariant?.id);
  const [authenticity, setAuthenticity] = useState(initial?.authenticity || "");
  const [warranty, setWarranty] = useState(initial?.warranty_title || "");
  const [customWarranty, setCustomWarranty] = useState(false);
  const [pricing, setPricing] = useState(initial?.pricing_type || "free");
  const [price, setPrice] = useState(initial?.unit_price ? formatPrice(Number(initial.unit_price) / 10) : "");
  const [saleMode, setSaleMode] = useState(initial?.sale_mode || "online");
  const [pickupDays, setPickupDays] = useState(String(initial?.pickup_preparation_days ?? 0));
  const [shippingDays, setShippingDays] = useState(String(initial?.shipping_preparation_days ?? 1));
  const [shippingMethod, setShippingMethod] = useState(String(initial?.shipping_method_id ?? ""));
  const [shippingMethods, setShippingMethods] = useState(product.shipping_methods || []);
  const [pickupCommitment, setPickupCommitment] = useState(Boolean(initial?.pickup_commitment));
  const [shippingCommitment, setShippingCommitment] = useState(Boolean(initial?.shipping_commitment));
  const [branches, setBranches] = useState(() => initialInventories.length ? initialInventories.map(item => ({
    key: String(item.id), storeId: item.store_id, storeName: item.store_name, id: item.id, quantity: String(item.available_quantity ?? item.quantity ?? 0), reserved: item.reserved_quantity || 0,
  })) : [{ key: "new-0", storeId: "", quantity: "" }]);
  const nextBranch = useRef(1);
  const [stores, setStores] = useState([]);
  const [storeError, setStoreError] = useState("");
  const [shippingError, setShippingError] = useState("");
  const [optionsVersion, setOptionsVersion] = useState(0);
  const [saving, setSaving] = useState(false);
  const [attemptedStatus, setAttemptedStatus] = useState("");
  const variant = variants.find(item => item.id === variantId);
  const hasPublished = branches.some(branch => branch.published);
  const attributeNames = [...new Set(variants.flatMap(item => (item.attributes || []).map(attribute => attribute.name)))];
  const warrantyOptions = [...new Set([
    ...(Array.isArray(product.warranties) ? product.warranties : []).map(item => typeof item === "string" ? item : item?.title || item?.name),
    ...(initial?.warranty_title ? [initial.warranty_title] : []),
    ...(warranty && !customWarranty ? [warranty] : []),
  ].filter(Boolean))].map(value => ({ value, label: value }));

  useEffect(() => {
    let active = true;
    getSellerStores().then(result => {
      if (!active) return;
      if (!result.ok) return setStoreError(result.message || "دریافت شعب انجام نشد.");
      setStores(result.data.stores || []);
    }).catch(() => { if (active) setStoreError("دریافت شعب انجام نشد."); });
    getSellerCatalogProducts({ product_id: product.id, per_page: 1 }).then(result => {
      if (!active) return;
      if (!result.ok) return setShippingError(result.message || "دریافت روش‌های ارسال انجام نشد.");
      setShippingMethods(result.data.shipping_methods || []);
    }).catch(() => { if (active) setShippingError("دریافت روش‌های ارسال انجام نشد."); });
    return () => { active = false; };
  }, [product.id, optionsVersion]);

  function retryOptions() {
    setStoreError("");
    setShippingError("");
    setOptionsVersion(value => value + 1);
  }

  function chooseAttribute(name, value) {
    const matches = variants.filter(item => item.attributes?.some(attribute => attribute.name === name && String(attribute.value) === value));
    const next = matches.find(item => (variant?.attributes || []).every(attribute => attribute.name === name || item.attributes?.some(other => other.name === attribute.name && other.value === attribute.value))) || matches[0];
    if (next) changeVariant(next);
  }

  function changeVariant(next) {
    if (!next) return;
    const inventories = draft ? (next.inventories || []).filter(item => item.listing_status === "draft") : [];
    const inventory = inventories[0];
    setVariantId(next.id);
    setBranches(inventories.length ? inventories.map(item => ({ key: String(item.id), storeId: item.store_id, storeName: item.store_name, id: item.id, quantity: String(item.available_quantity ?? item.quantity ?? 0), reserved: item.reserved_quantity || 0 })) : [{ key: `new-${nextBranch.current++}`, storeId: "", quantity: "" }]);
    setAuthenticity(inventory?.authenticity || "");
    setWarranty(inventory?.warranty_title || "");
    setCustomWarranty(false);
    setPricing(inventory?.pricing_type || "free");
    setPrice(inventory?.unit_price ? formatPrice(Number(inventory.unit_price) / 10) : "");
    setSaleMode(inventory?.sale_mode || "online");
    setPickupDays(String(inventory?.pickup_preparation_days ?? 0));
    setShippingDays(String(inventory?.shipping_preparation_days ?? 1));
    setShippingMethod(String(inventory?.shipping_method_id ?? ""));
    setPickupCommitment(Boolean(inventory?.pickup_commitment));
    setShippingCommitment(Boolean(inventory?.shipping_commitment));
  }

  function addBranch() {
    const key = `new-${nextBranch.current++}`;
    setBranches(previous => [...previous, { key, storeId: "", quantity: "" }]);
  }

  function validate(status) {
    const errors = {};
    if (!variant?.id) errors.variant = "تنوع محصول را انتخاب کنید.";
    if (!branches.length || branches.some(item => !item.storeId)) errors.branches = "حداقل یک شعبه را انتخاب کنید و شعبه همه ردیف‌ها را مشخص کنید.";
    const amount = price.trim() ? numeric(price) : 0;
    if (!Number.isFinite(amount) || amount < 0 || (status === "published" && amount <= 0)) {
      errors.price = "قیمت فروش معتبر وارد کنید.";
    } else if (amount > 0) {
      const rials = Math.round(amount * 10);
      if (variant?.min_approved_price != null && rials < Number(variant.min_approved_price)) {
        errors.price = `قیمت باید حداقل ${formatPrice(Number(variant.min_approved_price) / 10)} تومان باشد.`;
      } else if (variant?.max_approved_price != null && rials > Number(variant.max_approved_price)) {
        errors.price = `قیمت نباید بیشتر از ${formatPrice(Number(variant.max_approved_price) / 10)} تومان باشد.`;
      } else if (pricing === "mrp_rate" && variant?.printed_price != null && rials > Number(variant.printed_price)) {
        errors.price = `قیمت فروش نباید بیشتر از قیمت روی کالا، ${formatPrice(Number(variant.printed_price) / 10)} تومان باشد.`;
      }
    }
    if (branches.some(item => !Number.isSafeInteger(numeric(item.quantity)) || numeric(item.quantity) < 0 || (status === "published" && numeric(item.quantity) < 1))) {
      errors.quantity = "موجودی معتبر برای هر شعبه وارد کنید.";
    }
    if (status === "published") {
      if (!authenticity) errors.authenticity = "اصالت کالا را انتخاب کنید.";
      if (saleMode !== "in_person" && !shippingMethod) errors.shippingMethod = "روش ارسال را انتخاب کنید.";
      if (saleMode !== "in_person" && !shippingCommitment) errors.shippingCommitment = "تعهد ارسال را تأیید کنید.";
      if (saleMode !== "online" && !pickupCommitment) errors.pickupCommitment = "تعهد تحویل حضوری را تأیید کنید.";
    }
    return errors;
  }

  const errors = attemptedStatus ? validate(attemptedStatus) : {};

  async function save(status) {
    if (saving) return;
    setAttemptedStatus(status);
    const validation = validate(status);
    if (Object.keys(validation).length) {
      toast.error("فیلدهای مشخص‌شده را تکمیل کنید.");
      return;
    }
    const amount = price.trim() ? numeric(price) : 0;
    setSaving(true);
    const fields = {
      status, unit_price: Math.round(amount * 10), authenticity: authenticity || undefined,
      warranty_title: warranty || null, pricing_type: pricing, sale_mode: saleMode,
      pickup_preparation_days: Number(pickupDays), shipping_preparation_days: Number(shippingDays),
      pickup_commitment: pickupCommitment, shipping_commitment: shippingCommitment,
      shipping_method_id: shippingMethod ? Number(shippingMethod) : null,
    };
    let completed = 0;
    try {
      for (const branch of branches) {
        if (branch.published) continue;
        const result = await saveSellerListing({ ...fields, quantity: numeric(branch.quantity) + (branch.reserved || 0), ...(!branch.id ? { variant_id: variant.id, store_id: branch.storeId } : {}) }, branch.id);
        if (!result.ok) {
          toast.error(result.message || "ثبت اطلاعات انجام نشد.");
          return;
        }
        completed++;
        const id = result.data?.inventory?.id;
        setBranches(previous => previous.map(item => item.key === branch.key ? { ...item, id: id || item.id, published: status === "published" } : item));
      }
      if (status === "published") onPublished();
      else { toast.success("پیش‌نویس ذخیره شد."); onBack(); }
    } catch { toast.error("ثبت اطلاعات انجام نشد."); }
    finally {
      if (completed > 0 && completed < branches.length) toast.error("بخشی از اطلاعات ذخیره شد. موارد باقی‌مانده را دوباره ثبت کنید.");
      setSaving(false);
    }
  }

  return <div className="flex flex-col gap-6">
    <section className={sectionClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary-50"><Image src="/assets/images/seller/products/figma/product-heading.svg" alt="" width={20} height={20} /></span>
          <h2 className="text-h5 font-medium text-text-primary lg:font-normal">محصول انتخاب‌شده</h2>
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-border-default p-4 lg:p-6">
        <SellerProductThumbnail src={getSellerProductImage(product.image_url, { allowLocal: true })} alt={product.name} className="size-18 rounded-xl" />
        <div className="flex min-w-0 flex-col gap-1"><h3 className="text-body text-text-primary">{product.name}</h3><span className="text-small text-text-secondary">شناسه محصول: <bdi>{product.sku || product.code || "—"}</bdi></span></div>
      </div>
      <div className="h-px bg-surface-muted" />
      <SectionHeading number="۱" title="انتخاب تنوع محصول" description="اطلاعات این بخش برای خریدار نمایش داده می‌شود. انتخاب اصالت الزامی است." />
      {(attributeNames.length > 0 || variants.length > 1) && <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        {attributeNames.map(name => <SelectField key={name} label={name} disabled={hasPublished}
          value={variant?.attributes?.find(attribute => attribute.name === name)?.value}
          options={[...new Set(variants.flatMap(item => (item.attributes || []).filter(attribute => attribute.name === name).map(attribute => String(attribute.value))))].map(value => ({ value, label: value }))}
          onChange={value => chooseAttribute(name, value)} />)}
        {!attributeNames.length && variants.length > 1 && <SelectField label="تنوع" disabled={hasPublished} value={variantId}
          options={variants.map(item => ({ value: String(item.id), label: String(item.name || item.sku || item.id) }))}
          onChange={value => changeVariant(variants.find(item => String(item.id) === value))} />}
      </div>}
      <FieldError>{errors.variant}</FieldError>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <div role="group" aria-label="اصالت کالا (الزامی)" className="flex flex-col gap-2 lg:order-2"><span className="text-body text-text-secondary">اصالت کالا (الزامی)</span>
          <div className="flex min-h-12 items-center gap-6">
            {[ ["original", "اصل"], ["non_original", "غیر اصل"] ].map(([value, label]) => <label key={value} className="flex items-center gap-2 text-body"><FigmaRadio name="registration-authenticity" checked={authenticity === value} onChange={() => setAuthenticity(value)} />{label}</label>)}
          </div>
          <FieldError>{errors.authenticity}</FieldError>
        </div>
        <div className="flex min-w-0 flex-col gap-2 lg:order-1">
          <SelectField label="گارانتی" value={customWarranty ? "__custom" : warranty}
            placeholder="انتخاب گارانتی"
            options={[...warrantyOptions, { value: "__custom", label: "عنوان دیگر" }]}
            onChange={value => {
              setCustomWarranty(value === "__custom");
              setWarranty(value === "__custom" ? "" : value);
            }} />
          {customWarranty && <input aria-label="عنوان گارانتی" value={warranty}
            onChange={event => setWarranty(event.target.value)} className={fieldClass} placeholder="عنوان گارانتی" />}
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-xl border border-border-default bg-surface-subtle p-4 lg:flex-row lg:items-center lg:justify-between lg:p-6">
        <div className="flex items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary"><Image src="/assets/icons/seller/search-info.svg" alt="" width={24} height={24} /></span><div><h3 className="text-h5 font-normal">تنوع محصول مورد نظر را پیدا نکردید؟</h3><p className="text-small text-text-secondary">تنوع محصول پس از بررسی، برای تکمیل اطلاعات فروش در دسترس شما قرار می‌گیرد.</p></div></div>
        <button type="button" disabled title="درخواست معرفی تنوع در دسترس نیست" aria-label="درخواست معرفی تنوع، در دسترس نیست" className="flex min-h-12 shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-primary/80 px-6 text-body text-text-on-primary"><MessageTextIcon size={20} />درخواست معرفی تنوع</button>
      </div>
    </section>
    <section className={sectionClass}>
      <SectionHeading number="۲" title="قیمت‌گذاری" description="مبنای قیمت‌گذاری را انتخاب کنید؛ سپس قیمت فروش همین تنوع را وارد کنید. (الزامی)" />
      <div className="flex flex-col gap-3 lg:flex-row-reverse">
        {[
          ["free", "قیمت‌گذاری آزاد", "بدون محدودیت قیمت مصوب؛ قیمت فروش را خودتان تعیین کنید."],
          ["mrp_rate", "قیمت مصوب روی کالا", "قیمت درج‌شده روی کالا را مبنا قرار دهید؛ مبلغ فروش نباید بیشتر از آن باشد."],
          ["fixed_rate", "قیمت مصوب نظارتی", "مبلغ مصوب مرجع نظارتی را وارد کنید؛ فروش بالاتر از آن مجاز نیست."],
        ].map(([value, title, description]) => <button key={value} type="button" aria-pressed={pricing === value} onClick={() => setPricing(value)} className={`flex gap-3 rounded-xl border p-4 text-right lg:flex-1 ${pricing === value ? "border-primary-200 bg-primary-50" : "border-border-default bg-surface"}`}>
          <span className="flex size-5 shrink-0 items-center justify-center"><span className={`flex size-5 items-center justify-center rounded-full border ${pricing === value ? "border-primary" : "border-border-default"}`}>{pricing === value && <span className="size-2.5 rounded-full bg-primary" />}</span></span>
          <span className="flex flex-col gap-1"><span className={`text-body ${pricing === value ? "text-primary" : "text-text-primary"}`}>{title}</span><span className="text-caption text-text-secondary">{description}</span></span>
        </button>)}
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3"><label className="flex flex-col gap-2 text-body text-text-secondary">قیمت فروش (الزامی) · تومان<input inputMode="numeric" value={price} onChange={event => setPrice(event.target.value)} className={fieldClass} aria-invalid={Boolean(errors.price)} placeholder="مبلغ را به تومان وارد کنید" /><FieldError>{errors.price}</FieldError><span className="text-caption text-text-muted">این قیمت برای هر دستگاه از تنوع انتخاب‌شده ثبت می‌شود.</span></label></div>
      {(variant?.min_approved_price != null || variant?.max_approved_price != null || (pricing === "mrp_rate" && variant?.printed_price != null)) && <div className="flex flex-col gap-1 text-caption text-text-secondary">
        {variant?.min_approved_price != null && <p>حداقل قیمت مجاز · {formatPrice(Number(variant.min_approved_price) / 10)} تومان</p>}
        {variant?.max_approved_price != null && <p>حداکثر قیمت مجاز · {formatPrice(Number(variant.max_approved_price) / 10)} تومان</p>}
        {pricing === "mrp_rate" && variant?.printed_price != null && <p>قیمت روی کالا · {formatPrice(Number(variant.printed_price) / 10)} تومان</p>}
      </div>}
      {variant?.competitor_price != null && <div className="flex min-h-10 items-center gap-2 rounded-lg bg-success-strong/10 px-4 py-2 text-body text-success-strong">
        <Image src="/assets/images/seller/products/figma/price-comparison.svg" alt="" width={24} height={24} />
        کم‌ترین قیمت اعلام شده توسط سایر فروشندگان {formatPrice(Number(variant.competitor_price) / 10)} تومان
      </div>}
    </section>
    <section className={sectionClass}>
      <SectionHeading number="۳" title="موجودی در شعب" description="موجودی قابل فروش همین تنوع را برای هر شعبه وارد کنید. حداقل یک شعبه الزامی است." />
      <FieldError>{errors.branches}</FieldError>
      <FieldError>{errors.quantity}</FieldError>
      {storeError && <div role="alert" className="flex items-center gap-3 text-small text-error">{storeError}<button type="button" className="text-primary underline" onClick={retryOptions}>تلاش دوباره</button></div>}
      {branches.map(branch => <div key={branch.key} className="flex flex-col gap-4 rounded-xl bg-surface-subtle p-4 lg:flex-row lg:items-start">
        <div className="flex-1"><SelectField label="شعبه" placeholder="انتخاب شعبه" disabled={Boolean(branch.id)} value={branch.storeId}
          options={branch.id && branch.storeName ? [{ value: String(branch.storeId), label: branch.storeName }] : stores.filter(store => String(store.id) === String(branch.storeId) || !branches.some(item => String(item.storeId) === String(store.id))).map(store => ({ value: String(store.id), label: store.name }))}
          onChange={value => setBranches(previous => previous.map(item => item.key === branch.key ? { ...item, storeId: Number(value) || "" } : item))} />
          {branch.id && <p className="mt-2 text-caption text-text-muted">شعبه پیش‌نویس ثبت‌شده قابل تغییر نیست.</p>}
        </div>
        <label className="flex flex-col gap-2 text-body text-text-secondary lg:w-56">موجودی قابل فروش<input disabled={branch.published} aria-invalid={Boolean(errors.quantity)} inputMode="numeric" value={branch.quantity} onChange={event => setBranches(previous => previous.map(item => item.key === branch.key ? { ...item, quantity: event.target.value } : item))} className={fieldClass} /></label>
        {branch.published && <span className="text-small text-success">ثبت نهایی شد</span>}
        {!branch.id && <button type="button" onClick={() => setBranches(previous => previous.filter(item => item.key !== branch.key))} aria-label="حذف شعبه" className="min-h-12 rounded-lg px-3 text-error"><TrashIcon size={20} /></button>}
      </div>)}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="rounded-lg bg-primary-50 px-4 py-2 text-small text-primary">مجموع موجودی: {branches.reduce((total, item) => total + (numeric(item.quantity) || 0), 0).toLocaleString("fa-IR")} عدد در {branches.length.toLocaleString("fa-IR")} شعبه</p>
        <button type="button" onClick={addBranch} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-default px-6 text-body text-primary"><PlusIcon size={20} />افزودن شعبه</button>
      </div>
    </section>
    <section className={sectionClass}>
      <SectionHeading number="۴" title="روش فروش و تعهدات تحویل" description="با انتخاب روش فروش، فقط شرایط تحویل مرتبط را تکمیل کنید. (الزامی)" />
      <div className="flex min-h-12 flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">{[["online", "آنلاین"], ["in_person", "حضوری"], ["both", "آنلاین و حضوری"]].map(([value, label]) => <label key={value} className="flex items-center gap-2 text-small"><FigmaRadio name="registration-sale-mode" checked={saleMode === value} onChange={() => setSaleMode(value)} />{label}</label>)}</div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <div className="flex flex-col gap-4 rounded-xl bg-surface-subtle p-4 lg:col-start-2 lg:row-start-1">
          <h3 className="text-h5 font-normal">فروش آنلاین · ارسال سفارش</h3>
          {shippingError && <div role="alert" className="flex items-center gap-3 text-small text-error">{shippingError}<button type="button" className="text-primary underline" onClick={retryOptions}>تلاش دوباره</button></div>}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="lg:order-2"><SelectField label="روش ارسال" placeholder="انتخاب روش ارسال" value={shippingMethod} onChange={setShippingMethod} error={errors.shippingMethod}
              options={shippingMethods.map(method => ({ value: String(method.id), label: method.name }))} /></div>
            <div className="lg:order-1"><SelectField label="آماده‌سازی و ارسال" value={shippingDays} onChange={setShippingDays}
              options={[{ value: "0", label: "ارسال همان روز" }, { value: "1", label: "۱ روز کاری" }, { value: "2", label: "۲ روز کاری" }, ...(!['0', '1', '2'].includes(shippingDays) ? [{ value: shippingDays, label: `${shippingDays} روز کاری` }] : [])]} /></div>
          </div>
          <p className="text-caption text-text-muted">این زمان تا تحویل به شرکت حمل است، نه زمان رسیدن به خریدار.</p>
          <label className="flex items-start gap-2 text-small"><FigmaCheckbox checked={shippingCommitment} onChange={event => setShippingCommitment(event.target.checked)} />متعهد می‌شوم سفارش را در زمان اعلام‌شده آماده و ارسال کنم و کد رهگیری را در سفارش ثبت کنم.</label>
          <FieldError>{errors.shippingCommitment}</FieldError>
        </div>
        <div className="flex flex-col gap-4 rounded-xl bg-surface-subtle p-4 lg:col-start-1 lg:row-start-1">
          <h3 className="text-h5 font-normal">فروش حضوری · تحویل در شعبه</h3>
          <SelectField label="زمان آماده‌سازی برای تحویل" value={pickupDays} onChange={setPickupDays}
            options={[{ value: "0", label: "همان روز · در ساعات کاری شعبه" }, { value: "1", label: "۱ روز کاری" }, { value: "2", label: "۲ روز کاری" }, ...(!['0', '1', '2'].includes(pickupDays) ? [{ value: pickupDays, label: `${pickupDays} روز کاری` }] : [])]} />
          <p className="text-caption text-text-muted">تحویل حضوری فقط در شعب دارای موجودی انجام می‌شود.</p>
          <label className="flex items-start gap-2 text-small"><FigmaCheckbox checked={pickupCommitment} onChange={event => setPickupCommitment(event.target.checked)} />متعهد می‌شوم کالا را در زمان اعلام‌شده آماده کنم و در شعبه منتخب به خریدار تحویل دهم.</label>
          <FieldError>{errors.pickupCommitment}</FieldError>
        </div>
      </div>
    </section>
    <footer className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-3 lg:flex-row">
        <button type="button" disabled={saving} onClick={() => save("published")} className="min-h-12 rounded-xl bg-primary px-6 text-body text-text-on-primary disabled:opacity-50">ثبت نهایی محصول</button>
        <button type="button" disabled={saving || branches.some(branch => branch.published)} onClick={() => save("draft")} className="min-h-12 rounded-xl border border-primary px-6 text-body text-primary disabled:opacity-50">ذخیره پیش‌نویس</button>
      </div>
      <button type="button" disabled={saving} onClick={onBack} className="min-h-12 rounded-xl border border-border-default bg-surface px-6 text-body text-text-secondary">انصراف</button>
    </footer>
    {hasPublished && <p role="status" className="text-small text-text-secondary">برخی شعب ثبت نهایی شده‌اند. ثبت نهایی را برای شعب باقی‌مانده ادامه دهید.</p>}
  </div>;
}
