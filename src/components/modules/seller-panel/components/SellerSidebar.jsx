"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { SellerLogoutButton, useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GridSquareCircleIcon,
  MessageTextIcon,
  ToteBagIcon,
  SellerUserIcon,
  LocationPinLineIcon,
  BarcodeReadIcon,
  PlusSimpleIcon,
  TicketSimplePercentIcon,
  SellerLogoutIcon,
  CloseIcon,
  MenuBarsIcon,
  EditIcon,
  CoinFrontSwapIcon,
} from "@/icons";
import { useSellerNavigation, usesSellerMenuHeader } from "@/context/SellerNavigationContext";
import { MESSAGE_SECTIONS } from "@/lib/client/sellerMessageSections";
import useSellerProfileSection from "@/hooks/useSellerProfileSection";
import { toPersianNumber } from "@/lib/client/utils";

const mobileQuery = "(max-width: 1023px)";
const subscribeMobile = (callback) => {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const getMobileSnapshot = () => window.matchMedia(mobileQuery).matches;
const getServerSnapshot = () => false;

/**
 * Sidebar navigation items configuration matching Figma design
 */
const MENU_ITEMS = [
  {
    id: "dashboard",
    label: "داشبورد",
    href: "/seller",
    icon: GridSquareCircleIcon,
    iconSize: 20,
  },
  {
    id: "messages",
    label: "پیام‌ها",
    href: "/seller/messages",
    icon: MessageTextIcon,
    iconSize: 24,
  },
  {
    id: "orders",
    label: "سفارشات",
    href: "/seller/orders",
    icon: ToteBagIcon,
    iconSize: 24,
  },
  {
    id: "profile",
    label: "پروفایل فروشنده",
    href: "/seller/profile",
    icon: SellerUserIcon,
    iconSize: 20,
  },
  {
    id: "branches",
    label: "شعبه ها",
    href: "/seller/branches",
    icon: LocationPinLineIcon,
    iconSize: 24,
  },
  {
    id: "products",
    label: "محصولات من",
    href: "/seller/products",
    icon: BarcodeReadIcon,
    iconSize: 24,
  },
  {
    id: "add-product",
    label: "ثبت کالا",
    href: "/seller/products/new",
    icon: PlusSimpleIcon,
    iconSize: 24,
  },
  {
    id: "discounts",
    label: "تخفیف‌های فعال",
    href: "/seller/discounts",
    icon: TicketSimplePercentIcon,
    iconSize: 24,
  },
  {
    id: "users",
    label: "مدیریت کاربران",
    href: "/seller/users",
    icon: SellerUserIcon,
    iconSize: 20,
  },
  {
    id: "finance",
    label: "امور مالی",
    href: "/seller/finance",
    icon: CoinFrontSwapIcon,
    iconSize: 24,
  },
  {
    id: "logout",
    label: "خروج",
    icon: SellerLogoutIcon,
    iconSize: 24,
  },
];

const PROFILE_SECTIONS = [
  { id: "details", label: "مشخصات", href: "/seller/profile" },
  { id: "financial", label: "گزارش مالی", href: "/seller/profile#financial" },
  { id: "wallet", label: "کیف پول اعتباری", href: "/seller/profile#wallet" },
  { id: "sessions", label: "نشست های فعال", href: "/seller/profile#sessions" },
  { id: "settings", label: "تنظیمات", href: "/seller/profile#settings" },
];

const ORDER_SIDEBAR_ICONS = {
  dashboard: "dashboard",
  messages: "message",
  orders: "active",
  profile: "profile",
  branches: "branches",
  products: "products",
  "add-product": "add",
  discounts: "campaign",
  users: "users",
  logout: "logout",
};

function SellerSidebarIcon({ item, orders, compact }) {
  const asset = orders && ORDER_SIDEBAR_ICONS[item.id];
  if (asset) {
    return <Image src={`/assets/icons/seller/order-sidebar-${asset}.svg`} alt="" width={20} height={20} />;
  }
  const Icon = item.icon;
  return <Icon size={compact ? 20 : item.iconSize} />;
}

function SellerSidebar() {
  const session = useSellerSession();
  const sellerName = session?.summary?.user?.full_name || session?.seller?.seller_name || "فروشنده";
  const avatar = session?.summary?.user?.avatar_url;
  const unreadCount = session?.summary?.sidebar?.unread_messages_count ?? 0;
  const profileSection = useSellerProfileSection();
  const pathname = usePathname();
  const isDashboard = pathname === "/seller";
  const isUsers = pathname?.startsWith("/seller/users");
  const isOrders = pathname?.startsWith("/seller/orders");
  const showMenuHeader = usesSellerMenuHeader(pathname);
  const hasDashboardNavigationStyle = isDashboard || isUsers || isOrders;
  const isMessageCenter = pathname?.startsWith("/seller/messages");
  const isSellerProfile = pathname?.startsWith("/seller/profile");
  const isCampaignCenter = pathname?.startsWith("/seller/discounts");
  const hasProfileNavigationStyle =
    isSellerProfile ||
    pathname?.startsWith("/seller/branches") ||
    isCampaignCenter;
  const messageCategory = pathname?.split("/")[3] || "experts";
  const { mobileSidebarOpen, closeMobileSidebar, toggleMobileSidebar } = useSellerNavigation();
  const isMobile = useSyncExternalStore(subscribeMobile, getMobileSnapshot, getServerSnapshot);
  const drawerRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!isMobile || !mobileSidebarOpen) return;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const handleKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileSidebar();
      }
      if (event.key !== "Tab") return;
      const controls = [...(drawerRef.current?.querySelectorAll("a[href], button:not([disabled]), [tabindex='0']") || [])]
        .filter((element) => element.getClientRects().length > 0);
      if (!controls.length) return;
      if (event.shiftKey && document.activeElement === controls[0]) {
        event.preventDefault();
        controls.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
        event.preventDefault();
        controls[0].focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      if (previous?.isConnected) previous.focus();
    };
  }, [isMobile, mobileSidebarOpen, closeMobileSidebar]);

  const navigateProfileSection = (event, section) => {
    event.preventDefault();
    // Native hash navigation notifies the profile store and preserves browser history.
    window.location.hash = section === "details" ? "" : section;
  };

  return (
    <>
      {/* Mobile app bar */}
      <div className="lg:hidden sticky top-0 z-30 bg-surface print:hidden">
          <header className={`flex items-center justify-between px-6 py-4 bg-surface ${showMenuHeader ? "h-[72.36px] border-b-0" : "h-[76px] border-b border-border-subtle"}`}>
          {/* Right side in RTL: Slogan Logo */}
          <Link href="/seller" className="inline-block shrink-0">
            <Image
              src="/assets/images/logo/slogan-logo.svg"
              alt="تگ مال؛ با هم، برای همه"
              width={133}
              height={40}
              priority
            />
          </Link>

          {/* Left side in RTL: Dashboard menu or seller shortcuts */}
          <div className="flex items-center gap-2">
            {showMenuHeader ? (
              <button
                type="button"
                onClick={toggleMobileSidebar}
                className="-m-2.5 flex size-11 items-center justify-center text-text-primary active:opacity-80 focus-visible:outline-2 focus-visible:outline-primary"
                aria-label="باز کردن منو"
                aria-expanded={mobileSidebarOpen}
                aria-controls="seller-mobile-navigation"
              >
                <MenuBarsIcon size={24} />
              </button>
            ) : (
              <>
            {/* Messages icon button with unread count */}
            <Link
              href="/seller/messages"
              className="relative w-11 h-11 rounded-xl flex items-center justify-center text-text-primary hover:bg-surface-subtle transition-colors"
              aria-label="پیام‌ها"
            >
              <MessageTextIcon size={24} className="text-text-secondary" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-[18px] h-[18px] rounded-full bg-error text-white text-[11px] font-medium flex items-center justify-center">
                  {toPersianNumber(unreadCount)}
                </span>
              )}
            </Link>

            {/* Seller Avatar */}
            <Link
              href="/seller/profile"
              className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-border-subtle inline-block"
              aria-label="پروفایل فروشنده"
            >
              {avatar ? (
                <Image src={avatar} alt="" fill sizes="44px" unoptimized className="object-cover" />
              ) : (
                <span className="flex size-full items-center justify-center bg-primary-50 text-primary">
                  <SellerUserIcon size={24} />
                </span>
              )}
            </Link>
              </>
            )}
          </div>
        </header>
      </div>

      {/* Backdrop for mobile drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs"
          onClick={closeMobileSidebar}
        />
      )}

      {/* Sidebar container */}
      <aside
        id="seller-mobile-navigation"
        ref={drawerRef}
        inert={isMobile && !mobileSidebarOpen ? true : undefined}
        role={isMobile && mobileSidebarOpen ? "dialog" : undefined}
        aria-modal={isMobile && mobileSidebarOpen ? true : undefined}
        aria-label={isMobile && mobileSidebarOpen ? "منوی فروشنده" : undefined}
        className={`
          fixed top-0 right-0 bottom-0 z-50 print:hidden ${showMenuHeader ? "w-full lg:w-[300px]" : "w-[300px]"} bg-surface ${hasDashboardNavigationStyle ? "" : "border-l border-border-subtle"}
          flex flex-col p-8 ${isDashboard ? "max-lg:p-0" : ""} transition-transform ${mobileSidebarOpen ? "duration-300" : "duration-150"} ease-in-out has-[:focus-visible]:transition-none motion-reduce:transition-none
          lg:static lg:translate-x-0 lg:z-10 lg:shrink-0 lg:min-h-screen lg:self-stretch
          ${isMessageCenter ? "font-extralight lg:h-dvh lg:min-h-0 lg:border-l-0 lg:ring-1 lg:ring-inset lg:ring-border-default" : ""}
          ${mobileSidebarOpen ? "translate-x-0 shadow-modal" : "translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Drawer header on mobile / Top Logo on desktop */}
        <div className={`h-10 flex items-center justify-between ${isDashboard ? "max-lg:h-[73px] max-lg:shrink-0 max-lg:border-b max-lg:border-border-subtle max-lg:px-6" : ""}`}>
          <Link
            href="/seller"
            className="inline-block"
            onClick={closeMobileSidebar}
          >
            <Image
              src="/assets/images/logo/slogan-logo.svg"
              alt="تگ مال؛ با هم، برای همه"
              width={133}
              height={40}
              priority
            />
          </Link>

          {/* Close button for mobile drawer */}
          <button
            ref={closeRef}
            type="button"
            onClick={closeMobileSidebar}
            className="-m-1.5 flex size-11 items-center justify-center rounded-lg text-text-secondary hover:bg-surface-subtle transition-colors active:opacity-80 focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
            aria-label="بستن منو"
          >
            <CloseIcon size={20} className="text-text-primary" />
          </button>
        </div>

        {/* User Profile Block */}
        <div
          className={`flex items-center ${hasDashboardNavigationStyle ? "gap-2" : "gap-3"} mt-10 ${isMessageCenter || hasProfileNavigationStyle || hasDashboardNavigationStyle ? "mb-10" : "mb-8"} ${isDashboard ? "max-lg:mx-4 max-lg:my-4 max-lg:gap-3 max-lg:px-2" : ""}`}
        >
          <div
          className={`relative w-12 h-12 overflow-hidden shrink-0 ${hasDashboardNavigationStyle ? "rounded-[8px]" : `border border-border-subtle ${isMessageCenter || hasProfileNavigationStyle ? "rounded-md" : "rounded-full"}`}`}
          >
            {avatar ? (
              <Image src={avatar} alt="" fill sizes="48px" unoptimized className="object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center bg-primary-50 text-primary">
                <SellerUserIcon size={24} />
              </span>
            )}
          </div>
          <div className="truncate">
            <p
              className={`text-body text-text-primary truncate ${isMessageCenter ? "font-extralight" : hasProfileNavigationStyle ? "font-normal" : hasDashboardNavigationStyle ? "[font-weight:325]" : "font-semibold"}`}
            >
              {sellerName}
            </p>
          </div>
          {isMessageCenter && messageCategory !== "experts" && (
            <Link
              href="/seller/profile"
              aria-label="ویرایش پروفایل فروشنده"
              className="mr-auto shrink-0 text-text-primary"
            >
              <EditIcon size={24} />
            </Link>
          )}
        </div>

        {/* Navigation Items */}
        <nav
          className={`flex flex-col gap-2 flex-1 overflow-y-auto ${isDashboard ? "max-lg:gap-1 max-lg:px-4 max-lg:pb-4" : ""} ${isMessageCenter ? "min-h-0" : "seller-panel-scroll"}`}
        >
          {MENU_ITEMS.map((item) => {
            const sections = session?.seller?.sections;
            if (item.id === "finance" && !Array.isArray(sections)) return null;
            const section = item.id === "add-product" ? "products" : item.id === "discounts" ? "campaigns" : item.id;
            if (Array.isArray(sections) && !sections.includes(section) && item.id !== "logout") return null;
            if (item.id === "logout") {
              const logout = (
                <SellerLogoutButton key={item.id} className={`flex h-[50px] w-full shrink-0 items-center gap-3.5 rounded-md px-4 text-body leading-[26px] [font-weight:325] text-text-primary hover:bg-surface-subtle active:opacity-80 ${showMenuHeader ? "mt-auto lg:mt-0" : ""}`}>
                  <SellerSidebarIcon item={item} orders={isOrders} compact={hasDashboardNavigationStyle} />
                  {item.label}
                </SellerLogoutButton>
              );
              return isDashboard ? (
                <div key={item.id} className="max-lg:mt-auto max-lg:border-t max-lg:border-border-subtle max-lg:pt-4">
                  {logout}
                </div>
              ) : logout;
            }
            const isActive =
              item.href === "/seller"
                ? pathname === "/seller"
                : item.id === "products"
                  ? pathname?.startsWith(item.href) && !pathname?.startsWith("/seller/products/new")
                : pathname?.startsWith(item.href);

            const navigationItem = (
              <Link
                key={item.id}
                href={item.href}
                onClick={closeMobileSidebar}
                aria-current={pathname === item.href ? "page" : undefined}
                onNavigate={
                  item.id === "profile" && isSellerProfile
                    ? (event) => navigateProfileSection(event, "details")
                    : undefined
                }
                className={`
                  relative h-[50px] px-4 rounded-md flex items-center justify-between transition-colors ${isDashboard ? "max-lg:h-[54px] max-lg:shrink-0" : ""} ${isMessageCenter ? "shrink-0" : ""}
                  ${
                    isActive
                    ? `bg-primary-50 text-primary ${isUsers ? "[font-weight:325]" : isMessageCenter ? "font-extralight" : hasProfileNavigationStyle || isDashboard ? "font-normal" : "font-medium"}`
                      : "text-text-primary hover:bg-surface-subtle"
                  }
                `}
              >
                <div className={`flex items-center ${isUsers || item.id === "users" || isDashboard ? "gap-3" : "gap-3.5"}`}>
                  <span
                    className={`
                      flex items-center justify-center
                      ${isActive ? "text-primary" : "text-text-secondary"}
                      ${isActive && item.id === "dashboard" ? "[&_g]:opacity-100" : ""}
                    `}
                  >
                    {isActive && item.id === "users" ? (
                      <Image src="/assets/figma-seller-users/user-plus.svg" alt="" width={20} height={20} />
                    ) : <SellerSidebarIcon item={item} orders={isOrders} compact={hasDashboardNavigationStyle} />}
                  </span>
                  <span
                    className="text-body leading-[26px] [font-weight:325]"
                  >
                    {item.id === "discounts" && isOrders
                      ? "کمپین های فروش"
                      : item.id === "discounts" &&
                    isCampaignCenter &&
                    pathname === "/seller/discounts"
                      ? "کمپین‌های فروش"
                      : item.label}
                  </span>
                </div>

                {item.id === "messages" && unreadCount > 0 && (
                  <span
                    className={`w-[18px] h-[18px] ${hasDashboardNavigationStyle ? "rounded-[8px] bg-[#ef4444] text-[12px] leading-[18px] [font-weight:325]" : "rounded-full bg-error text-[11px] font-medium"} text-white flex items-center justify-center ${hasDashboardNavigationStyle || isMessageCenter || hasProfileNavigationStyle ? "absolute right-2 top-1.5" : ""} ${isDashboard ? "max-lg:left-4 max-lg:right-auto max-lg:rounded-full max-lg:top-4" : ""}`}
                  >
                    {toPersianNumber(unreadCount)}
                  </span>
                )}
              </Link>
            );

            if (item.id === "profile" && isSellerProfile) {
              return (
                <div key={item.id} className="shrink-0">
                  {navigationItem}
                  <nav
                    aria-label="بخش‌های پروفایل فروشنده"
                    className="seller-submenu-tree relative mr-6 mt-2 flex flex-col pt-[3px]"
                  >
                    {PROFILE_SECTIONS.map((section) => (
                      <Link
                        key={section.id}
                        href={section.href}
                        onClick={closeMobileSidebar}
                        onNavigate={(event) =>
                          navigateProfileSection(event, section.id)
                        }
                        aria-current={
                          section.id === profileSection ? "page" : undefined
                        }
                        className={`relative flex h-[35px] shrink-0 items-center pr-[25px] text-small hover:text-primary focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-primary ${section.id === profileSection ? "text-primary/80" : "text-text-secondary"}`}
                      >
                        {section.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              );
            }

            if (item.id !== "messages" || !isMessageCenter)
              return navigationItem;

            return (
              <div key={item.id} className="shrink-0">
                {navigationItem}
                <nav
                  aria-label="بخش‌های مرکز پیام‌ها"
                  className="seller-submenu-tree relative mr-6 mt-2 flex flex-col pt-[6px]"
                >
                  {MESSAGE_SECTIONS.map((section) => (
                    <Link
                      key={section.id}
                      href={section.href}
                      onClick={closeMobileSidebar}
                      aria-current={
                        messageCategory === section.id ? "page" : undefined
                      }
                      className={`relative flex h-[34px] items-center pr-6 text-small ${messageCategory === section.id ? "text-primary" : "text-text-secondary hover:text-primary"}`}
                    >
                      {section.label}
                    </Link>
                  ))}
                </nav>
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default SellerSidebar;
