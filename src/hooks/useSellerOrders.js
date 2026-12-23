"use client";

import { useEffect, useState } from "react";
import { getSellerOrder, getSellerOrders } from "@/lib/server/actions/seller-panel";
import { mapSellerOrder } from "@/lib/client/sellerOrders";
import { toEnglishNumber } from "@/lib/client/utils";

export default function useSellerOrders({ query, statusGroup, sort, page, perPage }) {
  const [state, setState] = useState({ orders: [], counts: {}, total: 0, loading: true, error: "" });
  const [attempt, setAttempt] = useState(0);
  const requestKey = JSON.stringify([query, statusGroup, sort, page, perPage, attempt]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = await getSellerOrders({
          page, per_page: perPage, search: toEnglishNumber(query.trim()) || undefined,
          status_group: statusGroup || undefined, sort,
        });
        if (!active) return;
        if (!result.ok || !Array.isArray(result.data?.orders)) {
          setState({ requestKey, orders: [], counts: {}, total: 0, loading: false, error: result.message || "دریافت سفارش‌ها انجام نشد." });
          return;
        }
        setState({ requestKey, orders: result.data.orders.map(mapSellerOrder), counts: result.data.status_counts || {},
          total: result.data.pagination?.total || 0, loading: false, error: "" });
      } catch {
        if (active) setState({ requestKey, orders: [], counts: {}, total: 0, loading: false, error: "دریافت سفارش‌ها انجام نشد." });
      }
    }
    const timer = setTimeout(load, query ? 300 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [requestKey, query, statusGroup, sort, page, perPage]);

  function retry() {
    setState({ orders: [], counts: {}, total: 0, loading: true, error: "" });
    setAttempt((value) => value + 1);
  }
  return { ...state, fetching: state.requestKey !== requestKey, retry };
}

export function useSellerOrder(id) {
  const [state, setState] = useState({ id, order: null, loading: true, error: "" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = await getSellerOrder(id);
        if (!active) return;
        if (!result.ok || !result.data?.id) {
          setState({ id, order: null, loading: false, error: result.message || "سفارش یافت نشد." });
          return;
        }
        setState({ id, order: mapSellerOrder(result.data), loading: false, error: "" });
      } catch {
        if (active) setState({ id, order: null, loading: false, error: "دریافت سفارش انجام نشد." });
      }
    }
    void load();
    return () => { active = false; };
  }, [id, attempt]);

  function retry() {
    setState({ id, order: null, loading: true, error: "" });
    setAttempt((value) => value + 1);
  }
  return state.id === id ? { ...state, retry } : { order: null, loading: true, error: "", retry };
}
