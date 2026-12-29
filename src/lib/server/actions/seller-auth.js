"use server";

import { cookies, headers } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REGISTRATION_COOKIE,
  clearSession,
  handleUnexpectedSellerAuthError,
  invalid,
  requestSellerAuth,
  saveSession,
  unavailable,
  withSession,
  writeCookie,
} from "@/lib/server/sellerSession";

// Check whether any seller session cookie is present
export async function hasSellerSession() {
  try {
    const cookieStore = await cookies();
    return cookieStore.has(ACCESS_COOKIE) || cookieStore.has(REFRESH_COOKIE);
  } catch (err) {
    handleUnexpectedSellerAuthError("hasSellerSession", err);
    return false;
  }
}

function publicChallenge(result) {
  if (!result.ok) return result;
  const { challenge_id, code_length, resend_after, expires_in, mobile_masked, seller_type } =
    result.data ?? {};
  if (
    !challenge_id ||
    ![5, 6].includes(code_length) ||
    !Number.isFinite(resend_after) ||
    resend_after < 0 ||
    !Number.isFinite(expires_in) ||
    expires_in <= 0
  )
    return unavailable;
  return {
    ok: true,
    data: { challenge_id, code_length, resend_after, expires_in, mobile_masked, seller_type },
  };
}

// TEMP-DEV-OTP: local-only test code lookup, see TEMP-DEV-OTP.md at repo root.
const DEV_OTP_COOKIE = "tagmall_local_otp_challenge";

function isLoopbackHost(hostname) {
  return ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
}

async function localDevOtpAllowed() {
  if (process.env.NODE_ENV !== "development" || !process.env.SELLER_API_BASE_URL) return false;
  try {
    const backend = new URL(process.env.SELLER_API_BASE_URL);
    const host = (await headers()).get("host");
    const frontend = new URL(`http://${host}`);
    return Boolean(host && isLoopbackHost(backend.hostname) && isLoopbackHost(frontend.hostname));
  } catch {
    return false;
  }
}

function devOtpSignature(payload) {
  globalThis.__tagmallLocalOtpKey ??= randomBytes(32);
  return createHmac("sha256", globalThis.__tagmallLocalOtpKey).update(payload).digest("base64url");
}

async function rememberDevOtp(challenge, mobile) {
  // A resend can become available when the original code expires.
  const retention = Math.min(600, Math.max(challenge.expires_in, challenge.resend_after) + 120);
  const payload = Buffer.from(JSON.stringify({
    challenge: challenge.challenge_id,
    mobile,
    expires: Date.now() + retention * 1000,
  })).toString("base64url");
  (await cookies()).set(DEV_OTP_COOKIE, `${payload}.${devOtpSignature(payload)}`, {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: retention,
  });
}

async function readDevOtpMobile(challengeId) {
  const value = (await cookies()).get(DEV_OTP_COOKIE)?.value;
  if (!value) return undefined;
  try {
    const [payload, signature] = value.split(".");
    const actual = Buffer.from(signature || "");
    const expected = Buffer.from(devOtpSignature(payload));
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return undefined;
    const saved = JSON.parse(Buffer.from(payload, "base64url").toString());
    return saved.challenge === challengeId && saved.expires > Date.now() ? saved.mobile : undefined;
  } catch {
    return undefined;
  }
}

async function fetchDevOtp(mobile) {
  if (!mobile || !(await localDevOtpAllowed())) return undefined;
  const result = await requestSellerAuth({
    url: "/auth/otp/test-code",
    method: "POST",
    data: { mobile },
  });
  return result.ok && typeof result.data?.code === "string" ? result.data.code : undefined;
}

// OTP request, resend, and verification actions
export async function startSellerOtp({
  seller_type,
  mobile,
  company_national_id,
  captcha_token,
  deviceId,
}) {
  try {
    const rawResult = await requestSellerAuth({
      url: "/auth/otp/request",
      method: "POST",
      data: {
        seller_type,
        mobile,
        ...(seller_type === "LEGAL" && { company_national_id }),
        ...(captcha_token !== undefined && { captcha_token }),
      },
      deviceId,
    });
    const result = publicChallenge(rawResult);
    if (
      process.env.NODE_ENV === "development" &&
      seller_type === "INDIVIDUAL" &&
      rawResult.ok &&
      !result.ok
    ) {
      console.info("[seller-auth:debug] otp-request:invalid-challenge-shape", {
        dataKeys: rawResult.data && typeof rawResult.data === "object" ? Object.keys(rawResult.data) : null,
        codeLength: rawResult.data?.code_length,
        resendAfter: rawResult.data?.resend_after,
        expiresIn: rawResult.data?.expires_in,
        hasChallengeId: Boolean(rawResult.data?.challenge_id),
        sellerType: rawResult.data?.seller_type,
      });
    }
    if (!result.ok) {
      if (process.env.NODE_ENV === "development" && seller_type === "INDIVIDUAL") {
        console.error("[seller-auth:debug] startSellerOtp:failed", result);
      }
      return result;
    }

    const cookieStore = await cookies();
    cookieStore.delete(REGISTRATION_COOKIE);
    const devOtp = await fetchDevOtp(mobile); // TEMP-DEV-OTP
    if (devOtp) {
      await rememberDevOtp(result.data, mobile);
      result.data.devOtp = devOtp;
    }
    return result;
  } catch (err) {
    if (process.env.NODE_ENV === "development" && seller_type === "INDIVIDUAL") {
      console.error("[seller-auth:debug] startSellerOtp:exception", {
        name: err?.name,
        code: err?.code,
        message: err?.message,
        stack: err?.stack,
      });
    }
    return handleUnexpectedSellerAuthError("startSellerOtp", err);
  }
}

