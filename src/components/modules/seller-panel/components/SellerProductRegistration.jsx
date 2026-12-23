"use client";

import { useState } from "react";
import Link from "next/link";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CheckCircleIcon, CloseIcon } from "@/icons";
import SellerProductSearch from "./SellerProductSearch";
import SellerProductRegistrationForm from "./SellerProductRegistrationForm";

export default function SellerProductRegistration() {
  const session = useSellerSession();
  const [selection, setSelection] = useState(null);
  const [success, setSuccess] = useState(false);

  function returnToSearch() {
    setSelection(null);
    setSuccess(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectProduct(product, draft) {
    setSelection({ product, draft });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return <div dir="rtl" className="flex w-full flex-1 flex-col gap-6 px-4 py-6 pb-24 lg:px-10 lg:py-10 lg:pb-10 text-right">
    <header className={selection ? "flex flex-col gap-1" : "hidden flex-col gap-1 lg:flex"}>
      <h1 className="text-h4 font-medium text-text-primary"><span className="lg:hidden">ثبت کالا</span><span className="hidden lg:inline">پنل فروشگاه تگ مال</span></h1>
      <p className="text-mobile-caption text-text-muted lg:text-caption">{session?.summary?.server_time?.jalali_formatted}</p>
    </header>
    {selection ? <>
      <p className="text-small text-text-secondary">داشبورد فروشنده / محصولات من / شناسنامه کالا</p>
      <SellerProductRegistrationForm product={selection.product} draft={selection.draft} onBack={returnToSearch} onPublished={() => setSuccess(true)} />
    </> : <SellerProductSearch onSelect={selectProduct} date={session?.summary?.server_time?.jalali_formatted} />}
    <Dialog open={success} onOpenChange={open => { if (!open) returnToSearch(); }}>
      <DialogContent dir="rtl" showCloseButton={false} overlayClassName="theme-new yekan-bakh-ui bg-text-primary/40! backdrop-blur-none!" className="theme-new yekan-bakh-ui max-w-md rounded-card bg-surface px-0! py-0! sm:max-w-lg lg:max-w-lg max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-3xl max-sm:rounded-b-none">
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-border-default sm:hidden" />
        <div className="mx-6 flex items-center justify-between gap-3 border-b border-border-default py-6 max-sm:hidden">
          <DialogTitle className="text-h5 font-medium text-text-primary">وضعیت ثبت محصول</DialogTitle>
          <DialogClose asChild><button type="button" aria-label="بستن" className="flex size-11 items-center justify-center rounded-xl bg-surface-subtle text-text-primary"><CloseIcon size={22} /></button></DialogClose>
        </div>
        <div className="flex flex-col items-center gap-4 p-6 text-center max-sm:pb-0">
          <span className="flex size-18 items-center justify-center rounded-3xl bg-success-strong/10 text-success-strong"><CheckCircleIcon variant="plain" size={36} /></span>
          <h2 className="text-h4 font-medium text-text-primary max-sm:text-body">تنوع محصول با موفقیت ثبت شد</h2>
          <DialogDescription className="text-small text-text-secondary">کاربر محترم محصول شما با موفقیت ثبت و به مشتریان نمایش داده می‌شود؛ جهت ویرایش محصول از صفحه محصولات من اقدام کنید.</DialogDescription>
        </div>
        <div className="flex flex-col gap-3 p-6 max-sm:gap-2 max-sm:pt-5 max-sm:pb-4">
          <button type="button" onClick={returnToSearch} className="min-h-12 rounded-xl bg-primary px-4 text-body text-text-on-primary">افزودن تنوع دیگر</button>
          <Link href="/seller/products" className="flex min-h-12 items-center justify-center rounded-xl border border-border-default text-body text-text-secondary">محصولات من</Link>
        </div>
      </DialogContent>
    </Dialog>
  </div>;
}
