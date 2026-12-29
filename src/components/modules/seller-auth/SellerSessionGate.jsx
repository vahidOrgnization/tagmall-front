"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { redirect, usePathname, useRouter } from "next/navigation";
import { getSellerPanelSession, logoutSeller } from "@/lib/server/actions/seller-auth";
import { toPersianNumber } from "@/lib/client/utils";
import SellerPageSkeleton, { sellerSkeletonVariant } from "@/components/modules/seller-panel/components/SellerPageSkeleton";
import toast from "react-hot-toast";

const SellerSessionContext = createContext(null);

export function useSellerSession() {
  return useContext(SellerSessionContext);
}

let queue = Promise.resolve();
function withSellerLock(operation) {
  if (navigator.locks) return navigator.locks.request("tagmall-seller-session", operation);
  const next = queue.then(operation);
  queue = next.catch(() => {});
  return next;
}

export function SellerLogoutButton({ children, className }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function handleLogout() {
    setBusy(true);
    try {
      const result = await withSellerLock(logoutSeller);
      if (result.ok) {
        router.replace("/seller/login");
        router.refresh();
      } else toast.error(result.message);
    } catch {
      toast.error("خروج انجام نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" className={className} onClick={handleLogout} disabled={busy}>
      {children}
    </button>
  );
}

const steps = {
  IDENTITY: "اطلاعات هویتی",
  STORE_INFO: "اطلاعات فروشگاه",
  BANK_INFO: "اطلاعات بانکی",
  DOCUMENTS: "مدارک",
  CONTRACT: "قرارداد",
};

const stages = {
  ONBOARDING: "تکمیل اطلاعات فروشنده",
  PENDING_REVIEW: "در انتظار بررسی",
  REJECTED: "اطلاعات نیاز به اصلاح دارد",
};

export default function SellerSessionGate({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const hasSessionRef = useRef(false);
  const lastLoadedAtRef = useRef(0);
  const backgroundFailuresRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let running = false;
    async function load() {
      if (running || cancelled) return;
      running = true;
      try {
        const result = await withSellerLock(() => (cancelled ? null : getSellerPanelSession()));
        if (cancelled || !result) return;
        if (result.ok) {
          hasSessionRef.current = true;
          lastLoadedAtRef.current = Date.now();
          backgroundFailuresRef.current = 0;
          const serverTime = result.data?.summary?.server_time;
          if (serverTime?.jalali_formatted) {
            serverTime.jalali_formatted = toPersianNumber(serverTime.jalali_formatted);
          }
          setSession(result.data);
          setError("");
        } else if (result.status === 401) {
          hasSessionRef.current = false;
          setSession(null);
          router.replace("/seller/login");
        } else if (result.status === 403) {
          hasSessionRef.current = false;
          setSession(null);
          setError(result.message || "دسترسی به پنل فروشنده مجاز نیست.");
        } else {
          // Ignore a single transient background refresh blip; show warning if it persists
          backgroundFailuresRef.current += 1;
          if (!hasSessionRef.current || backgroundFailuresRef.current >= 2) {
            setError(result.message || "بازیابی نشست فروشنده انجام نشد.");
          }
        }
      } catch {
        if (!cancelled) {
          backgroundFailuresRef.current += 1;
          if (!hasSessionRef.current || backgroundFailuresRef.current >= 2) {
            setError("بازیابی نشست فروشنده انجام نشد.");
          }
        }
      } finally {
        running = false;
      }
    }
    void load();
    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, 180000);
    function onVisible() {
      if (!document.hidden && Date.now() - lastLoadedAtRef.current >= 60000) void load();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router, retry]);

  if (error && !session) return (
    <section className="mx-auto max-w-lg space-y-4 p-6">
      <p role="alert">{error}</p>
      <button type="button" onClick={() => { setError(""); setRetry((value) => value + 1); }}>تلاش دوباره</button>
      <SellerLogoutButton className="ms-4">خروج</SellerLogoutButton>
    </section>
  );
  if (!session) return (
    <div className="theme-new yekan-bakh-ui flex min-h-dvh bg-surface-muted">
      <SellerPageSkeleton variant={sellerSkeletonVariant(pathname)} withSidebar />
    </div>
  );
  const warning = error && (
    <div role="alert" className="theme-new yekan-bakh-ui flex flex-wrap items-center gap-3 bg-surface px-4 py-3 text-small text-text-primary">
      <p>به‌روزرسانی نشست انجام نشد. اطلاعات نمایش‌داده‌شده ممکن است قدیمی باشد.</p>
      <button
        type="button"
        className="rounded-lg border border-border-default px-3 py-2 text-primary focus-visible:outline-2 focus-visible:outline-primary"
        onClick={() => setRetry((value) => value + 1)}
      >
        تلاش دوباره
      </button>
    </div>
  );
  const showDashboard = session.onboarding?.status === "ONBOARDING";
  if (showDashboard && pathname !== "/seller") redirect("/seller");
  if (session.onboarding && !showDashboard) {
    const state = session.onboarding;
    return (
      <>
      {warning}
      <section className="theme-new yekan-bakh-ui mx-auto mt-8 max-w-lg space-y-4 rounded-xl bg-surface p-6">
        <h1 className="text-h4">{stages[state.status] || "وضعیت حساب فروشنده"}</h1>
        {state.verification_note && <p>{state.verification_note}</p>}
        <ol className="space-y-2">
          {state.steps?.map(({ key, completed }) => (
            <li key={key} aria-current={state.current_step === key ? "step" : undefined}>
              {steps[key] || key} ·{" "}
              {completed
                ? "تکمیل شده"
                : state.current_step === key
                  ? "مرحلهٔ فعلی"
                  : "در انتظار تکمیل"}
            </li>
          ))}
        </ol>
        <SellerLogoutButton>خروج از حساب</SellerLogoutButton>
      </section>
      </>
    );
  }
  return (
    <>
      {warning}
      <SellerSessionContext.Provider value={session}>{children}</SellerSessionContext.Provider>
    </>
  );
}
