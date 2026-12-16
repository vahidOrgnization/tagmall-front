"use server";

import { cookies } from "next/headers";

const buyerCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60,
};

export async function saveToken(token) {
  const cookieStore = await cookies();
  cookieStore.set("accessToken", token, buyerCookieOptions);
}

export async function saveUser(user) {
  const cookieStore = await cookies();
  cookieStore.set("user", user, buyerCookieOptions);
}

export async function getToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken");
  return token?.value || undefined;
}

export async function getUser() {
  const cookieStore = await cookies();
  if (cookieStore.has("user")) return cookieStore.get("user");
  else return "";
}

export async function deleteTokenUserCookie() {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("user");
}
