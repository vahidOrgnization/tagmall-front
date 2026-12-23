import SellerProductDetail from "@/components/modules/seller-panel/components/SellerProductDetail";
import { decodeRouteSegment } from "@/lib/client/utils";

export const metadata = {
  title: "شناسنامه کالا | پنل فروشندگان تگ مال",
  description: "جزئیات و شناسنامه کالا در پنل فروشگاه تگ مال",
};

export default async function SellerProductDetailPage({ params }) {
  const { id } = await params;
  return <SellerProductDetail id={decodeRouteSegment(id)} />;
}
