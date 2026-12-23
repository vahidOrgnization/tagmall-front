"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { toEnglishNumber } from "@/lib/client/utils";
import { shebaBankCodes } from "@/lib/client/banks";
import { extendTailwindMerge } from "tailwind-merge";
import SellerFinancialReport from "./SellerFinancialReport";
import SellerWallet from "./SellerWallet";
import useSellerProfileSection from "@/hooks/useSellerProfileSection";
import { SellerSessions } from "./SellerSessions";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FigmaDropdown,
  FigmaBankDropdown,
  FigmaPhoneFieldContainer,
  FigmaRadio,
  FigmaTextInput,
} from "@/components/ui/figma-inputs";
import {
  EditIcon,
  GalleryIcon,
  MessageTextIcon,
  PlusSimpleIcon,
  ReceiptIcon,
  ShareIcon,
  StoreIcon,
  SupportIcon,
  CheckCircleIcon,
  CloseCircleIcon,
} from "@/icons";

// Register project typography tokens so class merging keeps font sizes and colors distinct.
export const mergeProfileClasses = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: ["display", "h1", "h2", "h3", "h4", "h5", "body", "small", "caption", "label"],
        },
      ],
    },
  },
});

const PROFILE_SECTIONS = [
  {
    id: "contact",
    title: "اطلاعات ارتباطی:",
    icon: SupportIcon,
    fields: [
      { label: "شماره تماس", contactType: "phone" },
      { label: "شماره تلفن ثابت" },
      {
        label: "پست الکترونیک شرکتی",
        contactType: "email",
      },
      {
        label: "نشانی های اینترنتی ( ip )",
      },
    ],
  },
  {
    id: "finance",
    title: "اطلاعات مالی",
    icon: ReceiptIcon,
    fields: [
      { label: "نام بانک", dropdown: true },
      { label: "شماره حساب بانکی" },
      { label: "شماره کارت" },
      { label: "شماره شبا (IBAN)", bankDropdown: true },
    ],
  },
];

const SOCIAL_FIELDS = [
  { label: "اینستاگرام", strong: true },
  { label: "تلگرام" },
  { label: "وب‌سایت" },
];

