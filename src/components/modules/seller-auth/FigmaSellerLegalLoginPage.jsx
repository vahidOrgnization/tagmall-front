"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import SellerPageSkeleton from "@/components/modules/seller-panel/components/SellerPageSkeleton";
import {
  FigmaAuthField,
  FigmaAuthHeader,
  FigmaAuthPrimaryButton,
} from "@/components/ui/figma-auth";
import {
  FigmaSellerOtpStep,
  FigmaSellerRegistrationStep,
  SellerRequestWait,
} from "./FigmaSellerAuthSteps";
import {
  startSellerOtp,
  resendSellerOtp,
  verifySellerOtp,
  registerSeller,
} from "@/lib/server/actions/seller-auth";
import { isValidIranianMobile } from "@/lib/client/validations";
import { toEnglishNumber } from "@/lib/client/utils";
const styles = {
  credentialsPage: "min-[481px]:h-auto! min-[481px]:min-h-dvh! min-[481px]:pt-20 min-[481px]:pb-16",
  credentialsCard:
    "min-[481px]:relative! min-[481px]:left-auto! min-[481px]:top-auto! min-[481px]:h-auto! min-[481px]:translate-x-0!",
  credentialsHeading: "min-[481px]:h-[221.899536px]! min-[481px]:gap-[6px]!",
  credentialsLogo: "min-[481px]:h-[91.8995285px]!",
  credentialsTerms: "min-[481px]:[@media(max-height:740px)]:bottom-4!",
  page: "relative isolate flex h-screen min-h-[720px] w-full items-center justify-center overflow-hidden bg-surface-muted [@media(max-width:480px)]:block [@media(max-width:480px)]:h-dvh [@media(max-width:480px)]:bg-surface has-[[data-feedback=true]]:h-auto has-[[data-feedback=true]]:min-h-dvh has-[[data-feedback=true]]:overflow-visible has-[[data-feedback=true]]:py-[85px] has-[[data-feedback=true]]:pb-[110px]",
  backgroundPattern:
    "pointer-events-none absolute inset-0 z-0 bg-[url('/assets/figma-seller-auth/pattern-tile.png')] bg-repeat bg-size-[13.7312px_13.7312px] opacity-4 [@media(max-width:480px)]:hidden",
  announcementBar:
    "absolute inset-x-0 top-0 z-2 flex h-[61px] items-center justify-center bg-primary",
  announcement:
    "absolute top-[18px] left-[calc(50%-125.5px)] flex h-[26px] w-[250px] items-center justify-center gap-2 whitespace-nowrap [@media(max-width:480px)]:left-1/2 [@media(max-width:480px)]:-translate-x-1/2",
  card: "absolute left-1/2 top-[max(61px,calc((100vh-577.899536px)/2))] z-1 box-border flex h-[577.899536px] w-[min(460px,calc(100%-32px))] shrink-0 -translate-x-1/2 flex-col gap-3 overflow-hidden rounded-[20px] bg-surface p-[25px] font-[YekanBakh,sans-serif] shadow-[inset_0_0_0_1px_var(--color-border-default),0_6px_28px_rgba(37,32,76,0.0235294)] [@media(max-width:480px)]:top-[calc(50%-284px)] [@media(max-width:480px)]:h-[541.899536px] [@media(max-width:480px)]:w-[min(358px,calc(100%-32px))] [@media(max-width:480px)]:gap-6 [@media(max-width:480px)]:p-0 [@media(max-width:480px)]:shadow-none data-[feedback=true]:relative! data-[feedback=true]:top-auto! data-[feedback=true]:left-auto! data-[feedback=true]:h-auto! data-[feedback=true]:translate-x-0! data-[feedback=true]:p-6!",
  individualCard:
    "[@media(max-width:480px)]:top-[calc(50%-284px)]! [@media(max-width:480px)]:h-[541.899536px]! [@media(max-width:480px)]:justify-center",
  otpCard:
    "top-[max(61px,calc((100vh-484.61383px)/2+0.449768px))]! h-[484.61383px]! w-[min(500px,calc(100%-32px))]! gap-0! [@media(max-width:480px)]:top-[calc(50%-190.806915px)]! [@media(max-width:480px)]:h-[381.61383px]! [@media(max-width:480px)]:w-[min(358px,calc(100%-32px))]! [@media(max-width:480px)]:justify-start [@media(max-width:480px)]:gap-0! [@media(max-width:480px)]:p-0! [@media(max-width:480px)]:rounded-none [@media(max-width:480px)]:shadow-none",
  individualRegistrationCard:
    "top-[max(61px,calc((100vh-515.899536px)/2))]! h-[515.899536px]! w-[min(500px,calc(100%-32px))]! gap-0! [@media(max-width:480px)]:top-[calc(50%-206px)]! [@media(max-width:480px)]:h-[473.899536px]! [@media(max-width:480px)]:w-[min(358px,calc(100%-32px))]! [@media(max-width:480px)]:justify-start [@media(max-width:480px)]:gap-0! [@media(max-width:480px)]:p-0!",
  legalRegistrationCard:
    "top-[max(61px,calc((100vh-739.899536px)/2))]! h-[739.899536px]! w-[min(500px,calc(100%-32px))]! gap-0! [@media(max-width:480px)]:top-[calc(50%-354.949768px)]! [@media(max-width:480px)]:h-[709.899536px]! [@media(max-width:480px)]:w-[min(358px,calc(100%-32px))]! [@media(max-width:480px)]:justify-start [@media(max-width:480px)]:gap-0! [@media(max-width:480px)]:p-0!",
  headingBlock: "flex h-[257.899536px] w-full shrink-0 flex-col gap-3",
  credentialsForm: "flex w-full flex-col gap-3 [@media(max-width:480px)]:gap-6",
  logoSlot: "flex h-[115.8995285px] w-full shrink-0 items-center justify-center",
  logo: "block h-[65.8995285px] w-[170.18px] shrink-0",
  titleContainer: "ml-auto h-[60px] w-full max-w-[378px] shrink-0",
  sellerTypeTabs:
    "box-border flex h-[58px] w-full shrink-0 items-center gap-3 rounded-[16px] bg-primary-50 p-2",
  sellerTypeTab:
    "box-border flex min-w-0 shrink-0 cursor-pointer items-center justify-center overflow-hidden border-0 p-0 text-figma-auth-title font-[inherit] text-lg font-[450] leading-[26px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
  sellerTypeTabSelected:
    "h-[42px] rounded-[10px] bg-primary p-2! text-primary-50 basis-[199px] shrink [@media(max-width:480px)]:basis-[173px]!",
  sellerTypeTabIdle:
    "h-[26px] bg-transparent basis-[183px] shrink [@media(max-width:480px)]:basis-[157px]!",
  legalTabLabel: "block box-border h-[26px] shrink-0 text-center leading-[26px] whitespace-nowrap",
  individualTabLabel:
    "block box-border h-[26px] shrink-0 text-center leading-[26px] whitespace-nowrap",
  fields:
    "flex h-[196px] w-full shrink-0 flex-col gap-4 [@media(max-width:480px)]:h-[184px] [@media(max-width:480px)]:gap-3 ",
  individualFields:
    "h-[90px]! gap-0! [@media(max-width:480px)]:h-[86px]! [@media(max-width:480px)]:gap-0!",
  field:
    "flex h-[90px] w-full shrink-0 flex-col gap-2 [@media(max-width:480px)]:h-[86px] data-[hide-icon-on-mobile=true]:[@media(max-width:480px)]:[&_img]:hidden",
  fieldLabel:
    "block h-[26px] w-full shrink-0 text-right font-[inherit] text-base font-[325] leading-[26px] text-text-primary [@media(max-width:480px)]:h-[22px] [@media(max-width:480px)]:leading-[22px]",
  submitArea: "w-full shrink-0 [@media(max-width:480px)]:[&>button:not(:last-child)]:hidden",
  mobileSubmitButton:
    "hidden [@media(max-width:480px)]:box-border [@media(max-width:480px)]:flex [@media(max-width:480px)]:h-[52px] [@media(max-width:480px)]:w-full [@media(max-width:480px)]:items-center [@media(max-width:480px)]:justify-center [@media(max-width:480px)]:gap-2 [@media(max-width:480px)]:rounded-[12px] [@media(max-width:480px)]:border-0 [@media(max-width:480px)]:bg-primary [@media(max-width:480px)]:p-3 [@media(max-width:480px)]:text-white [@media(max-width:480px)]:[direction:ltr] [@media(max-width:480px)]:cursor-default",
  mobileSubmitIcon: "block size-[18px] shrink-0",
  mobileSubmitLabel:
    "block h-[22px] w-[131px] shrink-0 text-left font-[inherit] text-[14px] font-[325] leading-[22px] whitespace-nowrap text-white",
  legalTermsDesktop:
    "absolute bottom-[45px] left-[calc(50%-5px)] z-1 h-[26px] w-[min(810px,calc(100%-32px))] -translate-x-1/2 [@media(max-width:480px)]:hidden",
  legalTermsDesktopImage: "block h-[26px] w-[810px] max-w-full",
  legalTermsMobile:
    "hidden [@media(max-width:480px)]:absolute [@media(max-width:480px)]:inset-x-4 [@media(max-width:480px)]:bottom-4 [@media(max-width:480px)]:z-1 [@media(max-width:480px)]:block [@media(max-width:480px)]:h-[44px]",
  legalTermsMobileImage: "block h-[44px] w-full",
};

