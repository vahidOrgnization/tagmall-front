"use client";

import { BoxShieldIcon, DesktopMonitorIcon, MobilePhoneIcon } from "@/icons";

export function SellerSessions() {
  return (
    <section
      aria-labelledby="seller-sessions-title"
      className="flex flex-col gap-4 rounded-xl bg-surface p-4 lg:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary">
          <BoxShieldIcon size={20} />
        </span>
        <h2 id="seller-sessions-title" className="text-body [font-weight:325] text-text-primary lg:text-[18px] lg:leading-[28px]">
          نشست‌های فعال شما
        </h2>
      </div>
      <div className="border-t border-border-subtle" />
      <p className="text-small text-text-secondary">
        لیست دستگاه‌هایی که در حال حاضر به حساب کاربری شما متصل هستند. در صورت وجود فعالیت مشکوک،
        دسترسی آن‌ها را مسدود کنید.
      </p>

      <div className="overflow-hidden rounded-lg border border-border-default">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-subtle p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
              <DesktopMonitorIcon size={20} className="hidden lg:block" />
              <MobilePhoneIcon size={20} className="lg:hidden" />
            </span>
            <div>
              <p className="text-small text-text-primary">نشست فعلی</p>
              <p className="text-caption text-text-muted">نشست تأییدشدهٔ حساب فروشنده</p>
            </div>
          </div>
          <span className="rounded-md bg-success/10 px-3 py-1 text-caption text-success-strong">
            دستگاه فعلی شما
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p role="status" className="text-small text-text-muted">
          اطلاعات سایر نشست‌ها و امکان مسدودسازی آن‌ها در حال حاضر در دسترس نیست.
        </p>
        <button
          type="button"
          disabled
          className="rounded-lg border border-error/30 px-4 py-3 text-small text-error disabled:opacity-60"
        >
          مسدود کردن دسترسی
        </button>
      </div>
    </section>
  );
}
