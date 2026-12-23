import { CartPageContent } from "@/components/modules/cart";
import { getCart } from "@/lib/server/actions/cart";

async function CartPage() {
  const { cartRes, cartErr } = await getCart();

  return <CartPageContent initialCartData={cartRes} />;
}

export default CartPage;
