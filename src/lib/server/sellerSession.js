import "server-only";

import { cookies } from "next/headers";
import http from "@/app/api/axiosInstance";

export const ACCESS_COOKIE = "tagmall_seller_access";
export const REFRESH_COOKIE = "tagmall_seller_refresh";
export const REGISTRATION_COOKIE = "tagmall_seller_registration";
const refreshes = new Map();

export const unavailable = { ok: false, message: "ارتباط با سامانهٔ فروشندگان برقرار نشد." };
export const invalid = { ok: false, status: 401, message: "لطفاً دوباره وارد شوید." };

export function writeCookie(cookieStore, name, value, maxAge) {
  cookieStore.set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

function logSellerAuthError(action, details) {
  if (process.env.NODE_ENV === "development") {
    // Avoid logging request payloads, mobile numbers, OTPs, or authentication headers.
    console.error("[seller-auth] " + action, details);
  }
}

export function handleUnexpectedSellerAuthError(action, error) {
  logSellerAuthError(action, { name: error?.name || "Error" });
  return unavailable;
}

function serializeSellerAuthError(error) {
  const response = error?.response;
  if (!response) return unavailable;

  const { data, status, headers } = response;
  return {
    ok: false,
    status,
    message: data?.message || unavailable.message,
    code: data?.error_code,
    errors: data?.errors,
    attempts: data?.remaining_attempts,
    retryAfter: Number(data?.retry_after ?? headers?.["retry-after"]) || 0,
  };
}

const SENSITIVE_LOG_KEYS = new Set([
  "mobile",
  "mobile_masked",
  "phone",
  "otp",
  "code",
  "token",
  "access_token",
  "refresh_token",
  "registration_token",
  "captcha_token",
  "company_national_id",
  "authorization",
]);

function sanitizeForLog(value) {
  if (Array.isArray(value)) return value.map(sanitizeForLog);
  if (!value || typeof value !== "object") return value;
  const output = {};
  for (const [key, item] of Object.entries(value)) {
    output[key] = SENSITIVE_LOG_KEYS.has(key.toLowerCase()) ? "[REDACTED]" : sanitizeForLog(item);
  }
  return output;
}

function logSellerAuthDebug(label, details) {
  if (process.env.NODE_ENV === "development") {
    console.info("[seller-auth:debug] " + label, sanitizeForLog(details));
  }
}

export async function requestSellerAuth({ url, method, data, params, accessToken, deviceId }) {
  const baseURL = (process.env.SELLER_API_BASE_URL || "https://backend.tagmall.ir/api/v1/seller")
    .replace(/\/+$/, "");

  if (!baseURL || (process.env.NODE_ENV === "production" && !baseURL.startsWith("https://"))) {
    if (isIndividualOtpRequest) {
      logSellerAuthDebug("otp-request:config-error", {
        hasBaseURL: Boolean(baseURL),
        nodeEnv: process.env.NODE_ENV,
      });
    }
    return unavailable;
  }

  const headers = { Accept: "application/json", "Accept-Language": "fa-IR" };
  if (data instanceof FormData) headers["Content-Type"] = "multipart/form-data";
  else if (method === "POST" || method === "PATCH") headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = "Bearer " + accessToken;
  if (typeof deviceId === "string" && /^[a-f0-9-]{36}$/i.test(deviceId)) {
    headers["X-Device-Id"] = deviceId;
  }

  try {
    const response = await http({
      baseURL,
      url,
      method,
      data,
      params,
      headers,
      // shortcut: temporarily raised to 30s until backend latency is tuned
      timeout: 30000,
      maxRedirects: 0,
    });
    const responseData = response.data;
    if (isIndividualOtpRequest) {
      logSellerAuthDebug("otp-request:response", {
        status: response.status,
        statusText: response.statusText,
        contentType: response.headers?.["content-type"],
        body: responseData,
      });
    }
    if (responseData?.success !== true) {
      if (isIndividualOtpRequest) {
        logSellerAuthDebug("otp-request:unexpected-response", {
          status: response.status,
          success: responseData?.success,
          body: responseData,
        });
      }
      return unavailable;
    }
    return { ok: true, data: responseData.data };
  } catch (err) {
    const serialized = serializeSellerAuthError(err);
    if (isIndividualOtpRequest && process.env.NODE_ENV === "development") {
      const safeHeaders = err?.response?.headers
        ? Object.fromEntries(
            Object.entries(err.response.headers).filter(
              ([k]) => !["set-cookie", "authorization"].includes(k.toLowerCase()),
            ),
          )
        : null;
      console.error(
        "[seller-auth:debug] otp-request:error",
        sanitizeForLog({
          status: serialized.status ?? null,
          statusText: err?.response?.statusText ?? null,
          errorName: err?.name,
          axiosCode: err?.code,
          errorMessage: err?.message,
          responseHeaders: safeHeaders,
          responseBody: err?.response?.data ?? null,
          serialized,
        }),
      );
    }
    logSellerAuthError(method, {
      status: serialized.status,
      name: err?.name,
    });
    return serialized;
  }
}

export function saveSession(cookieStore, data) {
  if (
    !data?.access_token ||
    !data.refresh_token ||
    !Number.isInteger(data.expires_in) ||
    data.expires_in <= 0 ||
    !Number.isInteger(data.refresh_expires_in) ||
    data.refresh_expires_in <= 0
  )
    return false;

  writeCookie(cookieStore, ACCESS_COOKIE, data.access_token, data.expires_in);
  writeCookie(cookieStore, REFRESH_COOKIE, data.refresh_token, data.refresh_expires_in);
  return true;
}

function refreshSession(token) {
  if (!refreshes.has(token)) {
    const pending = requestSellerAuth({
      url: "/auth/token/refresh",
      method: "POST",
      data: { refresh_token: token },
    });
    refreshes.set(token, pending);
    const release = () => refreshes.delete(token);
    void pending.then(release, release);
  }
  return refreshes.get(token);
}

export function clearSession(cookieStore) {
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
  cookieStore.delete(REGISTRATION_COOKIE);
}

export async function withSession(operation) {
  const cookieStore = await cookies();
  const access = cookieStore.get(ACCESS_COOKIE)?.value;
  if (access) {
    const result = await operation(access);
    if (result.status !== 401) return result;
  }
  const token = cookieStore.get(REFRESH_COOKIE)?.value;
  if (!token) {
    clearSession(cookieStore);
    return invalid;
  }
  const result = await refreshSession(token);
  if (!result.ok) {
    if (result.status === 401 || result.status === 403) clearSession(cookieStore);
    return result;
  }
  if (!saveSession(cookieStore, result.data)) return unavailable;
  return operation(result.data.access_token);
}
