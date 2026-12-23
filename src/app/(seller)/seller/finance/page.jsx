import { SellerFinance } from "@/components/modules/seller-panel";
import { getSellerSettlements } from "@/lib/server/actions/seller-panel";

export const metadata = { title: "امور مالی | پنل فروشندگان" };

export default async function SellerFinancePage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params?.page, 10) || 1);
  const result = await getSellerSettlements({ page });
  return <SellerFinance page={page} result={result} />;
}