export function SectionHeader({
  title,
  Icon,
  action,
  className = "",
  titleClassName,
  iconClassName,
  iconSize = 20,
  titleGroupClassName,
}) {
  return (
    <div className={mergeProfileClasses("flex h-10 items-center justify-between gap-3", className)}>
      <div className={mergeProfileClasses("flex items-center gap-3", titleGroupClassName)}>
        <span
          className={mergeProfileClasses(
            "flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-text-secondary",
            iconClassName,
          )}
        >
          <Icon size={iconSize} />
        </span>
        <h2
          className={mergeProfileClasses(
            "text-body [font-weight:325] text-text-primary",
            titleClassName,
          )}
        >
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

function ProfileField({
  label,
  value = "",
  dropdown,
  contactType,
  bankDropdown,
  required = true,
  strong = false,
  readOnly = false,
}) {
  const [selectedValue, setSelectedValue] = useState(value);
  const fieldId = `seller-profile-${label}`;

  if (contactType) {
    return (
      <FigmaPhoneFieldContainer
        type={contactType}
        label={label}
        required={required}
        size="medium"
        className="w-full min-w-0"
        triggerClassName="rounded-lg bg-surface-subtle px-3"
        valueClassName="text-[14px] leading-[22px] text-text-disabled!"
        modalClassName="theme-new yekan-bakh-ui"
        onRequestCode={() => {
          toast.error("ارسال کد تأیید در حال حاضر در دسترس نیست");
          return false;
        }}
        defaultValue={value}
        defaultOptions={[{ id: value, value }]}
      />
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-2 text-small [font-weight:325] text-text-secondary">
      <span className="flex items-center justify-start gap-1">
        <label htmlFor={fieldId}>{label}</label>
        {required && <span className="font-[family-name:Inter,sans-serif] text-[14px] font-normal text-error">*</span>}
      </span>
      <div className="relative block">
        {bankDropdown ? (
          <FigmaBankDropdown
            id={fieldId}
            label={label}
            size="medium"
            className="w-full min-w-0"
            triggerClassName="rounded-lg bg-surface-subtle px-3"
            valueClassName="text-[14px] leading-[22px] text-text-disabled!"
            defaultValue={value ? "current" : ""}
            defaultAccounts={value ? [{ id: "current", label: value }] : []}
            onAddAccount={async (iban) => {
              const normalized = toEnglishNumber(iban).replace(/[\s-]/g, "").toUpperCase();
              if (!/^IR\d{24}$/.test(normalized)) {
                toast.error("شماره شبا را به‌درستی وارد کنید");
                return { success: false };
              }
              return { success: true, account: { id: normalized, label: normalized } };
            }}
          />
        ) : dropdown ? (
          <FigmaDropdown
            id={fieldId}
            aria-label={label}
            placeholder="انتخاب کنید"
            size="medium"
            className="w-full"
            triggerClassName="h-12 rounded-lg bg-surface-subtle px-3 text-right text-[14px] leading-[22px] [font-weight:400] focus-visible:border-primary focus-visible:outline-none"
            selectedLabelClassName={`text-[14px] leading-[22px] tracking-normal [font-weight:325] ${strong ? "text-text-primary!" : "text-text-disabled!"}`}
            selectedLabelDir="auto"
            selectedLabelLang={/[A-Za-z0-9]/.test(value) ? "en" : "fa"}
            menuClassName="h-auto min-h-0 py-2"
            optionClassName="h-8"
            optionLabelClassName="text-[14px] leading-[22px] tracking-normal font-[YekanBakhUI] [font-weight:400] text-text-primary!"
            optionLabelDir="auto"
            optionLabelLang={/[A-Za-z0-9]/.test(value) ? "en" : "fa"}
            value={selectedValue}
            onChange={setSelectedValue}
            options={Object.values(shebaBankCodes).map(({ name }) => ({ label: name, value: name }))}
          />
        ) : (
          <FigmaTextInput
            id={fieldId}
            aria-label={label}
            defaultValue={value}
            readOnly={readOnly}
            placeholder="—"
            width="100%"
            size="medium"
            dir="auto"
            lang={/[A-Za-z0-9]/.test(value) ? "en" : "fa"}
            className="w-full"
            controlClassName="h-12 rounded-lg bg-surface-subtle px-3 focus-within:border-primary"
            inputClassName={`text-[14px] leading-[22px] [font-weight:325] text-right ${strong ? "text-text-primary!" : "text-text-disabled!"}`}
          />
        )}
      </div>
    </div>
  );
}

export function ProfileCard({
  children,
  className = "",
  radiusClassName = "rounded-card",
  ...props
}) {
  return (
    <section
      className={mergeProfileClasses(radiusClassName, "bg-surface p-5 lg:p-7", className)}
      {...props}
    >
      {children}
    </section>
  );
}

function ProfileFormSection({ section }) {
  const Icon = section.icon;

  return (
    <ProfileCard>
      <SectionHeader title={section.title} Icon={Icon} />
      <div className="mt-5 border-t border-border-subtle pt-[19px]">
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 lg:grid-cols-2">
          {section.fields.map((field) => (
            <div key={field.label} className={field.full ? "lg:col-start-1" : ""}>
              <ProfileField {...field} />
            </div>
          ))}
        </div>
      </div>
    </ProfileCard>
  );
}

function ProfileIdentityCard({ session }) {
  const company = session?.seller?.company;
  const user = session?.user;
  const store = session?.summary?.stores?.find((item) => item.is_primary);
  return (
    <ProfileCard>
      <SectionHeader title="اطلاعات هویتی" Icon={StoreIcon} titleClassName="text-[14px] leading-[22px] [font-weight:325] lg:text-[16px] lg:leading-[26px]" />
      <div className="mt-5 border-t border-border-subtle pt-[19px]">
        {company && (
          <>
            <h3 className="mb-4 text-body [font-weight:325]">اطلاعات هویتی شرکت:</h3>
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 lg:grid-cols-2">
              <ProfileField readOnly label="نام شرکت" value={company.name} />
              <ProfileField readOnly label="شناسه ملی شرکت" value={company.national_id} />
              <ProfileField readOnly label="کد اقتصادی" />
            </div>
          </>
        )}
        <h3 className="mb-4 mt-4 text-body [font-weight:325]">اطلاعات هویتی شما:</h3>
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 lg:grid-cols-2">
          <ProfileField readOnly label="نام" value={user?.name} />
          <ProfileField readOnly label="نام خانوادگی" value={user?.family} />
          <ProfileField readOnly label="کد ملی" />
          <ProfileField readOnly label="تاریخ تولد" />
        </div>
        <h3 className="mb-4 mt-4 text-body [font-weight:325]">اطلاعات فروشگاه:</h3>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ProfileField readOnly label="نام فروشگاه" value={store?.name} />
        </div>
        <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-xl border border-dashed border-border-default p-4 lg:h-[110px] lg:flex-row lg:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-text-secondary">
              <EditIcon size={24} />
            </span>
            <div className="text-right">
              <h3 className="text-body [font-weight:325] text-text-primary lg:text-h5 lg:leading-[28px] lg:[font-weight:325]">
                در اطلاعات هویتی شرکت تغییری داشتید؟
              </h3>
              <p className="mt-1 text-small text-text-muted">
                اطلاعات پس از بررسی آخرین روزنامه رسمی ویرایش می شود
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toast.error("ثبت درخواست ویرایش فعلاً در دسترس نیست")}
            className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 text-small font-semibold text-text-on-primary transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:text-body lg:[font-weight:325]"
          >
            <span>درخواست ویرایش اطلاعات</span>
            <MessageTextIcon size={20} />
          </button>
        </div>
      </div>
    </ProfileCard>
  );
}

function SellerPermits() {
  const requestPermit = () => toast.error("سرویس مجوزهای فروش هنوز در دسترس نیست");

  return (
    <ProfileCard>
      <SectionHeader
        title="مجوزها"
        Icon={ReceiptIcon}
        titleClassName="text-[14px] leading-[22px] [font-weight:325] lg:text-[16px] lg:leading-[26px]"
        className="h-11"
        action={
          <button
            type="button"
            onClick={requestPermit}
            className="hidden h-11 items-center gap-2 rounded-md bg-primary px-4 text-small font-semibold text-text-on-primary hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:flex"
          >
            افزودن مجوز فروش
            <PlusSimpleIcon size={20} />
          </button>
        }
      />
      <div className="mt-5 border-t border-border-subtle pt-6">
        <p role="status" className="text-small text-text-muted">
          اطلاعات مجوزها از سرویس دریافت نشده است.
        </p>
        <button
          type="button"
          onClick={requestPermit}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-small text-text-on-primary hover:bg-primary-600 lg:hidden"
        >
          <PlusSimpleIcon size={20} />
          افزودن مجوز فروش
        </button>
      </div>
    </ProfileCard>
  );
}

function SellerSocialLinks() {
  return (
    <ProfileCard>
      <SectionHeader title="شبکه‌های اجتماعی و وب‌سایت" Icon={ShareIcon} titleClassName="text-[14px] leading-[22px] [font-weight:325] lg:text-[16px] lg:leading-[26px]" />
      <div className="mt-5 space-y-4 border-t border-border-subtle pt-[19px]">
        {SOCIAL_FIELDS.map((field) => (
          <ProfileField key={field.label} {...field} required={false} />
        ))}
      </div>
    </ProfileCard>
  );
}

function ProfileLogoCard({
  logo,
  logoInput,
  handleLogoSelection,
  session,
  setLogoRulesOpen,
  compact = false,
}) {
  return (
    <ProfileCard
      className={
        compact
          ? "flex flex-col gap-6 rounded-xl p-6"
          : "flex flex-col gap-6 rounded-xl p-6 lg:p-10"
      }
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative size-[60px] shrink-0">
          {logo ? (
            <Image
              src={logo}
              alt="لوگوی فروشگاه"
              fill
              sizes="60px"
              unoptimized
              className="rounded-circle object-cover"
            />
          ) : (
            <span className="flex size-full items-center justify-center rounded-circle bg-primary-50 text-primary">
              <StoreIcon size={24} />
            </span>
          )}
          <button
            type="button"
            aria-label="ویرایش تصویر فروشگاه"
            onClick={() => logoInput.current?.click()}
            className="absolute left-[18px] top-[44px] z-10 flex size-[26px] items-center justify-center rounded-full border border-primary bg-surface text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <EditIcon size={12} />
          </button>
        </div>
        <div className="min-w-0 text-right">
          <h2 className="text-h5 [font-weight:325] leading-[28px] text-text-primary lg:hidden">
            {session?.summary?.user?.full_name || session?.seller?.seller_name || "فروشنده"}
          </h2>
          <h2 className="hidden text-h5 [font-weight:325] leading-[28px] text-text-primary lg:block">
            تصویر و لوگو فروشگاه
          </h2>
          <button
            type="button"
            onClick={() => setLogoRulesOpen(true)}
            className="mt-2 text-small text-text-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            قوانین آپلود تصویر
          </button>
        </div>
      </div>
      <input
        ref={logoInput}
        type="file"
        accept="image/*"
        onChange={handleLogoSelection}
        className="hidden"
        aria-label="انتخاب لوگوی فروشگاه"
      />
      <div className={compact ? "hidden" : "hidden flex-col gap-3 lg:flex"}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-body text-text-primary">افزودن تصویر جدید</span>
          <button type="button" onClick={() => setLogoRulesOpen(true)} className="text-caption text-text-muted hover:text-primary">
            قوانین آپلود عکس
          </button>
        </div>
        <button
          type="button"
          onClick={() => logoInput.current?.click()}
          className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-default bg-surface-subtle text-body text-text-primary hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <GalleryIcon size={24} />
          آپلود تصویر
        </button>
      </div>
    </ProfileCard>
  );
}

function SellerSettings({ store }) {
  const [settings, setSettings] = useState({
    storeActive: store?.is_active ?? null,
    receiveMessages: null,
  });
  const rows = [
    {
      key: "storeActive",
      title: "فعالیت و نمایش فروشگاه",
      icon: StoreIcon,
      iconSize: 22,
      settingTitle: "وضعیت فعال بودن فروشگاه",
      description: "فعال یا غیرفعال بودن فروشگاه را برای کاربران مشخص کنید.",
    },
    {
      key: "receiveMessages",
      title: "ارتباط با کاربران",
      icon: MessageTextIcon,
      iconSize: 24,
      settingTitle: "امکان دریافت پیام از کاربر",
      description:
        "اجازه دهید کاربران برای فروشگاه پیام بفرستند؛ این گزینه مربوط به دریافت پیام است.",
    },
  ];

  const submit = (event) => {
    event.preventDefault();
    toast.error(
      "ذخیرهٔ تنظیمات فروشگاه هنوز به سرویس متصل نیست؛ تغییرات فقط در پیش‌نمایش این صفحه هستند.",
      { className: "theme-new yekan-bakh-ui" },
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" aria-label="تنظیمات فروشگاه">
      {rows.map((row) => (
        <ProfileCard
          key={row.key}
          aria-label={row.title}
          className="flex flex-col gap-4 p-6 lg:p-6"
        >
          <SectionHeader
            title={row.title}
            Icon={row.icon}
            iconSize={row.iconSize}
            iconClassName={`rounded-none bg-transparent text-primary ${row.key === "storeActive" ? "size-[22px]" : "size-6"}`}
            titleClassName="text-body [font-weight:325] leading-[26px] lg:text-h5 lg:[font-weight:450]"
            titleGroupClassName="gap-2"
            className={
              row.key === "storeActive"
                ? "h-auto min-h-7 flex-wrap lg:h-7 lg:flex-nowrap"
                : "h-auto min-h-[26px] flex-wrap lg:h-[26px] lg:flex-nowrap"
            }
            action={
              row.key === "storeActive" ? (
                <span
                  role="status"
                  dir="ltr"
                  className={`inline-flex min-h-7 min-w-[142px] items-center justify-center gap-[6px] rounded-md px-[10px] py-[5px] text-caption ${settings.storeActive === null ? "bg-surface-subtle text-text-muted" : settings.storeActive ? "bg-success-strong/10 text-success-strong" : "bg-error/10 text-error"}`}
                >
                  <span>
                    {settings.storeActive === null
                      ? "وضعیت نامشخص"
                      : settings.storeActive
                        ? "فروشگاه فعال است"
                        : "فروشگاه غیرفعال است"}
                  </span>
                  {settings.storeActive === null ? null : settings.storeActive ? (
                    <CheckCircleIcon size={14} />
                  ) : (
                    <CloseCircleIcon size={14} />
                  )}
                </span>
              ) : (
                <span className="text-caption text-text-muted">۲ تنظیم مستقل</span>
              )
            }
          />
          <div className="h-px bg-border-subtle" />
          <div className="flex min-h-[52px] flex-col items-start justify-between gap-4 lg:flex-row lg:items-center lg:gap-8">
            <div className="min-w-0 flex-1">
              <h3 id={`seller-setting-${row.key}`} className="text-body">
                {row.settingTitle}
              </h3>
              <p
                id={`seller-setting-${row.key}-description`}
                className="mt-1 text-small text-text-secondary"
              >
                {row.description}
              </p>
            </div>
            <fieldset
              aria-labelledby={`seller-setting-${row.key}`}
              aria-describedby={`seller-setting-${row.key}-description`}
              className="m-0 flex h-10 w-48 shrink-0 items-center gap-1 rounded-lg border border-border-default bg-surface-subtle p-[3px]"
            >
              <legend className="sr-only">{row.settingTitle}</legend>
              {[
                { value: true, label: "فعال" },
                { value: false, label: "غیرفعال" },
              ].map((option) => (
                <label
                  key={option.label}
                  className="relative flex h-8 w-[90px] shrink-0 cursor-pointer"
                >
                  <FigmaRadio
                    name={`seller-${row.key}`}
                    value={String(option.value)}
                    checked={settings[row.key] === option.value}
                    onChange={() =>
                      setSettings((current) => ({
                        ...current,
                        [row.key]: option.value,
                      }))
                    }
                    className="peer sr-only"
                  />
                  <span className="flex size-full items-center justify-center rounded-md text-small text-text-muted transition-colors peer-checked:bg-primary peer-checked:text-text-on-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary motion-reduce:transition-none">
                    {option.label}
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
        </ProfileCard>
      ))}
      <footer className="flex flex-wrap items-center gap-3" dir="ltr">
        <button
          type="submit"
          className="flex h-11 w-[159px] items-center justify-center gap-2 rounded-lg bg-primary px-6 text-small text-text-on-primary transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
          dir="rtl"
        >
          <CheckCircleIcon size={18} variant="plain" />
          <span>ذخیره تغییرات</span>
        </button>
        <button
          type="button"
          onClick={() => setSettings({ storeActive: store?.is_active ?? null, receiveMessages: null })}
          className="h-11 w-[83px] rounded-lg border border-border-default bg-surface px-5 text-small text-text-secondary transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
        >
          انصراف
        </button>
      </footer>
    </form>
  );
}

export default function SellerProfile() {
  const session = useSellerSession();
  const section = useSellerProfileSection();
  const [logo, setLogo] = useState(null);
  const [logoRulesOpen, setLogoRulesOpen] = useState(false);
  const logoInput = useRef(null);
  const logoUrl = useRef(null);

  useEffect(
    () => () => {
      if (logoUrl.current) URL.revokeObjectURL(logoUrl.current);
    },
    [],
  );

  const handleLogoSelection = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("یک فایل تصویری انتخاب کنید.");
      return;
    }
    if (logoUrl.current) URL.revokeObjectURL(logoUrl.current);
    logoUrl.current = URL.createObjectURL(file);
    setLogo(logoUrl.current);
    toast("تصویر فقط برای پیش‌نمایش انتخاب شد.");
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    toast.error("ذخیره اطلاعات پروفایل فعلاً به سرویس متصل نیست");
  };
  const resetLogo = () => {
    if (logoUrl.current) URL.revokeObjectURL(logoUrl.current);
    logoUrl.current = null;
    setLogo(null);
  };

  const titles = {
    details: "مشخصات",
    financial: "گزارش مالی",
    wallet: "کیف پول اعتباری",
    sessions: "نشست‌های فعال",
    settings: "تنظیمات",
  };
  const subpage = Object.hasOwn(titles, section) ? section : "details";

  return (
    <div className="mx-auto w-full max-w-[1140px] px-4 pb-10 pt-8 lg:px-10 lg:pt-10">
      <header className="mb-6 flex h-[52px] items-center justify-between">
        <div className="text-right">
          <h1 className="text-h4 [font-weight:450] text-text-primary">
            <span className="lg:hidden">{titles[subpage]}</span>
            <span className="hidden lg:inline">پنل فروشگاه تگ مال</span>
          </h1>
          <p className="text-caption text-text-muted">
            {session?.summary?.server_time?.jalali_formatted}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-6">
        {subpage === "financial" && <SellerFinancialReport />}
        {subpage === "wallet" && <SellerWallet />}
        {subpage === "settings" && <SellerSettings store={session?.summary?.stores?.find((item) => item.is_primary)} />}
        {subpage === "sessions" && (
          <>
            <ProfileLogoCard
              logo={logo}
              logoInput={logoInput}
              handleLogoSelection={handleLogoSelection}
              session={session}
              setLogoRulesOpen={setLogoRulesOpen}
              compact
            />
            <SellerSessions />
          </>
        )}
        {subpage === "details" && (
          <form className="flex flex-col gap-6" onSubmit={handleSubmit} onReset={resetLogo}>
            <ProfileLogoCard
              logo={logo}
              logoInput={logoInput}
              handleLogoSelection={handleLogoSelection}
              session={session}
              setLogoRulesOpen={setLogoRulesOpen}
            />

            <ProfileIdentityCard session={session} />

            {PROFILE_SECTIONS.map((section) => (
              <ProfileFormSection
                key={section.id}
                section={{
                  ...section,
                  fields: section.fields.map((field) => ({
                    ...field,
                    value:
                      section.id === "contact" && field.contactType === "email"
                        ? session?.user?.email || ""
                        : section.id === "contact" && field.contactType === "phone"
                          ? session?.user?.mobile || ""
                          : "",
                  })),
                }}
              />
            ))}

            <SellerPermits />
            <SellerSocialLinks />

            <div className="flex items-center gap-4" dir="ltr">
              <button
                type="submit"
                dir="rtl"
                className="h-[50px] rounded-md bg-primary px-8 text-body [font-weight:325] text-text-on-primary transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                ذخیره تغییرات
              </button>
              <button
                type="reset"
                dir="rtl"
                className="h-[50px] rounded-md border border-border-default bg-surface px-8 text-body [font-weight:325] text-text-secondary transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                انصراف
              </button>
            </div>
          </form>
        )}
      </div>
      <Dialog open={logoRulesOpen} onOpenChange={setLogoRulesOpen}>
        <DialogContent className="theme-new yekan-bakh-ui bg-surface" overlayClassName="theme-new yekan-bakh-ui" dir="rtl">
          <DialogHeader>
            <DialogTitle>قوانین آپلود تصویر</DialogTitle>
            <DialogDescription>
              برای مشاهده پیش‌نمایش یک فایل تصویری انتخاب کنید. بارگذاری و ذخیره تصویر هنوز به سرویس
              متصل نیست.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
