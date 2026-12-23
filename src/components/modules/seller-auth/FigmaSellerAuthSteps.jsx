"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { isValidIranianMobile, isValidIranianNationalCode } from "@/lib/client/validations";
import { toEnglishNumber } from "@/lib/client/utils";
const styles = {
  otpStep: "flex min-h-[434.61383px] w-full min-w-0 flex-col gap-6 [@media(max-width:480px)]:min-h-[381.61383px]",
  backRow: "flex h-[25px] w-full shrink-0 justify-start [@media(max-width:480px)]:hidden",
  backButton: "flex size-[25px] items-center justify-center border-0 bg-transparent p-0 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
  backIcon: "block size-[25px] rotate-180",
  header: "flex h-[191.899536px] w-full shrink-0 flex-col gap-3 [@media(max-width:480px)]:h-[187.899536px]",
  logoSlot: "flex h-[115.8995285px] w-full shrink-0 items-center justify-center",
  logo: "block h-[65.8995285px] w-[170.18px] shrink-0",
  headerCopy: "flex h-16 w-full shrink-0 flex-col items-end gap-3 [@media(max-width:480px)]:h-[60px]",
  title: "box-border m-0 w-full max-w-full shrink-0 text-right font-[inherit] text-figma-auth-title text-[22px] font-[450] leading-[30px] tracking-normal",
  description: "box-border m-0 w-full max-w-full shrink-0 text-right font-[inherit] text-text-secondary text-sm font-[325] leading-[22px] tracking-normal",
  otpForm: "flex min-h-[95.714279px] w-full shrink-0 flex-col gap-3",
  otpFields: "flex h-[61.714279px] w-full shrink-0 items-center justify-between",
  otpBox: "box-border block size-[60px] shrink-0 basis-[60px] rounded-[16px] border-[0.833333px] border-border-default bg-transparent p-0 text-center font-[inherit] text-lg font-normal leading-6 text-text-primary outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
  otpBoxActive: "border-primary",
  otpBoxFourth: "h-[61.714279px]! border-[0.857143px]!",
  otpBoxError: "border-figma-error",
  otpHelperRow: "flex min-h-[22px] w-full shrink-0 items-center justify-between",
  otpHelper: "box-border m-0 min-h-[22px] w-[calc(100%-28px)] max-w-[422px] text-right font-[inherit] text-figma-auth-description text-sm font-[325] leading-[22px] [@media(max-width:480px)]:max-w-[calc(100%-28px)]",
  otpHelperError: "box-border m-0 min-h-[22px] w-[calc(100%-28px)] max-w-[422px] text-right font-[inherit] text-figma-error text-sm font-[325] leading-[22px] [@media(max-width:480px)]:max-w-[calc(100%-28px)]",
  messageIcon: "block size-5 shrink-0",
  timerButton: "box-border flex h-[50px] w-full shrink-0 items-center justify-center rounded-[16px] border border-border-subtle bg-surface px-0 py-[11px] font-[inherit] text-lg font-[450] leading-[26px] tracking-normal text-text-primary cursor-default focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
  timerDigits: "text-figma-error [direction:ltr] [unicode-bidi:isolate]",
  resendButton: "box-border flex h-[50px] w-full shrink-0 items-center justify-center rounded-[16px] border border-figma-auth-title bg-primary px-0 py-[11px] font-[inherit] text-lg font-[450] leading-[26px] tracking-normal text-white cursor-pointer disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
  registrationStep: "flex w-full min-w-0 flex-col gap-3 [@media(max-width:480px)]:gap-6",
  registrationLegal: "h-[689.899536px] [@media(max-width:480px)]:h-[709.899536px]",
  registrationIndividual: "h-[465.899536px] [@media(max-width:480px)]:h-[473.899536px]",
  fieldGroup: "m-0 flex w-full min-w-0 shrink-0 flex-col gap-4 border-0 p-0",
  fieldGroupTitle: "box-border m-0 h-[26px] w-full shrink-0 text-right font-[inherit] text-body font-[325] leading-[26px] text-text-primary",
  fieldGroupInputs: "flex w-full min-w-0 flex-col gap-4",
  individualFields: "h-[200px] shrink-0",
  registrationField: "relative box-border flex h-14 w-full shrink-0 items-center gap-2 rounded-[15px] border border-border-default bg-transparent p-[11px] [direction:ltr] focus-within:outline-2 focus-within:outline-primary focus-within:outline-offset-2 data-[invalid=true]:border-figma-error [&_input]:box-border [&_input]:h-[26px] [&_input]:w-full [&_input]:min-w-0 [&_input]:flex-1 [&_input]:border-0 [&_input]:bg-transparent [&_input]:p-0 [&_input]:font-[inherit] [&_input]:text-body [&_input]:font-[325] [&_input]:leading-[26px] [&_input]:text-right [&_input]:text-text-primary [&_input]:outline-none [&_input::placeholder]:text-figma-auth-placeholder [&_input::placeholder]:opacity-100",
  fieldIcon: "block size-6 shrink-0",
  mobileFieldIcon: "block h-[24.38095px] w-6 shrink-0",
  registrationError: "absolute right-0 top-[calc(100%+2px)] z-1 whitespace-nowrap text-xs leading-4 text-figma-error",
  individualFieldsAndSubmit: "flex h-[262px] w-full min-w-0 shrink-0 flex-col gap-3",
  legalManagerAndSubmit: "flex h-[304px] w-full min-w-0 shrink-0 flex-col gap-3 [&>fieldset]:h-[242px]",
  registrationSubmit: "box-border flex h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-[16px] border border-figma-auth-title bg-primary px-0 py-[11px] text-white font-[inherit] text-lg font-[450] leading-[26px] cursor-pointer disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
  submitIcon: "block size-6 shrink-0",
};

