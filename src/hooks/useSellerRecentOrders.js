"use client";

import { useEffect, useState } from "react";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import { getSellerRecentOrders } from "@/lib/server/actions/seller-auth";

export default function useSellerRecentOrders() {
  const session = useSellerSession();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = await getSellerRecentOrders();
        if (!active) return;
        if (result.ok) {
          setOrders(result.data);
          setError("");
        } else {
          setError(result.message || "دریافت سفارش‌ها انجام نشد.");
        }
      } catch {
        if (active) setError("دریافت سفارش‌ها انجام نشد.");
      }
    }
    void load();
    return () => { active = false; };
  }, [attempt]);

  return {
    orders: orders ?? session?.summary?.recent_orders,
    loading: orders === null && !error,
    error,
    retry: () => { setError(""); setAttempt((value) => value + 1); },
  };
}
