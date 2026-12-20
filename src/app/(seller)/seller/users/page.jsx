import { SellerUsers } from "@/components/modules/seller-panel";

export const metadata = {
  title: "مدیریت کاربران | تگ مال",
  description: "مدیریت کاربران و دسترسی‌های فروشگاه",
};

export default function SellerUsersPage() {
  const date = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  return <SellerUsers date={date} />;
}
