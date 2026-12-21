import { SellerUsers } from "@/components/modules/seller-panel";
import { getSellerUsers } from "@/lib/server/actions/seller-panel";

export const metadata = {
  title: "مدیریت کاربران | تگ مال",
  description: "مدیریت کاربران و دسترسی‌های فروشگاه",
};

export default async function SellerUsersPage() {
  const date = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  const initial = await getSellerUsers();
  return <SellerUsers date={date} initial={initial} />;
}
