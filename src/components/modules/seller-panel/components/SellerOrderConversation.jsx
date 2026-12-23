"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import useSellerOrderConversation from "@/hooks/useSellerOrderConversation";
import { CloseIcon } from "@/icons";

export default function SellerOrderConversation({ order, onClose, returnFocusRef }) {
  const { loading, conversation, messages, error, sending, send, retry } = useSellerOrderConversation(order.id);
  const [draft, setDraft] = useState("");
  const messageListRef = useRef(null);

  useEffect(() => {
    const list = messageListRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  async function submit(event) {
    event.preventDefault();
    if (await send(draft)) setDraft("");
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !sending && onClose()}>
      <DialogContent dir="rtl" showCloseButton={false}
        onCloseAutoFocus={(event) => { event.preventDefault(); returnFocusRef.current?.focus(); }}
        overlayClassName="theme-new yekan-bakh-ui bg-text-primary/40! backdrop-blur-none!"
        className="theme-new yekan-bakh-ui max-h-[90dvh] overflow-y-auto rounded-card border-0 bg-surface p-6! text-text-primary lg:max-w-lg! max-sm:top-auto! max-sm:bottom-0! max-sm:left-0! max-sm:w-dvw! max-sm:max-w-none! max-sm:translate-x-0! max-sm:translate-y-0! max-sm:rounded-b-none">
        <div className="flex items-center justify-between gap-3">
          <DialogTitle className="text-right text-h5! tracking-normal">گفتگو با خریدار</DialogTitle>
          <DialogClose asChild>
            <button type="button" aria-label="بستن" disabled={sending}
              className="flex size-10 items-center justify-center rounded-lg bg-surface-subtle">
              <CloseIcon size={20} />
            </button>
          </DialogClose>
        </div>
        <DialogDescription className="mt-2 text-small text-text-muted">
          {order.buyer} · سفارش <bdi>{order.number}</bdi>
        </DialogDescription>
        <div ref={messageListRef} role="log" aria-label="پیام‌های گفتگو" tabIndex={0}
          className="mt-4 flex max-h-80 min-h-24 flex-col gap-3 overflow-y-auto overscroll-contain border-y border-border-default py-4 focus-visible:outline-2 focus-visible:outline-primary">
          {loading && <p role="status" className="text-small text-text-muted">در حال دریافت گفتگو…</p>}
          {error && <div role="alert" className="text-small text-error">
            {error}{" "}<button type="button" className="underline" onClick={retry}>تلاش مجدد</button>
          </div>}
          {!loading && !error && !conversation && <p className="text-small text-text-muted">گفتگویی با این خریدار یافت نشد.</p>}
          {conversation && !messages.length && <p className="text-small text-text-muted">پیامی ثبت نشده است.</p>}
          {messages.map((message) => (
            <p key={message.id} className={`max-w-[85%] rounded-xl px-3 py-2 text-small ${message.is_mine ? "self-start bg-primary-50 text-primary" : "self-end bg-surface-muted"}`}>
              {message.body || "پیوست"}
              {message.attachments?.map((attachment) => <a key={attachment.url} href={attachment.url}
                target="_blank" rel="noreferrer" className="block underline">{attachment.name || "پیوست"}</a>)}
            </p>
          ))}
        </div>
        {conversation?.status === "open" && (
          <form onSubmit={submit} className="mt-4 flex gap-2">
            <Input aria-label="متن پیام" value={draft} onChange={(event) => setDraft(event.target.value)}
              placeholder="متن پیام" maxLength={5000} disabled={sending} containerClassName="min-w-0 flex-1"
              variant="sellerProfileStrong" className="bg-surface!" />
            <button type="submit" disabled={sending || !draft.trim()}
              className="rounded-lg bg-primary px-4 text-small text-white disabled:opacity-50">ارسال</button>
          </form>
        )}
        {conversation && conversation.status !== "open" && (
          <p className="mt-4 text-small text-text-muted">این گفتگو بسته شده است.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
