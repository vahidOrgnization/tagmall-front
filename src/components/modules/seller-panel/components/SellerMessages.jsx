"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SupportChatContent } from "@/components/modules/support";
import { Input } from "@/components/ui/input";
import ClippedText from "@/components/ui/ClippedText";
import { FigmaDropdown } from "@/components/ui/figma-inputs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreSquareIcon, MessageTextIcon, SearchIcon, SellerUserIcon } from "@/icons";
import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import { MESSAGE_SECTIONS } from "@/lib/client/sellerMessageSections";

const CITY_OPTIONS = ["تهران", "اصفهان", "مشهد", "شیراز"].map((city) => ({
  label: city,
  value: city,
}));

// These preview conversations mirror the selected Figma screens.
function getConversations(category) {
  if (category === "products") {
    return Array.from({ length: 12 }, (_, index) => ({
      id: `product-${index + 1}`,
      name: "گوشی شیائومی پوکو X6 ...",
      summary: "DKP-۴۲۱",
      image: `/assets/images/seller/messages/product-${[1, 3, 6, 9, 11].includes(index) ? "watch" : "phone"}.png`,
      date: "۲۸ اسفند",
      city: "تهران",
      isProduct: true,
    }));
  }

  return Array.from({ length: category === "reviews" ? 5 : 11 }, (_, index) => {
    const isSupport = category !== "reviews" && [2, 5].includes(index);
    return {
      id: `${category}-${index + 1}`,
      name: isSupport ? "واحد پشتیبانی" : "فروشنده ابزار صنعتی",
      summary: isSupport ? "سلام، ممنون. وقت شما به خیر..." : "بسته به واحد ارسال تحویل داده شد",
      date: isSupport ? "۱۰:۴۲" : "۲۸ اسفند",
      city: "تهران",
      isSupport,
      unread: isSupport,
    };
  });
}

