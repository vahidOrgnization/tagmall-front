"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { StrokeArrowLeftIcon } from "@/icons";
import { cn, toEnglishNumber, toPersianNumber } from "@/lib/client/utils";

function normalizeOtpDigits(raw) {
  return toEnglishNumber(String(raw ?? ""))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[^0-9]/g, "");
}

function useCountdownSeconds(until) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!until || until <= Date.now()) return undefined;

    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= until) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [until]);

  return until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0;
}

function OtpTimerButton({
  resendAt,
  timeLeft,
  disabled,
  onResend,
  resendLabel = "ارسال مجدد کد تایید",
  timerButtonClassName,
  resendButtonClassName,
}) {
  const countedSeconds = useCountdownSeconds(resendAt);
  const secondsLeft = typeof timeLeft === "number" ? Math.max(0, timeLeft) : countedSeconds;

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  if (secondsLeft > 0) {
    return (
      <button
        type="button"
        disabled
        aria-live="off"
        className={cn(
          "box-border flex h-[50px] w-full shrink-0 cursor-default items-center justify-center rounded-[16px] border border-border-subtle bg-surface px-0 py-[11px] font-[inherit] text-lg font-[450] leading-[26px] tracking-normal text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          timerButtonClassName,
        )}
      >
        <span dir="rtl">
          ارسال مجدد کد تایید تا{" "}
          <span className="text-figma-error [direction:ltr] [unicode-bidi:isolate]">
            {toPersianNumber(`${minutes}:${seconds}`)}
          </span>{" "}
          دیگر
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onResend}
      disabled={disabled}
      className={cn(
        "box-border flex h-[50px] w-full shrink-0 cursor-pointer items-center justify-center rounded-[16px] border border-figma-auth-title bg-primary px-0 py-[11px] font-[inherit] text-lg font-[450] leading-[26px] tracking-normal text-white disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        resendButtonClassName,
      )}
    >
      {resendLabel}
    </button>
  );
}

