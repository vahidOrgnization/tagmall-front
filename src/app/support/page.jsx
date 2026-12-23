import { SupportContent } from "@/components/modules/support";
import { getConversations } from "@/lib/server/actions/support";
import { getUserOrders } from "@/lib/server/actions/cart";

async function SupportPage() {
  const { conversationsRes } = await getConversations();
  const { ordersRes } = await getUserOrders(1);
  return (
    <SupportContent
      conversations={conversationsRes}
      initialOrders={ordersRes}
    />
  );
}

export default SupportPage;