export default function SellerMessages({ category = "experts" }) {
  const session = useSellerSession();
  const section = MESSAGE_SECTIONS.find((item) => item.id === category) || MESSAGE_SECTIONS[0];
  const conversations = useMemo(() => getConversations(category), [category]);
  const customerUnread = useMemo(() => getConversations("customers").filter((item) => item.unread).length, []);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("تهران");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(
    ["experts", "customers"].includes(category) ? `${category}-3` : null,
  );
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [drafts, setDrafts] = useState({});
  const selected = conversations.find((item) => item.id === selectedId);

  const visibleConversations = useMemo(() => {
    const search = query.trim();
    return conversations.filter(
      (item) =>
        (!search || `${item.name} ${item.summary}`.includes(search)) &&
        (!unreadOnly || item.unread) &&
        (category !== "experts" || item.city === city),
    );
  }, [conversations, query, unreadOnly, category, city]);

  const chooseConversation = (conversation) => {
    setSelectedId(conversation.id);
    setMobileChatOpen(true);
  };

  const mobilePageSize = category === "products" ? 8 : 7;
  const pageCount = Math.max(1, Math.ceil(visibleConversations.length / mobilePageSize));
  const currentPage = Math.min(page, pageCount);

  return (
    <div
      dir="rtl"
      className={`flex min-h-0 shrink-0 bg-surface-muted bg-pattern-diagonal font-normal lg:h-dvh lg:bg-surface lg:bg-none ${mobileChatOpen ? "h-[calc(100dvh-136px)]" : ""}`}
    >
      {/* The list stays to the right of the conversation on desktop. */}
      <aside
        aria-label={section.label}
        className={`${mobileChatOpen ? "hidden lg:flex" : "flex"} min-h-0 w-full shrink-0 flex-col gap-4 px-4 pb-20 pt-4 md:max-lg:mx-auto md:max-lg:max-w-2xl lg:w-[345px] lg:border-l lg:border-border-default lg:bg-surface lg:pb-2 lg:pt-8`}
      >
        <header className="flex flex-col gap-1 lg:hidden">
          <div className="flex items-center justify-between">
            <h1 className="text-[22px] leading-[30px] [font-weight:450] text-text-primary">پیام‌ها</h1>
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger aria-label="گزینه‌های پیام‌ها" className="flex size-11 items-center justify-center text-text-secondary">
                <MoreSquareIcon size={28} />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="theme-new yekan-bakh-ui bg-surface text-text-primary">
                <DropdownMenuItem onSelect={() => { setUnreadOnly(false); setPage(1); }}>همهٔ گفتگوها</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => { setUnreadOnly(true); setPage(1); }}>فقط خوانده‌نشده‌ها</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <p className="text-mobile-caption text-text-muted">{session?.summary?.server_time?.jalali_formatted}</p>
        </header>
        <header className="hidden h-[26px] shrink-0 items-center justify-between text-body [font-weight:325] text-text-primary lg:flex">
          <h2>پیام‌ها</h2>
          <DropdownMenu dir="rtl">
            <DropdownMenuTrigger
              id={`seller-messages-options-${category}`}
              className="flex h-6 w-6 items-center justify-center rounded-sm text-text-secondary focus-visible:outline-2 focus-visible:outline-primary"
              aria-label="گزینه‌های پیام‌ها"
            >
              <MoreSquareIcon
                size={48}
                className="shrink-0 rotate-90 [&>path:first-child]:hidden"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="theme-new yekan-bakh-ui w-52 border border-border-default bg-surface text-text-primary"
            >
              <DropdownMenuItem
                onSelect={() => {
                  setQuery("");
                  setUnreadOnly(false);
                }}
              >
                همهٔ گفتگوها
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setUnreadOnly(true)}>
                فقط خوانده‌نشده‌ها
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <div className="flex flex-col gap-3 rounded-xl bg-surface p-4 lg:contents">
          <nav aria-label="دسته‌های پیام‌ها" className="grid shrink-0 grid-cols-2 gap-2 lg:hidden">
            {MESSAGE_SECTIONS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={item.id === category ? "page" : undefined}
                className={`flex min-h-12 items-center gap-1 rounded-lg border border-border-default px-2 text-[13px] leading-[20px] [font-weight:325] ${item.id === category ? "bg-primary-50 text-primary" : "bg-surface text-text-secondary"}`}
              >
                {item.label}
                {item.id === "customers" && customerUnread > 0 && (
                  <span className="rounded-full bg-error px-1 text-white">{customerUnread.toLocaleString("fa-IR")}</span>
                )}
              </Link>
            ))}
          </nav>
          <div className="relative shrink-0">
            <SearchIcon
              size={20}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
            />
            <Input
              variant="seller"
              aria-label="جستجو در پیام‌ها"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={
                ["products", "reviews"].includes(category)
                  ? "جستجو در تگ مال..."
                  : "جستجو در پیام ها"
              }
              className="w-full pr-11 text-small text-text-primary placeholder:text-text-muted"
            />
          </div>

          {category === "experts" && (
            <FigmaDropdown
              aria-label="شهر گفتگوها"
              size="small"
              className="w-full shrink-0"
              value={city}
              onChange={(value) => { setCity(value); setPage(1); }}
              options={CITY_OPTIONS}
            />
          )}

          <p role="status" className="text-caption text-text-secondary">
            گفتگوها نمونه‌اند. سرویس پیام فروشنده در دسترس نیست.
          </p>

          <div
            className={`relative min-h-0 flex-1 ${category === "reviews" ? "" : "lg:max-h-[820px]"}`}
          >
            <div
              className={`seller-panel-scroll h-full overflow-y-auto ${category === "reviews" ? "" : "pl-4"}`}
              aria-label="فهرست گفتگوها"
            >
              <div
                className={`mb-2 hidden items-center text-small [font-weight:325] text-text-disabled lg:flex ${category === "products" ? "h-10" : category === "reviews" ? "h-4" : "h-6"}`}
              >
                {section.label}
              </div>
              <div className="flex flex-col gap-2 max-lg:gap-4">
                {visibleConversations.map((item, index) => {
                  const emphasized =
                    !item.isProduct &&
                    (selectedId === item.id || (category === "customers" && item.isSupport));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selectedId === item.id}
                      onClick={() => chooseConversation(item)}
                      className={`relative w-full shrink-0 flex-col gap-1 rounded-lg py-2 text-right transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${Math.floor(index / mobilePageSize) === currentPage - 1 ? "flex" : "hidden lg:flex"} ${item.isProduct ? "h-20 px-0 lg:h-[60px]" : "h-24 px-3 lg:h-[62px]"} ${emphasized ? "bg-primary-50" : "bg-surface max-lg:rounded-none max-lg:border-b max-lg:border-border-subtle"}`}
                    >
                      {item.isProduct ? (
                        <div className="flex h-full items-center gap-2">
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={44}
                            height={44}
                            className="h-11 w-11 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1 self-start">
                            <ClippedText focusable={false} className="block truncate text-caption [font-weight:450] leading-4 text-text-primary">
                              {item.name}
                            </ClippedText>
                            <p className="mt-1 text-[11px] leading-[17px] text-text-muted">
                              {item.summary}
                            </p>
                          </div>
                          <time className="shrink-0 self-start text-caption leading-4 [font-weight:450] text-text-secondary">
                            {item.date}
                          </time>
                        </div>
                      ) : (
                        <>
                          <div className="flex h-6 items-center justify-between gap-2">
                            <span
                              className={`flex min-w-0 items-center gap-2 text-caption [font-weight:450] leading-4 max-lg:text-body max-lg:leading-6 max-lg:[font-weight:450] ${item.isSupport ? "text-primary" : "text-text-primary"}`}
                            >
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md max-lg:size-8 ${item.isSupport ? "bg-primary text-white" : "bg-surface-subtle text-text-primary"}`}
                              >
                                {item.isSupport ? (
                                  <MessageTextIcon size={14} />
                                ) : (
                                  <SellerUserIcon size={14} />
                                )}
                              </span>
                              <ClippedText focusable={false} className="min-w-0 truncate">{item.name}</ClippedText>
                            </span>
                            <time
                              className={`shrink-0 leading-4 ${item.isSupport ? "text-caption [font-weight:450] text-primary max-lg:text-[11px] max-lg:[font-weight:325]" : "text-caption [font-weight:450] text-text-secondary max-lg:text-[11px] max-lg:[font-weight:325]"}`}
                            >
                              {item.date}
                            </time>
                          </div>
                          <div className="flex h-[18px] items-center justify-between gap-2">
                            <ClippedText focusable={false} className="min-w-0 truncate text-caption [font-weight:325] leading-[18px] text-text-secondary max-lg:text-mobile-body max-lg:[font-weight:325]">
                              {item.summary}
                            </ClippedText>
                            {item.unread && (
                              <span
                                aria-label="پیام خوانده‌نشده"
                                className="h-[7px] w-[7px] shrink-0 rounded-circle bg-error"
                              />
                            )}
                          </div>
                        </>
                      )}
                    </button>
                  );
                })}
                {visibleConversations.length === 0 && (
                  <p role="status" className="py-8 text-center text-small text-text-muted">
                    گفتگویی پیدا نشد.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        {pageCount > 1 && (
          <nav aria-label="صفحه‌های گفتگوها" className="flex justify-center gap-2 lg:hidden">
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <button
                key={number}
                type="button"
                aria-current={currentPage === number ? "page" : undefined}
                onClick={() => setPage(number)}
                className={`h-12 w-12 rounded-lg text-mobile-body [font-weight:325] ${currentPage === number ? "bg-primary text-white" : "bg-surface text-text-primary"}`}
              >
                {number.toLocaleString("fa-IR")}
              </button>
            ))}
          </nav>
        )}
      </aside>

      <div className={`${mobileChatOpen ? "flex" : "hidden lg:flex"} min-h-0 min-w-0 flex-1`}>
        <SupportChatContent
          key={`${category}-${selectedId || "support"}`}
          variant="seller"
          contact={selected}
          draft={drafts[selectedId || "support"] || ""}
          onDraftChange={(value) => setDrafts((previous) => ({ ...previous, [selectedId || "support"]: value }))}
          onBack={() => setMobileChatOpen(false)}
        />
      </div>
    </div>
  );
}
