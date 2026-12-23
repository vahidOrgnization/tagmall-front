"use client";

import { useEffect, useState } from "react";
import {
  getSellerOrder,
  getSellerConversations,
  getSellerConversationMessages,
  sendSellerConversationMessage,
} from "@/lib/server/actions/seller-panel";

export default function useSellerOrderConversation(orderId) {
  const [state, setState] = useState({ loading: true, conversation: null, messages: [], error: "" });
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const order = await getSellerOrder(orderId);
        const customerId = order.data?.customer?.id;
        if (!order.ok || !customerId) throw new Error(order.message || "خریدار سفارش یافت نشد.");
        let conversation = null;
        for (let page = 1, last = 1; page <= last; page += 1) {
          const result = await getSellerConversations({ page, per_page: 100 });
          if (!active) return;
          if (!result.ok || !Array.isArray(result.data?.conversations)) {
            throw new Error(result.message || "دریافت گفتگوها انجام نشد.");
          }
          const matches = result.data.conversations.filter((item) => item.other_user?.id === customerId);
          conversation = matches.find((item) => item.status === "open") || matches[0] || conversation;
          if (conversation?.status === "open") break;
          last = result.data.pagination?.last_page || 1;
        }
        if (!conversation) {
          if (active) setState({ loading: false, conversation: null, messages: [], error: "" });
          return;
        }
        const messages = [];
        for (let page = 1, last = 1; page <= last; page += 1) {
          const result = await getSellerConversationMessages(conversation.id, { page, per_page: 100 });
          if (!active) return;
          if (!result.ok || !Array.isArray(result.data?.messages)) {
            throw new Error(result.message || "دریافت پیام‌ها انجام نشد.");
          }
          messages.push(...result.data.messages);
          last = result.data.pagination?.last_page || 1;
        }
        if (active) setState({ loading: false, conversation, messages, error: "" });
      } catch (error) {
        if (active) setState({ loading: false, conversation: null, messages: [], error: error.message || "دریافت گفتگو انجام نشد." });
      }
    }
    void load();
    return () => { active = false; };
  }, [orderId, attempt]);

  async function send(body) {
    if (!state.conversation || !body.trim() || sending) return false;
    setSending(true);
    try {
      const result = await sendSellerConversationMessage(state.conversation.id, { body: body.trim() });
      if (!result.ok || !result.data?.message) {
        setState((previous) => ({ ...previous, error: result.message || "ارسال پیام انجام نشد." }));
        return false;
      }
      setState((previous) => ({ ...previous, messages: [...previous.messages, result.data.message], error: "" }));
      return true;
    } catch {
      setState((previous) => ({ ...previous, error: "ارسال پیام انجام نشد." }));
      return false;
    } finally {
      setSending(false);
    }
  }

  function retry() {
    setState({ loading: true, conversation: null, messages: [], error: "" });
    setAttempt((value) => value + 1);
  }

  return { ...state, sending, send, retry };
}