export async function resendSellerOtp({ challenge_id, captcha_token, deviceId }) {
  try {
    const result = publicChallenge(
      // TEMP-DEV-OTP
      await requestSellerAuth({
        url: "/auth/otp/resend",
        method: "POST",
        data: {
          challenge_id,
          ...(captcha_token !== undefined && { captcha_token }),
        },
        deviceId,
      }),
    );
    if (result.ok && await localDevOtpAllowed()) {
      const mobile = await readDevOtpMobile(challenge_id);
      const devOtp = await fetchDevOtp(mobile);
      if (devOtp) {
        await rememberDevOtp(result.data, mobile);
        result.data.devOtp = devOtp;
      }
    } // TEMP-DEV-OTP
    return result;
  } catch (err) {
    return handleUnexpectedSellerAuthError("resendSellerOtp", err);
  }
}

export async function verifySellerOtp({ challenge_id, code, deviceId }) {
  try {
    const result = await requestSellerAuth({
      url: "/auth/otp/verify",
      method: "POST",
      data: { challenge_id, code },
      deviceId,
    });
    if (!result.ok) return result;
    const data = result.data;
    const cookieStore = await cookies();
    if (data?.status === "REGISTRATION_REQUIRED") {
      if (!data.registration_token || !Number.isInteger(data.expires_in) || data.expires_in <= 0)
        return unavailable;
      writeCookie(cookieStore, REGISTRATION_COOKIE, data.registration_token, data.expires_in);
      return { ok: true, data: { status: data.status, seller_preview: data.seller_preview } };
    }
    if (
      !["AUTHENTICATED", "ONBOARDING_REQUIRED"].includes(data?.status) ||
      !saveSession(cookieStore, data)
    ) {
      return unavailable;
    }
    cookieStore.delete(REGISTRATION_COOKIE);
    cookieStore.delete(DEV_OTP_COOKIE);
    return { ok: true, data: { status: data.status } };
  } catch (err) {
    return handleUnexpectedSellerAuthError("verifySellerOtp", err);
  }
}

// Registration action for individual and legal sellers
export async function registerSeller(type, fields) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(REGISTRATION_COOKIE)?.value;
    if (!token) {
      return {
        ok: false,
        status: 403,
        code: "REGISTRATION_TOKEN_INVALID",
        message: invalid.message,
      };
    }
    if (!["individual", "legal"].includes(type)) return unavailable;
    const result = await requestSellerAuth({
      url: "/auth/registrations/" + type,
      method: "POST",
      data: { ...fields, registration_token: token },
    });
    if (!result.ok) {
      if (result.code === "REGISTRATION_TOKEN_INVALID") cookieStore.delete(REGISTRATION_COOKIE);
      return result;
    }
    if (!saveSession(cookieStore, result.data)) return unavailable;
    cookieStore.delete(REGISTRATION_COOKIE);
    return { ok: true };
  } catch (err) {
    return handleUnexpectedSellerAuthError("registerSeller", err);
  }
}

export async function getSellerPanelSession() {
  try {
    return await withSession(async (access) => {
      const me = await requestSellerAuth({ url: "/auth/me", method: "GET", accessToken: access });
      if (!me.ok) return me;
      if (!me.data?.seller?.status) return unavailable;
      const active = me.data.seller.status === "ACTIVE";
      // TEMP-DEV-ONBOARDING: authenticated, read-only local preview.
      const preview = me.data.seller.status === "ONBOARDING"
        && process.env.SELLER_DEV_ONBOARDING_PREVIEW === "true"
        && await localDevOtpAllowed();
      const panelAllowed = active || preview;
      if (active && Array.isArray(me.data.seller.sections) && !me.data.seller.sections.includes("dashboard")) {
        return { ok: true, data: { ...me.data, summary: null } };
      }
      const panel = await requestSellerAuth({
        url: panelAllowed ? "/dashboard/summary?recent_orders_limit=50" : "/onboarding/state",
        method: "GET",
        accessToken: access,
      });
      if (!panel.ok) return panel;
      if (panelAllowed && (
        String(panel.data?.seller?.id) !== String(me.data.seller.id) ||
        !panel.data?.stats ||
        !Array.isArray(panel.data?.monthly_sales_chart?.items) ||
        !Array.isArray(panel.data?.top_products) ||
        !Array.isArray(panel.data?.recent_orders)
      )) return unavailable;
      return {
        ok: true,
        data: { ...me.data, ...(panelAllowed ? { summary: panel.data, localOnboardingPreview: preview } : { onboarding: panel.data }) },
      };
    });
  } catch (err) {
    return handleUnexpectedSellerAuthError("getSellerPanelSession", err);
  }
}

export async function getSellerRecentOrders() {
  try {
    return await withSession(async (access) => {
      const result = await requestSellerAuth({
        url: "/dashboard/summary?recent_orders_limit=50&top_products_limit=1&months=1",
        method: "GET",
        accessToken: access,
      });
      if (!result.ok) return result;
      if (!Array.isArray(result.data?.recent_orders)) return unavailable;
      return { ok: true, data: result.data.recent_orders };
    });
  } catch (err) {
    return handleUnexpectedSellerAuthError("getSellerRecentOrders", err);
  }
}

export async function logoutSeller() {
  try {
    const result = await withSession((access) =>
      requestSellerAuth({ url: "/auth/logout", method: "POST", accessToken: access, data: {} }),
    );
    if (result.ok || result.status === 401 || result.status === 403) {
      const cookieStore = await cookies();
      clearSession(cookieStore);
      return { ok: true };
    }
    return result;
  } catch (err) {
    return handleUnexpectedSellerAuthError("logoutSeller", err);
  }
}
