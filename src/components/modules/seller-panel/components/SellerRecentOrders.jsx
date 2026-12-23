"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, toPersianNumber } from "@/lib/client/utils";

const STATUS_STYLES = {
  pending: {
    mobileWidth: "w-[87px]",
    desktopWidth: "lg:w-[95px]",
    bg: "bg-secondary-50",
    color: "text-secondary",
  },
  confirmed: {
    mobileWidth: "w-[67px]",
    bg: "bg-figma-success-surface",
    color: "text-success-strong",
  },
  paid: { mobileWidth: "w-[67px]", bg: "bg-figma-success-surface", color: "text-success-strong" },
  reserved: { mobileWidth: "w-auto", bg: "bg-secondary-50", color: "text-secondary-800" },
  awaiting_payment: { mobileWidth: "w-auto", bg: "bg-secondary-50", color: "text-secondary-800" },
  processing: { mobileWidth: "w-auto", bg: "bg-primary-50", color: "text-primary" },
  canceled: { mobileWidth: "w-[60px]", bg: "bg-figma-error-surface", color: "text-figma-error" },
  cancelled: { mobileWidth: "w-[60px]", bg: "bg-figma-error-surface", color: "text-figma-error" },
  shipped: { mobileWidth: "w-[72px]", bg: "bg-primary-50", color: "text-primary" },
  delivered: { mobileWidth: "w-[102px]", bg: "bg-figma-info-surface", color: "text-info" },
  completed: { mobileWidth: "w-auto", bg: "bg-figma-success-surface", color: "text-success-strong" },
  returned: { mobileWidth: "w-[75px]", bg: "bg-figma-warning-surface", color: "text-figma-warning" },
  refunded: { mobileWidth: "w-auto", bg: "bg-warning-light", color: "text-warning" },
  suspended: { mobileWidth: "w-auto", bg: "bg-error-light", color: "text-figma-error" },
};