function normalizeDigits(value) {
  return toEnglishNumber(value).replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit));
}

const legalTermsAlt =
  "با ورود و یا ثبت نام در تگ مال شما شرایط و قوانین استفاده از سرویس‌های سایت و قوانین حریم خصوصی آن را می‌پذیرید.";

function RebrandAnnouncement() {
  return (
    <header className={styles.announcementBar}>
      <div className={styles.announcement} dir="ltr">
        <Image
          src="/assets/figma-seller-auth/rebrand-mark.svg"
          alt=""
          aria-hidden
          width={24}
          height={24}
          unoptimized
          className="block size-6 shrink-0"
        />
        <span
          dir="rtl"
          className="h-6 w-[76px] shrink-0 whitespace-nowrap text-left font-[YekanBakhUI,sans-serif] text-base [font-weight:450] leading-6 text-white"
        >
          نسخه جدید
        </span>
        <span
          aria-hidden="true"
          className="h-[26px] w-[5px] shrink-0 whitespace-nowrap font-[Meem,YekanBakhUI,sans-serif] text-base font-normal leading-[26px] text-white"
        >
          |
        </span>
        <span
          dir="rtl"
          className="h-[26px] w-[121px] shrink-0 whitespace-nowrap text-left font-[YekanBakhUI,sans-serif] text-base [font-weight:325] leading-[26px] text-white"
        >
          تگ مال ریبرند کرد
        </span>
      </div>
    </header>
  );
}