const AUTH_LOGO = "/assets/figma-seller-auth/legal-seller-logo.svg";

function toDigits(value) {
  return toEnglishNumber(String(value ?? ""))
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    .replace(/[^0-9]/g, "");
}

function toPersianDigits(value) {
  return String(value).replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

function normalizeIranianMobile(value) {
  return toEnglishNumber(String(value ?? "").trim())
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    .replace(/^(?:\+98|0098)(?=9)/, "0")
    .replace(/[^0-9]/g, "");
}

function SellerAuthHeader({ title, description, variant }) {
  return (
    <div
      className={`${styles.header} ${variant === "otp" ? "[@media(max-width:480px)]:[&>div>h1]:h-[26px] [@media(max-width:480px)]:[&>div>h1]:text-body [@media(max-width:480px)]:[&>div>h1]:font-[325] [@media(max-width:480px)]:[&>div>h1]:leading-[26px]" : "[@media(max-width:480px)]:[&>div]:gap-2"} ${variant === "registration-legal" ? "[@media(max-width:480px)]:[&>div>p]:text-figma-auth-description" : "[@media(max-width:480px)]:[&>div>p]:text-text-secondary"}`}
      data-figma-node={variant === "otp" ? "590:3821" : undefined}
      data-variant={variant}
    >
      <div
        className={styles.logoSlot}
        data-figma-node={variant === "otp" ? "590:3794" : undefined}
      >
        <Image
          src={AUTH_LOGO}
          alt="تگ مال"
          width={170.18}
          height={65.8995285}
          unoptimized
          className={styles.logo}
        />
      </div>
      <div className={styles.headerCopy}>
        <h1 className={styles.title} dir="rtl">
          {title}
        </h1>
        <p className={styles.description} dir="rtl">
          {description}
        </p>
      </div>
    </div>
  );
}

function OtpFields({ length, disabled, error, onVerify }) {
  const [code, setCode] = useState(() => Array(length).fill(""));
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRefs = useRef([]);
  const submittedCode = useRef("");

  useEffect(() => {
    if (!disabled) inputRefs.current[0]?.focus();
  }, [disabled]);

  function commitCharacters(startIndex, rawValue) {
    const digits = toDigits(rawValue);
    if (!digits) {
      const characters = [...code];
      characters[startIndex] = "";
      setCode(characters);
      submittedCode.current = "";
      return;
    }

    const characters = [...code];
    digits
      .slice(0, length - startIndex)
      .split("")
      .forEach((digit, offset) => {
        characters[startIndex + offset] = digit;
      });
    const nextCode = characters.join("");
    setCode(characters);
    setActiveIndex(Math.min(startIndex + digits.length, length - 1));

    if (digits.length === 1 && startIndex < length - 1) {
      inputRefs.current[startIndex + 1]?.focus();
    }

    if (characters.every(Boolean) && submittedCode.current !== nextCode) {
      submittedCode.current = nextCode;
      onVerify(nextCode);
    }
  }

  function handleChange(index, event) {
    commitCharacters(index, event.target.value);
  }

  function handlePaste(index, event) {
    event.preventDefault();
    commitCharacters(index, event.clipboardData.getData("text"));
  }

  return (
    <div
      className={`${styles.otpFields} ${length === 6 ? "[&>input]:w-[min(60px,15%)]! [&>input]:min-w-0 [&>input]:basis-[min(60px,15%)]!" : ""}`}
      data-length={length}
      dir="ltr"
      role="group"
      aria-label="کد تأیید پیامکی"
    >
      {Array.from({ length }, (_, index) => {
        const selected = activeIndex === index;
        const boxClassName = [
          styles.otpBox,
          selected ? styles.otpBoxActive : "",
          index === 3 ? styles.otpBoxFourth : "",
          error ? styles.otpBoxError : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <input
            key={index}
            ref={(element) => {
              inputRefs.current[index] = element;
            }}
            aria-label={`رقم ${index + 1} کد تأیید`}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            className={`${boxClassName} focus-visible:outline-none! focus-visible:border-2!`}
            disabled={disabled}
            inputMode="numeric"
            maxLength={index === 0 ? length : 1}
            onChange={(event) => handleChange(index, event)}
            onFocus={() => setActiveIndex(index)}
            onKeyDown={(event) => {
              if (event.key === "Backspace" && !code[index] && index > 0) {
                setActiveIndex(index - 1);
                inputRefs.current[index - 1]?.focus();
              }
            }}
            onPaste={(event) => handlePaste(index, event)}
            type="text"
            value={code[index]}
          />
        );
      })}
    </div>
  );
}

export function FigmaSellerOtpStep({
  resendAt,
  length,
  isBusy = false,
  error = "",
  onBack,
  onResend,
  onVerify,
  resetKey = 0,
  devOtp, // TEMP-DEV-OTP
}) {
  return (
    <div className={`${styles.otpStep} font-[YekanBakhUI]!`} data-figma-node="590:3789">
      <div className={styles.backRow} data-figma-node="590:3790" dir="ltr">
        <button
          type="button"
          className={styles.backButton}
          aria-label="بازگشت و ویرایش اطلاعات"
          onClick={onBack}
          disabled={isBusy}
        >
          <Image
            src="/assets/figma-seller-auth/otp-back.svg"
            alt=""
            aria-hidden
            width={25}
            height={25}
            unoptimized
            className={styles.backIcon}
          />
        </button>
      </div>

      <SellerAuthHeader
        variant="otp"
        title="تأیید ورود به حساب"
        description="برای ورود به پنل فروشندگان، کد پیامک‌شده را وارد کنید."
      />

      <div className={styles.otpForm} data-figma-node="590:3824">
        <OtpFields
          key={resetKey}
          length={length}
          disabled={isBusy}
          error={Boolean(error)}
          onVerify={onVerify}
        />
        <div className={styles.otpHelperRow} dir="ltr">
          <p
            className={error ? styles.otpHelperError : styles.otpHelper}
            dir="rtl"
            aria-live="polite"
          >
            {error || (
              <>
                {devOtp && (
                  <>
                    کد تست لوکال: <bdi dir="ltr">{devOtp}</bdi> | {" "}
                  </>
                )}
                کد تأیید به شماره شما پیامک شده است.
              </>
            )}
          </p>
          <Image
            src="/assets/figma-auth/message-text.svg"
            alt=""
            aria-hidden
            width={20}
            height={20}
            unoptimized
            className={styles.messageIcon}
          />
        </div>
      </div>

      <OtpTimerControl key={resendAt} until={resendAt} isBusy={isBusy} onResend={onResend} />
    </div>
  );
}

function useSecondsLeft(until) {
  const remaining = () => Math.max(0, Math.ceil((until - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(remaining);
  useEffect(() => {
    if (!until || seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds(remaining()), 1000);
    return () => window.clearTimeout(timer);
  });
  return seconds;
}

export function SellerRequestWait({ until }) {
  return <RequestWait key={until} until={until} />;
}

function RequestWait({ until }) {
  const seconds = useSecondsLeft(until);
  return seconds > 0 ? (
    <p role="status">تا درخواست بعدی {toPersianDigits(seconds)} ثانیه صبر کنید.</p>
  ) : null;
}

function OtpTimerControl({ until, isBusy, onResend }) {
  const secondsLeft = useSecondsLeft(until);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return secondsLeft > 0 ? (
    <button type="button" className={styles.timerButton} disabled aria-live="off">
      <span dir="rtl">
        ارسال مجدد کد تایید تا{" "}
        <span className={styles.timerDigits}>{toPersianDigits(minutes + ":" + seconds)}</span> دیگر
      </span>
    </button>
  ) : (
    <button type="button" className={styles.resendButton} onClick={onResend} disabled={isBusy}>
      ارسال مجدد کد تایید
    </button>
  );
}

const individualFields = [
  ["name", "نام و نام خانوادگی مالک کسب و کار", "text", "user.svg", "name"],
  ["national_code", "کد ملی مالک کسب و کار", "text", "barcode-read.svg", "off"],
  ["mobile", "شماره موبایل", "tel", "mobile.svg", "tel"],
];

const legalCompanyFields = [
  ["company_name", "نام شرکت", "text", "user.svg", "organization"],
  ["company_national_id", "شناسه ملی شرکت", "text", "barcode-read.svg", "off"],
];

const legalManagerFields = [
  ["ceo_full_name", "نام و نام خانوادگی مدیر عامل", "text", "user.svg", "name"],
  ["ceo_national_code", "کد ملی مدیر عامل", "text", "barcode-read.svg", "off"],
  ["mobile", "شماره موبایل", "tel", "mobile.svg", "tel"],
];

const errorFields = {
  NATIONAL_CODE_EXISTS: "national_code",
  EMAIL_EXISTS: "email",
  COMPANY_NATIONAL_ID_EXISTS: "company_national_id",
  MOBILE_COMPANY_MISMATCH: "company_national_id",
};

export function FigmaSellerRegistrationStep({
  sellerType,
  initialCompanyNationalId,
  initialMobile,
  isBusy,
  error,
  feedback = false,
  onFeedbackChange,
  onBack,
  onRegister,
}) {
  const isLegal = sellerType === "legal";
  const [localErrors, setLocalErrors] = useState({});
  const fields = isLegal ? [...legalCompanyFields, ...legalManagerFields] : individualFields;

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = Object.fromEntries(
      fields.map(([name]) => [
        name,
        name === "national_code" || name === "ceo_national_code" || name === "company_national_id"
          ? toDigits(data.get(name))
          : name === "mobile"
            ? normalizeIranianMobile(data.get(name))
            : String(data.get(name) ?? "").trim(),
      ]),
    );
    const errors = {};
    const nationalCodeField = isLegal ? "ceo_national_code" : "national_code";
    if (!isValidIranianNationalCode(payload[nationalCodeField]))
      errors[nationalCodeField] = "کد ملی معتبر نیست.";
    if (!isValidIranianMobile(payload.mobile)) errors.mobile = "شماره موبایل معتبر نیست.";
    if (isLegal) {
      if (payload.company_national_id.length !== 11)
        errors.company_national_id = "شناسهٔ ملی شرکت باید ۱۱ رقم باشد.";
    }
    setLocalErrors(errors);
    onFeedbackChange?.(Object.keys(errors).length > 0);
    if (Object.keys(errors).length) {
      requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus());
    } else {
      onRegister(payload);
    }
  }

  return (
    <form className={`${styles.registrationStep} font-[YekanBakhUI]! ${feedback ? "h-auto!" : ""}`} onSubmit={handleSubmit}>
      <SellerAuthHeader
        variant={isLegal ? "registration-legal" : "registration-individual"}
        title={isLegal ? "ثبت نام فروشنده حقوقی" : "ثبت نام فروشنده حقیقی"}
        description={
          isLegal
            ? "اطلاعات شرکت و مدیر عامل را برای ساخت حساب وارد کنید."
            : "مالک کسب و کار محترم لطفا اطلاعات هویتی خود را ثبت کنید"
        }
      />
      {isLegal ? (
        <>
          <RegistrationFieldGroup
            title="اطلاعات هویتی شرکت"
            fields={legalCompanyFields}
            initialCompanyNationalId={initialCompanyNationalId}
            localErrors={localErrors}
            error={error}
            isBusy={isBusy}
            feedback={feedback}
          />
          <div className={`${styles.legalManagerAndSubmit} ${feedback ? "h-auto!" : ""}`}>
            <RegistrationFieldGroup
              title="اطلاعات هویتی مدیر عامل"
              fields={legalManagerFields}
              initialMobile={initialMobile}
              localErrors={localErrors}
              error={error}
              isBusy={isBusy}
              feedback={feedback}
            />
            <RegistrationSubmitButton disabled={isBusy} />
          </div>
        </>
      ) : (
        <div className={`${styles.individualFieldsAndSubmit} ${feedback ? "h-auto!" : ""}`}>
          <RegistrationFieldGroup
            fields={individualFields}
            initialMobile={initialMobile}
            localErrors={localErrors}
            error={error}
            isBusy={isBusy}
            individual
            feedback={feedback}
          />
          <RegistrationSubmitButton disabled={isBusy} />
        </div>
      )}
      {error && !error.errors && !errorFields[error.code] && <p role="alert">{error.message}</p>}
      <button type="button" className="sr-only" disabled={isBusy} onClick={onBack}>
        بازگشت و دریافت کد تازه
      </button>
    </form>
  );
}

function RegistrationFieldGroup({
  title,
  fields,
  initialCompanyNationalId,
  initialMobile,
  localErrors,
  error,
  isBusy,
  individual = false,
  feedback = false,
}) {
  return (
    <fieldset
      disabled={isBusy}
      className={`${styles.fieldGroup} ${individual ? styles.individualFields : ""} ${feedback ? "h-auto!" : ""}`}
    >
      {title && <p className={styles.fieldGroupTitle}>{title}</p>}
      <div className={styles.fieldGroupInputs}>
        {fields.map(([name, placeholder, type, icon, autoComplete]) => {
          const message =
            localErrors[name] ||
            error?.errors?.[name]?.[0] ||
            (errorFields[error?.code] === name ? error.message : "");
          return (
            <div key={name}>
            <label className={styles.registrationField} data-invalid={Boolean(message)}>
              <input
                name={name}
                type={type}
                autoComplete={autoComplete}
                aria-label={placeholder}
                aria-invalid={Boolean(message)}
                aria-describedby={message ? `seller-registration-${name}-error` : undefined}
                inputMode={
                  name.includes("national_code") || name === "company_national_id"
                    ? "numeric"
                    : undefined
                }
                defaultValue={
                  name === "company_national_id"
                    ? initialCompanyNationalId
                    : name === "mobile"
                      ? normalizeIranianMobile(initialMobile)
                      : undefined
                }
                placeholder={placeholder}
                maxLength={
                  { national_code: 10, ceo_national_code: 10, company_national_id: 11, mobile: 15 }[
                    name
                  ]
                }
                required
              />
              <Image
                src={`/assets/figma-auth/${icon}`}
                alt=""
                aria-hidden
                width={24}
                height={24}
                unoptimized
                className={name === "mobile" ? styles.mobileFieldIcon : styles.fieldIcon}
              />
            </label>
            {message && (
              <span id={`seller-registration-${name}-error`} role="alert" className={`${styles.registrationError} static! mt-1 block whitespace-normal!`}>
                {message}
              </span>
            )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function RegistrationSubmitButton({ disabled }) {
  return (
    <button type="submit" className={styles.registrationSubmit} disabled={disabled} dir="ltr">
      <Image
        src="/assets/figma-seller-auth/arrow-left.svg"
        alt=""
        aria-hidden
        width={24}
        height={24}
        unoptimized
        className={styles.submitIcon}
      />
      <span dir="rtl">ادامه ثبت‌نام</span>
    </button>
  );
}
