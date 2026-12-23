"use server";

import http from "@/app/api/axiosInstance";
import { saveBuyerSession } from "@/lib/server/buyerSession";

function serializeAuthError(error) {
  const serialized = {
    name: typeof error?.name === "string" ? error.name : "Error",
    message: typeof error?.message === "string" ? error.message : "درخواست ناموفق بود.",
  };
  const status = error?.response?.status;
  const responseMessage = error?.response?.data?.message;

  if (Number.isInteger(status)) {
    serialized.response = {
      status,
      data: typeof responseMessage === "string" ? { message: responseMessage } : {},
    };
  }

  return serialized;
}

function logAuthError(message, error) {
  if (process.env.NODE_ENV === "development") {
    console.error(message, {
      status: error?.response?.status,
      code: error?.code,
    });
  }
}

function stripAuthSecrets(value) {
  if (Array.isArray(value)) return value.map(stripAuthSecrets);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => {
        const normalizedKey = key.toLowerCase();
        return (
          !normalizedKey.startsWith("otp") &&
          !normalizedKey.includes("token") &&
          normalizedKey !== "authorization"
        );
      })
      .map(([key, nestedValue]) => [key, stripAuthSecrets(nestedValue)]),
  );
}

export async function sendOtp(bodyData) {
  try {
    const response = await http({
      url: "/auth/send-otp",
      method: "POST",
      data: bodyData,
    });
    return { sendOtpRes: stripAuthSecrets(response.data) };
  } catch (err) {
    logAuthError("Error sending OTP:", err);
    return { sendOtpErr: serializeAuthError(err) };
  }
}

export async function checkAuthValidation(bodyData) {
  try {
    const response = await http({
      url: "/auth/otp-validation",
      method: "POST",
      data: bodyData,
    });
    return { checkRes: stripAuthSecrets(response.data) };
  } catch (err) {
    logAuthError("Error checking OTP:", err);
    return { checkErr: serializeAuthError(err) };
  }
}

export async function registerUser(bodyData) {
  try {
    const response = await http({
      url: "/auth/otp-auth",
      method: "POST",
      data: bodyData,
    });
    const authData = response.data?.data;
    const token = authData?.token;

    if (typeof token !== "string" || !token.trim()) {
      return { registerErr: { name: "Error", message: "پاسخ ورود از سرور کامل نیست." } };
    }

    const user =
      authData.user && typeof authData.user === "object" && !Array.isArray(authData.user)
        ? authData.user
        : {};
    await saveBuyerSession(token, user);

    return { registerRes: stripAuthSecrets(response.data) };
  } catch (err) {
    logAuthError("Error registering user:", err);
    return { registerErr: serializeAuthError(err) };
  }
}