function OtpBoxes({
  length = 5,
  value,
  setValue,
  onChange,
  onComplete,
  onVerify,
  disabled = false,
  error = "",
  status,
  autoFocus = false,
  className,
  boxClassName,
}) {
  const isControlled = value !== undefined;
  const [internalChars, setInternalChars] = useState(() => Array(length).fill(""));
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [exitingChars, setExitingChars] = useState(null);
  const [digitVersions, setDigitVersions] = useState(() => Array(length).fill(0));
  const inputRefs = useRef([]);
  const submittedCodeRef = useRef("");
  const prevValueRef = useRef("");

  const chars = isControlled
    ? Array.from({ length }, (_, index) => normalizeOtpDigits(value)[index] ?? "")
    : internalChars;

  const resolvedStatus =
    status && status !== "idle" ? status : error ? "error" : "idle";

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus, disabled]);

  // Animate staggered digit exit when a filled controlled value is cleared
  useEffect(() => {
    if (!isControlled) return undefined;
    const normalized = normalizeOtpDigits(value);
    const prev = prevValueRef.current;
    prevValueRef.current = normalized;

    if (prev.length > 0 && normalized.length === 0) {
      submittedCodeRef.current = "";
      setExitingChars(Array.from({ length }, (_, i) => prev[i] ?? ""));
      setActiveIndex(0);
      const timer = window.setTimeout(() => {
        setExitingChars(null);
        if (!disabled) {
          inputRefs.current[0]?.focus();
        }
      }, 240);
      return () => window.clearTimeout(timer);
    }

    if (normalized.length < length) {
      submittedCodeRef.current = "";
    }
    return undefined;
  }, [disabled, isControlled, length, value]);

  const emitChange = (nextChars, nextFocusIndex) => {
    const nextCode = nextChars.join("");
    if (!isControlled) {
      setInternalChars(nextChars);
    }
    onChange?.(nextCode);
    setValue?.(nextCode);

    if (typeof nextFocusIndex === "number") {
      const clamped = Math.max(0, Math.min(length - 1, nextFocusIndex));
      setActiveIndex(clamped);
      inputRefs.current[clamped]?.focus();
    }

    if (nextChars.every(Boolean) && nextCode.length === length) {
      if (submittedCodeRef.current !== nextCode) {
        submittedCodeRef.current = nextCode;
        onComplete?.(nextCode);
        onVerify?.(nextCode);
      }
    } else {
      submittedCodeRef.current = "";
    }
  };

  const commitCharacters = (startIndex, rawValue) => {
    const digits = normalizeOtpDigits(rawValue);
    const nextChars = [...chars];

    if (!digits) {
      nextChars[startIndex] = "";
      emitChange(nextChars);
      return;
    }

    const slice = digits.slice(0, length - startIndex).split("");
    setDigitVersions((prev) => {
      const next = [...prev];
      slice.forEach((_, offset) => {
        next[startIndex + offset] = (next[startIndex + offset] || 0) + 1;
      });
      return next;
    });

    slice.forEach((digit, offset) => {
      nextChars[startIndex + offset] = digit;
    });

    const nextFocus =
      digits.length === 1
        ? startIndex < length - 1
          ? startIndex + 1
          : startIndex
        : Math.min(startIndex + slice.length, length - 1);

    emitChange(nextChars, nextFocus);
  };

  const handleChange = (index, event) => {
    if (disabled || resolvedStatus === "verifying" || resolvedStatus === "success") return;
    commitCharacters(index, event.target.value);
  };

  const handlePaste = (index, event) => {
    if (disabled || resolvedStatus === "verifying" || resolvedStatus === "success") return;
    event.preventDefault();
    const pasted = event.clipboardData.getData("text");
    const digits = normalizeOtpDigits(pasted);
    if (!digits) return;
    // If user pastes a full code, always fill from the first slot
    const targetIndex = digits.length >= length ? 0 : index;
    commitCharacters(targetIndex, digits);
  };

  const handleKeyDown = (index, event) => {
    if (disabled || resolvedStatus === "verifying" || resolvedStatus === "success") return;

    if (event.key === "Backspace") {
      if (chars[index]) {
        event.preventDefault();
        const nextChars = [...chars];
        nextChars[index] = "";
        emitChange(nextChars, index);
      } else if (index > 0) {
        event.preventDefault();
        const nextChars = [...chars];
        nextChars[index - 1] = "";
        emitChange(nextChars, index - 1);
      }
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      setActiveIndex(index - 1);
      inputRefs.current[index - 1]?.focus();
      return;
    }

    if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      setActiveIndex(index + 1);
      inputRefs.current[index + 1]?.focus();
    }
  };

  return (
    <div
      className={cn(
        "otp-slots-group relative flex h-[60px] w-full shrink-0 items-center justify-between",
        disabled && resolvedStatus === "idle" ? "opacity-60" : "",
        className,
      )}
      data-active-index={activeIndex}
      data-focused={isFocused && !disabled ? "true" : "false"}
      data-length={length}
      data-status={resolvedStatus}
      dir="ltr"
      role="group"
      aria-label="کد تأیید پیامکی"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
    >
      {/* Smooth sliding focus ring matching the reference micro-interaction */}
      <div aria-hidden="true" className="otp-focus-ring" />

      {Array.from({ length }, (_, index) => {
        const digit = chars[index] || "";
        const exitingDigit = !digit && exitingChars ? exitingChars[index] : "";
        const isActiveSlot = isFocused && activeIndex === index && resolvedStatus === "idle";
        const widthClass =
          length === 6
            ? "w-[min(60px,15%)] min-w-0 basis-[min(60px,15%)]"
            : "w-[60px] basis-[60px]";

        return (
          <div
            key={index}
            data-otp-index={index}
            className={cn(
              "otp-slot relative box-border flex h-[60px] shrink-0 items-center justify-center rounded-[16px] border border-border-default bg-transparent text-center font-[inherit] text-lg font-normal leading-6 text-text-primary",
              widthClass,
              digit && resolvedStatus === "idle" ? "border-primary-300" : "",
              boxClassName,
            )}
          >
            {/* Animated digit display */}
            {digit ? (
              <span
                key={`${index}-${digit}-${digitVersions[index]}`}
                aria-hidden="true"
                className="otp-digit-enter pointer-events-none select-none"
              >
                {digit}
              </span>
            ) : exitingDigit ? (
              <span
                aria-hidden="true"
                className="otp-digit-exit pointer-events-none select-none"
              >
                {exitingDigit}
              </span>
            ) : isActiveSlot && !disabled ? (
              <span
                aria-hidden="true"
                className="otp-caret pointer-events-none h-6 w-[1.5px] rounded-full bg-text-primary"
              />
            ) : null}

            {/* Native accessible input layer */}
            <input
              ref={(element) => {
                inputRefs.current[index] = element;
              }}
              aria-label={`رقم ${index + 1} کد تأیید`}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              className="absolute inset-0 size-full cursor-text border-0 bg-transparent p-0 text-center text-transparent caret-transparent outline-none disabled:cursor-not-allowed"
              disabled={disabled || resolvedStatus === "verifying" || resolvedStatus === "success"}
              inputMode="numeric"
              maxLength={index === 0 ? length : 1}
              onChange={(event) => handleChange(index, event)}
              onFocus={() => {
                setActiveIndex(index);
                setIsFocused(true);
              }}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={(event) => handlePaste(index, event)}
              type="text"
              value={digit}
            />
          </div>
        );
      })}
    </div>
  );
}