function SellerTypeTabs({ value, onChange, disabled }) {
  const tabRefs = useRef([]);
  const sellerTypes = [
    { id: "legal", label: "فروشنده حقوقی", labelClassName: styles.legalTabLabel },
    { id: "individual", label: "فروشنده حقیقی", labelClassName: styles.individualTabLabel },
  ];

  return (
    <div
      aria-label="نوع فروشنده"
      className={styles.sellerTypeTabs}

      dir="ltr"
      role="tablist"
    >
      {sellerTypes.map((sellerType, index) => {
        const selected = value === sellerType.id;

        return (
          <button
            key={sellerType.id}
            id={`seller-type-${sellerType.id}`}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            aria-controls="seller-credentials-panel"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            className={`${styles.sellerTypeTab} ${
              selected ? styles.sellerTypeTabSelected : styles.sellerTypeTabIdle
            }`}
            onClick={() => onChange(sellerType.id)}
            onKeyDown={(event) => {
              const next = {
                ArrowLeft: (index + sellerTypes.length - 1) % sellerTypes.length,
                ArrowRight: (index + 1) % sellerTypes.length,
                Home: 0,
                End: sellerTypes.length - 1,
              }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              onChange(sellerTypes[next].id);
              tabRefs.current[next]?.focus();
            }}
            role="tab"
            type="button"
          >
            <span
              dir="rtl"
              className={`${sellerType.labelClassName} ${selected ? (sellerType.id === "legal" ? "w-[128px] [@media(max-width:480px)]:w-[114px]" : "w-[125px] [@media(max-width:480px)]:w-[112px]") : "w-full"} [@media(max-width:480px)]:text-body! [@media(max-width:480px)]:[font-weight:325]!`}
            >
              {sellerType.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function LegalSellerField({
  id,
  label,
  placeholder,
  icon,
  type = "text",
  inputMode,
  autoComplete,
  maxLength,
  onChange,
  value,
  hideIconOnMobile = false,
}) {
  return (
    <div className={styles.field} data-hide-icon-on-mobile={hideIconOnMobile ? "true" : undefined}>
      <label
        htmlFor={id}
        className={`${styles.fieldLabel} [@media(max-width:480px)]:text-small! [@media(max-width:480px)]:[font-weight:325]!`}
      >
        {label}
      </label>
      <FigmaAuthField
        id={id}
        autoComplete={autoComplete}
        icon={icon}
        inputMode={inputMode}
        maxLength={maxLength}
        onChange={onChange}
        placeholder={placeholder}
        placeholderTone="disabled"
        type={type}
        value={value}
      />
    </div>
  );
}

function MobileSubmitButton({ label, disabled }) {
  return (
    <button className={styles.mobileSubmitButton} type="submit" disabled={disabled}>
      <Image
        src="/assets/figma-seller-auth/arrow-left-mobile.svg"
        alt=""
        aria-hidden
        width={18}
        height={18}
        unoptimized
        className={styles.mobileSubmitIcon}
      />
      <span className={styles.mobileSubmitLabel} dir="rtl">
        {label}
      </span>
    </button>
  );
}

export function FigmaSellerLegalLoginPage() {
  const router = useRouter();
  const [sellerType, setSellerType] = useState("legal");
  const [stage, setStage] = useState("credentials");
  const [companyNationalId, setCompanyNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [challenge, setChallenge] = useState(null);
  const [preview, setPreview] = useState(null);
  const [retryUntil, setRetryUntil] = useState(0);
  const [otpResetKey, setOtpResetKey] = useState(0);
  const [otpError, setOtpError] = useState("");
  const [otpStatus, setOtpStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [registrationFeedback, setRegistrationFeedback] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const requestGeneration = useRef(0);
  const isLegalSeller = sellerType === "legal";
  const submitLabel = "ارسال پیامکی کد تایید";

  const resetToCredentials = useCallback(() => {
    requestGeneration.current += 1;
    setStage("credentials");
    setChallenge(null);
    setPreview(null);
    setOtpError("");
    setOtpStatus("idle");
    setError(null);
    setRegistrationFeedback(false);
  }, []);

  useEffect(() => {
    function handleHistoryChange(event) {
      resetToCredentials();
      if (event.state?.sellerAuthStep) {
        window.history.replaceState({ sellerAuthStep: false }, "", window.location.href);
      }
    }
    window.addEventListener("popstate", handleHistoryChange);
    return () => window.removeEventListener("popstate", handleHistoryChange);
  }, [resetToCredentials]);

  function handleBackToCredentials() {
    resetToCredentials();
    if (window.history.state?.sellerAuthStep) window.history.back();
  }

  function acceptChallenge(data) {
    if (stage === "credentials" && !window.history.state?.sellerAuthStep) {
      window.history.pushState({ sellerAuthStep: true }, "", window.location.href);
    }
    setChallenge({ ...data, expiresAt: Date.now() + data.expires_in * 1000 });
    setRetryUntil(Date.now() + data.resend_after * 1000);
    setOtpResetKey((key) => key + 1);
    setOtpError("");
    setOtpStatus("idle");
    setStage("otp");
  }

  async function runRequest(operation) {
    if (isBusy) return;
    setIsBusy(true);
    try {
      return await operation();
    } catch {
      toast.error("ارتباط برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setIsBusy(false);
    }
  }

  function deviceId() {
    try {
      const key = "tagmall-seller-device";
      const id = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, id);
      return id;
    } catch {
      return undefined;
    }
  }

  function handleCredentialsSubmit(event) {
    event.preventDefault();
    if (Date.now() < retryUntil) return;
    const mobile = phone.replace(/^(?:\+98|0098)(?=9)/, "0");
    if (!isValidIranianMobile(mobile)) {
      event.currentTarget.querySelector('input[type="tel"]')?.focus();
      return toast.error("شماره موبایل معتبر نیست.");
    }
    if (isLegalSeller && !/^\d{11}$/.test(companyNationalId)) {
      event.currentTarget.querySelector('input[inputmode="numeric"]')?.focus();
      return toast.error("شناسهٔ ملی شرکت باید ۱۱ رقم باشد.");
    }
    return runRequest(async () => {
      const generation = requestGeneration.current;
      setError(null);
      const result = await startSellerOtp({
        seller_type: isLegalSeller ? "LEGAL" : "INDIVIDUAL",
        mobile,
        company_national_id: companyNationalId,
        deviceId: deviceId(),
      });
      if (generation !== requestGeneration.current) return;
      if (result.ok) acceptChallenge(result.data);
      else {
        if (process.env.NODE_ENV === "development" && !isLegalSeller) {
          console.error("[seller-auth:debug] client:otp-request-failed", result);
        }
        setError(result);
        if (result.retryAfter) setRetryUntil(Date.now() + result.retryAfter * 1000);
      }
    });
  }

  function handleOtpFailure(result) {
    if ([410, 423].includes(result.status)) {
      handleBackToCredentials();
      setError(result);
      return;
    }
    if (result.retryAfter) setRetryUntil(Date.now() + result.retryAfter * 1000);
    const attempts = Number.isInteger(result.attempts)
      ? " تلاش باقی‌مانده: " + result.attempts.toLocaleString("fa-IR")
      : "";
    setOtpError((result.errors?.code?.[0] || result.message) + attempts);
    setOtpStatus("error");
    const generation = requestGeneration.current;
    window.setTimeout(() => {
      if (generation !== requestGeneration.current) return;
      setOtpResetKey((key) => key + 1);
      setOtpStatus("idle");
    }, 520);
  }

  function handleVerifyOtp(code) {
    if (!challenge) return;
    if (Date.now() >= challenge.expiresAt) {
      setOtpError("کد منقضی شده است. کد تازه بگیرید.");
      setOtpStatus("error");
      return;
    }
    return runRequest(async () => {
      const generation = requestGeneration.current;
      setOtpError("");
      setOtpStatus("verifying");
      const result = await verifySellerOtp({ challenge_id: challenge.challenge_id, code });
      if (generation !== requestGeneration.current) return;
      if (!result.ok) return handleOtpFailure(result);

      setOtpStatus("success");
      await new Promise((resolve) => window.setTimeout(resolve, 640));
      if (generation !== requestGeneration.current) return;

      if (result.data.status === "REGISTRATION_REQUIRED") {
        setPreview(result.data.seller_preview);
        setOtpStatus("idle");
        setStage("register");
      } else {
        setStage("dashboard");
        router.replace("/seller");
      }
    });
  }

  function handleResendOtp() {
    if (!challenge || Date.now() < retryUntil) return;
    return runRequest(async () => {
      const generation = requestGeneration.current;
      const result = await resendSellerOtp({
        challenge_id: challenge.challenge_id,
        deviceId: deviceId(),
      });
      if (generation !== requestGeneration.current) return;
      if (result.ok) acceptChallenge(result.data);
      else handleOtpFailure(result);
    });
  }

  function handleRegister(fields) {
    return runRequest(async () => {
      const generation = requestGeneration.current;
      setError(null);
      const result = await registerSeller(
        preview?.seller_type === "LEGAL" ? "legal" : "individual",
        fields,
      );
      if (generation !== requestGeneration.current) return;
      if (result.ok) {
        setStage("dashboard");
        return router.replace("/seller");
      }
      if (result.code === "REGISTRATION_TOKEN_INVALID") handleBackToCredentials();
      setError(result);
    });
  }

  if (stage === "verifying" || stage === "dashboard") {
    return (
      <div className="theme-new yekan-bakh-ui flex min-h-dvh bg-surface-muted">
        <SellerPageSkeleton variant="dashboard" withSidebar />
      </div>
    );
  }

  return (
    <main
      className={`${styles.page} yekan-bakh-ui ${stage === "credentials" ? styles.credentialsPage : ""} ${stage === "register" && isLegalSeller ? "min-h-224! [@media(max-width:480px)]:min-h-208!" : ""}`}
      data-figma-node={isLegalSeller ? "590:3292" : "590:3356"}
      dir="rtl"
    >
      <div aria-hidden="true" className={styles.backgroundPattern} />
      <RebrandAnnouncement />

      <section
        aria-label="ورود فروشنده"
        className={`${styles.card} ${
          stage === "otp"
            ? styles.otpCard
            : stage === "register"
              ? isLegalSeller
                ? styles.legalRegistrationCard
                : styles.individualRegistrationCard
              : stage === "credentials"
                ? `${styles.credentialsCard} ${isLegalSeller ? "" : styles.individualCard}`
                : ""
        } font-[YekanBakhUI]! ${stage === "register" && (registrationFeedback || error) ? "mx-auto! [@media(max-width:480px)]:p-0!" : ""}`}
        data-figma-node={
          stage === "credentials"
            ? isLegalSeller
              ? "590:3303"
              : "590:3367"
            : stage === "otp"
              ? "590:3789"
              : undefined
        }
        data-auth-stage={stage === "credentials" ? undefined : stage}
        data-seller-type={sellerType}
        data-feedback={
          (stage === "credentials" && Boolean(error)) ||
          (stage === "register" && (registrationFeedback || Boolean(error)))
            ? "true"
            : undefined
        }
      >
        {stage === "credentials" ? (
          <form
            data-seller-credentials
            id="seller-credentials-panel"
            role="tabpanel"
            aria-labelledby={`seller-type-${sellerType}`}
            className={styles.credentialsForm}
            onSubmit={handleCredentialsSubmit}
          >
            <div
              className={`${styles.headingBlock} ${styles.credentialsHeading}`}
              data-figma-node={isLegalSeller ? "590:3304" : "590:3368"}
            >
              <div
                className={`${styles.logoSlot} ${styles.credentialsLogo}`}
                data-figma-node={isLegalSeller ? "590:3305" : "590:3369"}
              >
                <Image
                  src="/assets/figma-seller-auth/legal-seller-logo.svg"
                  alt="تگ مال"
                  loading="eager"
                  width={170.18}
                  height={65.8995285}
                  unoptimized
                  className={styles.logo}
                />
              </div>

              <div className={styles.titleContainer} dir="ltr">
                <FigmaAuthHeader
                  title="ورود به حساب کاربری"
                  titleClassName="w-[195px]"
                  description="جهت ورود یا ثبت‌نام، شماره موبایل خود را وارد کنید."
                  descriptionClassName="w-[305px]"
                />
              </div>

              <SellerTypeTabs
                disabled={isBusy}
                value={sellerType}
                onChange={(type) => {
                  setSellerType(type);
                  setError(null);
                }}
              />
            </div>

            <div
              className={`${styles.fields} ${isLegalSeller ? "" : styles.individualFields}`}
              data-figma-node={isLegalSeller ? "590:3339" : "590:3403"}
              data-seller-type={sellerType}
            >
              {isLegalSeller && (
                <LegalSellerField
                  id="seller-company-national-id"
                  label="شناسه ملی شرکت"
                  placeholder="شناسه ملی شرکت را وارد کنید"
                  icon="/assets/figma-seller-auth/company-id.svg"
                  inputMode="numeric"
                  maxLength={11}
                  value={companyNationalId}
                  onChange={(event) => {
                    setError(null);
                    setCompanyNationalId(
                      normalizeDigits(event.target.value)
                        .replace(/[^0-9]/g, "")
                        .slice(0, 11),
                    );
                  }}
                  hideIconOnMobile
                />
              )}
              <LegalSellerField
                id="seller-mobile"
                label="شماره موبایل"
                placeholder="شماره موبایل خود را وارد کنید"
                icon="/assets/figma-seller-auth/mobile.svg"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={15}
                value={phone}
                onChange={(event) => {
                  setError(null);
                  setPhone(
                    normalizeDigits(event.target.value)
                      .replace(/[^+0-9]/g, "")
                      .slice(0, 15),
                  );
                }}
                hideIconOnMobile={isLegalSeller}
              />
            </div>

            {error && (
              <p role="alert">
                {error.errors?.mobile?.[0] ||
                  error.errors?.company_national_id?.[0] ||
                  error.message}
              </p>
            )}
            <SellerRequestWait until={retryUntil} />
            <div className={styles.submitArea}>
              <span className="sr-only" role="status">
                {isBusy ? "در حال ارسال کد تأیید…" : ""}
              </span>
              <FigmaAuthPrimaryButton
                label={isBusy ? "در حال ارسال…" : submitLabel}
                labelWidth="w-[169px]"
                icon="/assets/figma-seller-auth/arrow-left.svg"
                type="submit"
                disabled={isBusy}
              />
              <MobileSubmitButton
                label={isBusy ? "در حال ارسال…" : submitLabel}
                disabled={isBusy}
              />
            </div>
          </form>
        ) : stage === "otp" ? (
          <FigmaSellerOtpStep
            resendAt={retryUntil}
            length={challenge.code_length}
            maskedMobile={challenge.mobile_masked}
            status={otpStatus}
            error={otpError}
            resetKey={otpResetKey}
            devOtp={challenge.devOtp}
            isBusy={isBusy}
            onBack={handleBackToCredentials}
            onResend={handleResendOtp}
            onVerify={handleVerifyOtp}
          />
        ) : (
          <FigmaSellerRegistrationStep
            feedback={registrationFeedback || Boolean(error)}
            onFeedbackChange={setRegistrationFeedback}
            sellerType={preview?.seller_type === "LEGAL" ? "legal" : "individual"}
            initialCompanyNationalId={preview?.company_national_id || companyNationalId}
            initialMobile={phone}
            error={error}
            onBack={handleBackToCredentials}
            isBusy={isBusy}
            onRegister={handleRegister}
          />
        )}
      </section>

      <footer
        className={`${styles.legalTermsDesktop} ${stage === "credentials" ? styles.credentialsTerms : ""}`}
      >
        <Image
          src="/assets/figma-seller-auth/legal-terms.svg"
          alt={legalTermsAlt}
          width={810}
          height={26}
          unoptimized
          className={styles.legalTermsDesktopImage}
          data-figma-node={isLegalSeller ? "590:3355" : "590:3412"}
        />
      </footer>

      <footer
        className={`${styles.legalTermsMobile} ${stage === "register" ? "[@media(max-width:480px)]:hidden" : ""}`}
      >
        <Image
          src="/assets/figma-seller-auth/legal-terms-mobile.svg"
          alt={legalTermsAlt}
          width={358}
          height={44}
          unoptimized
          className={styles.legalTermsMobileImage}
        />
      </footer>
    </main>
  );
}

export default FigmaSellerLegalLoginPage;