function SellerRecentOrders({ orders }) {
  const recentOrders = (Array.isArray(orders) ? orders : []).map((order) => ({
    id: toPersianNumber(order.order_number ?? "—"),
    detailHref: order.id == null ? null : `/seller/orders/${encodeURIComponent(String(order.id))}`,
    key: order.id ?? order.order_number,
    deliveryMethod: order.delivery_method_label || "—",
    productsCount: order.items_count == null ? "—" : `${formatPrice(order.items_count)} محصول`,
    totalAmount:
      order.currency === "IRR" && order.total_amount != null
        ? `${formatPrice(Number(order.total_amount) / 10)} تومان`
        : "—",
    date: toPersianNumber(order.created_at_human || order.created_at_jalali || "—"),
    status: {
      ...(STATUS_STYLES[order.status] || {
        mobileWidth: "w-auto",
        bg: "bg-surface-muted",
        color: "text-text-secondary",
      }),
      label: order.status_label || "—",
    },
  }));
  const ordersScrollRef = useRef(null);
  const ordersContentRef = useRef(null);
  const dragStartRef = useRef(null);
  const [scrollMetrics, setScrollMetrics] = useState({ progress: 0, thumbSize: 1, overflow: false });

  const syncScroll = useCallback(() => {
    const element = ordersScrollRef.current;
    if (!element) return;
    const available = Math.max(0, element.scrollHeight - element.clientHeight);
    const overflow = element.clientHeight > 0 && available > 1;
    setScrollMetrics({
      progress: overflow ? Math.min(1, Math.max(0, element.scrollTop / available)) : 0,
      thumbSize: overflow ? element.clientHeight / element.scrollHeight : 1,
      overflow,
    });
  }, []);

  useEffect(() => {
    const viewport = ordersScrollRef.current;
    const content = ordersContentRef.current;
    if (!viewport || !content) return;
    const observer = new ResizeObserver(syncScroll);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [recentOrders.length, syncScroll]);

  const startRailDrag = (event) => {
    const element = ordersScrollRef.current;
    if (!element || !scrollMetrics.overflow || event.button !== 0) return;
    const rail = event.currentTarget.getBoundingClientRect();
    const thumbHeight = rail.height * scrollMetrics.thumbSize;
    const travel = rail.height - thumbHeight;
    if (travel <= 0) return;
    const pointer = event.clientY - rail.top;
    const thumbTop = travel * scrollMetrics.progress;
    const scrollRange = element.scrollHeight - element.clientHeight;
    if (pointer < thumbTop || pointer > thumbTop + thumbHeight) {
      element.scrollTop = ((pointer - thumbHeight / 2) / travel) * scrollRange;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = { y: event.clientY, scrollTop: element.scrollTop, travel };
  };

  const moveRailDrag = (event) => {
    const element = ordersScrollRef.current;
    if (!element || !dragStartRef.current) return;
    const scrollRange = element.scrollHeight - element.clientHeight;
    element.scrollTop =
      dragStartRef.current.scrollTop +
      ((event.clientY - dragStartRef.current.y) / dragStartRef.current.travel) * scrollRange;
  };

  return (
    <section className="@container flex flex-col gap-3 lg:gap-0 lg:bg-surface lg:rounded-xl lg:p-6">
      {/* Header: Matches both Figma mobile (44:39482) and desktop */}
      <div className="flex h-11 items-center justify-between lg:h-[25px]">
        <h2 className="text-[18px] leading-[26px] [font-weight:450] text-text-primary lg:text-[16px] lg:leading-[25px] lg:[font-weight:600]">
          سفارشات اخیر
        </h2>
        <Link
          href="/seller/orders"
          className="flex h-11 items-center gap-1 text-[12px] leading-[18px] [font-weight:325] text-primary lg:text-text-muted transition-colors hover:text-text-secondary"
        >
          <span className="translate-y-0.5">مشاهده همه سفارشات</span>
          <Image
            src="/assets/images/seller/dashboard-orders-chevron-desktop.svg"
            alt=""
            width={14}
            height={14}
            unoptimized
            className="hidden shrink-0 lg:block"
          />
          <Image
            src="/assets/images/seller/dashboard-orders-chevron-mobile.svg"
            alt=""
            width={14}
            height={14}
            unoptimized
            className="shrink-0 lg:hidden"
          />
        </Link>
      </div>

      {recentOrders.length ? (
        <>
          {/* Mobile Card List */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 @min-[1012px]:hidden">
            {recentOrders.slice(0, 6).map((order, idx) => {
              const Row = order.detailHref ? Link : "div";
              return (
              <Row
                key={`mobile-${order.key ?? idx}`}
                href={order.detailHref ?? undefined}
                className="bg-surface h-[157px] rounded-lg border border-[#eeeff6] p-[13px] flex flex-col gap-2.5 focus-visible:outline-2 focus-visible:outline-primary"
              >
                {/* Row 1: Order ID & Status Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-[14px] leading-[22px] [font-weight:325] text-text-primary">
                    {order.id}
                  </span>
                  <span
                    className={`h-[26px] ${order.status.mobileWidth} shrink-0 whitespace-nowrap rounded-md px-2 py-1 flex items-center justify-center text-[12px] leading-[18px] [font-weight:325] ${order.status.bg} ${order.status.color}`}
                  >
                    {order.status.label}
                  </span>
                </div>

                {/* Row 2: Date & Product Count */}
                <div className="flex h-[18px] items-center justify-between text-[12px] leading-[18px] [font-weight:325]">
                  <span className="text-text-muted">{order.date}</span>
                  <span className="text-text-secondary">{order.productsCount}</span>
                </div>

                {/* Row 3: Delivery Method */}
                <div className="text-[14px] leading-[22px] [font-weight:325] text-text-secondary text-right">
                  <span>{order.deliveryMethod}</span>
                </div>

                {/* Row 4: Divider */}
                <div className="border-t border-border-subtle" />

                {/* Row 5: Total Amount */}
                <div className="flex items-center justify-between">
                  <span className="text-[12px] leading-[18px] [font-weight:325] text-text-muted">
                    مبلغ کل
                  </span>
                  <span className="text-[14px] leading-[22px] [font-weight:325] text-text-primary">
                    {order.totalAmount}
                  </span>
                </div>
              </Row>
              );
            })}
          </div>

          {/* Desktop Responsive Table (Figma Node: 44:39024) */}
          <div className="mt-6 hidden @min-[1012px]:block">
            <div className="overflow-x-auto">
              <div className="min-w-[1012px]">
                {/* Table Header */}
                <div className="relative h-[42px] min-w-[1012px] rounded-lg bg-surface-subtle text-caption leading-[18px] [font-weight:325] text-text-secondary">
                  <span className="absolute left-[821.333px] top-3 h-[18px] w-[166.667px] text-right">
                    شماره سفارش
                  </span>
                  <span className="absolute left-[677px] top-3 h-[18px] w-[166.667px] text-center">
                    روش تحویل
                  </span>
                  <span className="absolute left-[553px] top-3 h-[18px] w-[49px] text-center">
                    محصولات
                  </span>
                  <span className="absolute left-[390px] top-3 h-[18px] w-[41px] text-center">
                    مبلغ کل
                  </span>
                  <span className="absolute left-[183px] top-3 h-[18px] w-[149px] text-center">
                    تاریخ ثبت
                  </span>
                  <span className="absolute left-6 top-3 h-[18px] w-[100px] text-center">
                    وضعیت سفارش
                  </span>
                </div>

                <div className="relative mt-6 pl-4">
                  {scrollMetrics.overflow && <div
                    role="scrollbar"
                    aria-controls="seller-recent-orders-list"
                    aria-label="پیمایش سفارش‌های اخیر"
                    aria-orientation="vertical"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(scrollMetrics.progress * 100)}
                    tabIndex={0}
                    onPointerDown={startRailDrag}
                    onPointerMove={moveRailDrag}
                    onPointerUp={() => {
                      dragStartRef.current = null;
                    }}
                    onPointerCancel={() => {
                      dragStartRef.current = null;
                    }}
                    onLostPointerCapture={() => {
                      dragStartRef.current = null;
                    }}
                    onKeyDown={(event) => {
                      const element = ordersScrollRef.current;
                      if (!element) return;
                      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(event.key)) {
                        event.preventDefault();
                        if (event.key === "Home") element.scrollTop = 0;
                        else if (event.key === "End") element.scrollTop = element.scrollHeight;
                        else if (event.key === "PageDown") element.scrollTop += element.clientHeight;
                        else if (event.key === "PageUp") element.scrollTop -= element.clientHeight;
                        else element.scrollTop += event.key === "ArrowDown" ? 58 : -58;
                      }
                    }}
                    className="group absolute left-0 top-0 bottom-0 w-3 cursor-grab touch-none outline-none focus:outline-none focus-visible:outline-none"
                  >
                    <span className="absolute left-0 top-0 h-full w-[2px] bg-primary-50" />
                    <span
                      className="absolute left-0 w-[2px] bg-primary-400 group-focus-visible:w-1 group-focus-visible:bg-primary"
                      style={{ height: `${scrollMetrics.thumbSize * 100}%`, top: `${scrollMetrics.progress * (1 - scrollMetrics.thumbSize) * 100}%` }}
                    />
                  </div>}
                  <div
                    id="seller-recent-orders-list"
                    ref={ordersScrollRef}
                    onScroll={syncScroll}
                    className="seller-recent-orders-scroll max-h-[428px] overflow-y-auto"
                    tabIndex={0}
                    aria-label="سفارش‌های اخیر، قابل پیمایش"
                  >
                    <div ref={ordersContentRef} className="flex flex-col gap-4">
                      {recentOrders.map((order, idx) => {
                        const Row = order.detailHref ? Link : "div";
                        return (
                        <Row
                          key={`desktop-${order.key ?? idx}`}
                          href={order.detailHref ?? undefined}
                          className="relative flex h-[58px] w-full items-center justify-between px-6 text-[14px] leading-[22px] [font-weight:325] hover:bg-surface-subtle/50 focus-visible:outline-2 focus-visible:outline-primary"
                          dir="rtl"
                        >
                          {/* Order Number */}
                          <span className="w-[89px] shrink-0 whitespace-nowrap text-right text-text-primary">
                            {order.id}
                          </span>

                          {/* Delivery Method */}
                          <span className="w-[130px] shrink-0 whitespace-nowrap text-center text-text-secondary">
                            {order.deliveryMethod}
                          </span>

                          {/* Products Count */}
                          <span className="w-[80px] shrink-0 whitespace-nowrap text-center text-text-secondary">
                            {order.productsCount}
                          </span>

                          {/* Total Amount */}
                          <span className="w-[95px] shrink-0 whitespace-nowrap text-center text-text-primary">
                            {order.totalAmount}
                          </span>

                          {/* Registration Date */}
                          <span className="w-[90px] shrink-0 whitespace-nowrap text-center text-text-secondary">
                            {order.date}
                          </span>

                          {/* Order Status Badge */}
                          <div className="flex w-[100px] shrink-0 justify-start" dir="ltr">
                            <span
                              dir="rtl"
                              className={`
                          h-[26px] ${order.status.desktopWidth || (order.status.mobileWidth === "w-auto" ? "w-max min-w-[100px]" : "lg:w-[100px]")} shrink-0 whitespace-nowrap rounded-md px-3 py-1 flex items-center justify-center text-center text-caption leading-[18px] [font-weight:325]
                          ${order.status.bg} ${order.status.color}
                        `}
                            >
                              {order.status.label}
                            </span>
                          </div>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#f3f4f6]"
                          />
                        </Row>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
          <p className="py-8 text-center text-small text-text-secondary">سفارشی برای نمایش وجود ندارد.</p>
      )}
    </section>
  );
}

export default SellerRecentOrders;
