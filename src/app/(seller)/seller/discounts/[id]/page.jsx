import { notFound } from "next/navigation";
import { SellerCampaignEditor } from "@/components/modules/seller-panel";
import { CAMPAIGN_PRODUCTS } from "@/lib/client/sellerCampaigns";

export const metadata = { title: "مشاهده و درخواست ویرایش کمپین | تگ مال" };

export default async function CampaignDetailPage({ params }) {
  const { id } = await params;
  const campaign = CAMPAIGN_PRODUCTS.find((product) => product.id === id);
  if (!campaign) notFound();
  return <SellerCampaignEditor initialMode="combined" readOnly campaign={campaign} />;
}
