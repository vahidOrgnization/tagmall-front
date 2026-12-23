"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useSellerSession } from "@/components/modules/seller-auth/SellerSessionGate";
import SellerDashboardHeader from "./SellerDashboardHeader";
import SellerSalesChart from "./SellerSalesChart";
import SellerTopProducts from "./SellerTopProducts";
import SellerRecentOrders from "./SellerRecentOrders";
import SellerStats from "./SellerStats";

function SellerDashboard() {
  const session = useSellerSession();
  const router = useRouter();
  const sections = session?.seller?.sections;
  useEffect(() => {
    if (Array.isArray(sections) && !sections.includes("dashboard")) {
      const routes = { users: "users", products: "products", orders: "orders", messages: "messages", campaigns: "discounts", finance: "finance" };
      const destination = sections.find((section) => routes[section]);
      if (destination) router.replace(`/seller/${routes[destination]}`);
    }
  }, [sections, router]);
  const summary = session?.summary;
  if (Array.isArray(sections) && !sections.includes("dashboard")) {
    return <p role="status" className="p-6">برای مشاهده بخش‌های مجاز از منو استفاده کنید.</p>;
  }
  return (
    <div className="flex-1 w-full max-w-[1140px] mx-auto px-4 max-[380px]:px-2 pt-5 pb-6 sm:p-6 lg:p-10 flex flex-col gap-5 lg:gap-6">
      {/* 1. Dashboard heading and summary cards */}
      <section className="flex flex-col gap-4 lg:gap-6">
        <SellerDashboardHeader serverTime={summary?.server_time} />
        {session?.localOnboardingPreview && (
          <p role="status" className="rounded-lg bg-surface p-4 text-small text-text-secondary">
            حالت پیش‌نمایش لوکال فعال است.
          </p>
        )}
        <SellerStats stats={summary?.stats} />
      </section>

      {/* 3. Middle Visual Section (Sales Chart & Top Products) */}
      <section className="flex flex-col xl:flex-row items-stretch gap-5">
        {/* Sales Chart (Takes right side in RTL) */}
        <div className="flex-1 min-w-0">
          <SellerSalesChart chart={summary?.monthly_sales_chart} />
        </div>

        {/* Top Selling Products (Takes left side in RTL) */}
        <div className="w-full xl:w-[450px] shrink-0">
          <SellerTopProducts products={summary?.top_products} />
        </div>
      </section>

      {/* 4. Bottom Section (Recent Orders Table) */}
      <section>
        <SellerRecentOrders orders={summary?.recent_orders} />
      </section>
    </div>
  );
}

export default SellerDashboard;