function OtpInput({
  label,
  value,
  setValue,
  onChange,
  onComplete,
  onVerify,
  length = 5,
  error = "",
  status = "idle", // "idle" | "verifying" | "success" | "error"
  disabled = false,
  autoFocus = false,
  onBack,
  className,
  containerClassName,
  boxClassName,
  boxesClassName,
  variant = "default", // "default" | "boxes"
  // Optional full-block boolean toggles & content props
  showHeader = false,
  title = "تأیید ورود به حساب",
  description = "کد پیامک‌شده را وارد کنید.",
  headerClassName,
  titleClassName,
  descriptionClassName,
  showHelper = false,
  helperText = "کد تأیید به شماره شما پیامک شده است.",
  helperContent,
  helperClassName,
  showTimer = false,
  resendAt,
  timeLeft,
  onResend,
  resendLabel,
  timerButtonClassName,
  resendButtonClassName,
  formSectionClassName,
  devOtp,
}) {
  const inputRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);

  const handleEnter = (e) => {
    const v = normalizeOtpDigits(e.target.value);
    if (v.length <= length) {
      setValue?.(v);
      onChange?.(v);
    }
  };

  const handleContainerClick = () => {
    if (!disabled) inputRef.current?.focus();
  };

  if (variant === "boxes") {
    const hasBlockElements = showHeader || showHelper || showTimer;

    if (!hasBlockElements) {
      return (
        <div className={cn("flex w-full flex-col gap-2", containerClassName)}>
          {label && (
            <div className="flex items-center justify-between">
              <label
                htmlFor="otp"
                className={cn(
                  "text-base text-text-primary transition-colors",
                  error ? "text-error" : "",
                )}
              >
                {label}
              </label>
              {onBack ? (
                <StrokeArrowLeftIcon className="ml-4 cursor-pointer" onClick={onBack} size={20} />
              ) : null}
            </div>
          )}

          <OtpBoxes
            length={length}
            value={value}
            setValue={setValue}
            onChange={onChange}
            onComplete={onComplete}
            onVerify={onVerify}
            disabled={disabled}
            error={error}
            status={status}
            autoFocus={autoFocus}
            className={cn(boxesClassName, className)}
            boxClassName={boxClassName}
          />
        </div>
      );
    }

    return (
      <div className={cn("flex w-full min-w-0 flex-col gap-6", containerClassName)}>
        {showHeader && (
          <div className={cn("flex w-full shrink-0 flex-col items-end gap-3", headerClassName)}>
            {title && (
              <h1
                dir="rtl"
                className={cn(
                  "box-border m-0 w-full max-w-full shrink-0 text-right font-[inherit] text-[22px] font-[450] leading-[30px] tracking-normal text-figma-auth-title",
                  titleClassName,
                )}
              >
                {title}
              </h1>
            )}
            {description && (
              <p
                dir="rtl"
                className={cn(
                  "box-border m-0 w-full max-w-full shrink-0 text-right font-[inherit] text-sm font-[325] leading-[22px] tracking-normal text-text-secondary",
                  descriptionClassName,
                )}
              >
                {description}
              </p>
            )}
          </div>
        )}

        <div className={cn("flex w-full shrink-0 flex-col gap-3", formSectionClassName)}>
          <OtpBoxes
            length={length}
            value={value}
            setValue={setValue}
            onChange={onChange}
            onComplete={onComplete}
            onVerify={onVerify}
            disabled={disabled}
            error={error}
            status={status}
            autoFocus={autoFocus}
            className={cn(boxesClassName, className)}
            boxClassName={boxClassName}
          />

          {showHelper && (
            <div
              className={cn(
                "flex min-h-[22px] w-full shrink-0 items-center justify-between",
                helperClassName,
              )}
              dir="ltr"
            >
              <p
                className={cn(
                  "box-border m-0 min-h-[22px] w-[calc(100%-28px)] max-w-[422px] text-right font-[inherit] text-sm font-[325] leading-[22px] [@media(max-width:480px)]:max-w-[calc(100%-28px)]",
                  error ? "text-figma-error" : "text-figma-auth-description",
                )}
                dir="rtl"
                aria-live="polite"
              >
                {error || helperContent || helperText}
                {devOtp && (
                  <span className="mr-2 inline-flex items-center gap-1 rounded bg-primary-50 px-1.5 py-0.5 text-[11px] font-medium leading-4 text-primary align-middle">
                    کد تست:{" "}
                    <bdi dir="ltr" className="font-mono font-semibold">
                      {devOtp}
                    </bdi>
                  </span>
                )}
              </p>
              <Image
                src="/assets/figma-auth/message-text.svg"
                alt=""
                aria-hidden
                width={20}
                height={20}
                unoptimized
                className="block size-5 shrink-0"
              />
            </div>
          )}

          {!showHelper && devOtp && (
            <p dir="rtl" className="m-0 text-right text-caption leading-4 text-text-muted">
              کد تست:{" "}
              <bdi dir="ltr" className="font-mono font-semibold text-primary">
                {devOtp}
              </bdi>
            </p>
          )}
        </div>

        {showTimer && (
          <OtpTimerButton
            key={resendAt}
            resendAt={resendAt}
            timeLeft={timeLeft}
            disabled={disabled}
            onResend={onResend}
            resendLabel={resendLabel}
            timerButtonClassName={timerButtonClassName}
            resendButtonClassName={resendButtonClassName}
          />
        )}
      </div>
    );
  }

  // Default (Classic single container with lines) - Frozen & safe for mobile
  return (
    <div className={`flex flex-col gap-2 ${containerClassName ?? ""}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor="otp"
            className={`text-base transition-colors text-gray-600 ${
              error ? "text-error-medium" : ""
            }`}
          >
            {label}
          </label>
          {onBack ? (
            <StrokeArrowLeftIcon className="ml-4" onClick={onBack} size={20} />
          ) : null}
        </div>
      )}

      {/* OtpInput box */}
      <div
        onClick={handleContainerClick}
        className={`relative w-full h-12 rounded-lg bg-gray-200 flex items-center justify-center transition-colors
          ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-text"}
           ${className ?? ""}`}
      >
        {/* Hidden input */}
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="\d*"
          value={value ?? ""}
          onChange={handleEnter}
          maxLength={length}
          className="absolute opacity-0 w-full h-full"
          autoComplete="one-time-code"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
        />

        {/* Boxes */}
        <div dir="ltr" className="flex items-center gap-2">
          {Array.from({ length }).map((_, index) => {
            const active = isFocused && (value ?? "").length === index;

            return (
              <div
                key={index}
                className="flex flex-col items-center w-8 relative"
              >
                {/* number */}
                <span className="text-xl font-medium h-6">
                  {value?.[index] ? value[index] : ""}
                </span>

                {/* Cursor */}
                {active && (
                  <div className="absolute bottom-1.5 w-[2px] h-4 bg-gray-800 animate-bounce" />
                )}

                {/* Line */}
                <div
                  className={`w-4 h-0.5 rounded-full transition-colors ${
                    value?.[index]
                      ? error
                        ? "bg-error-medium"
                        : "bg-primary"
                      : error
                        ? "bg-error-medium"
                        : "bg-gray-400"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Error message */}
      {error && <p className="text-xs text-error-medium mt-1">{error}</p>}
    </div>
  );
}

export default OtpInput;
