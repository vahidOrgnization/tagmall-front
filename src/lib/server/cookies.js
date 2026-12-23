"use server";

import { hasBuyerSessionCookie } from "@/lib/server/buyerSession";

export async function hasBuyerSession() {
  return hasBuyerSessionCookie();
}
