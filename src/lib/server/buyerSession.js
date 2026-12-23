import "server-only";

import { cookies } from "next/headers";

const buyerCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60,
};

export async function getBuyerAuthorizationHeaders() {
  const token = (await cookies()).get("accessToken")?.value;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function hasBuyerSessionCookie() {
  return Boolean((await cookies()).get("accessToken")?.value);
}

export async function saveBuyerSession(token, user) {
  const cookieStore = await cookies();

  try {
    cookieStore.set("accessToken", token, buyerCookieOptions);
    cookieStore.set("user", JSON.stringify(user), buyerCookieOptions);
  } catch (error) {
    cookieStore.delete("accessToken");
    cookieStore.delete("user");
    throw error;
  }
}

export async function saveBuyerUser(user) {
  const cookieStore = await cookies();
  cookieStore.set("user", user, buyerCookieOptions);
}

export async function clearBuyerSession() {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("user");
}
