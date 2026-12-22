import { ProductSingle } from "@/components/modules/product-single";
import {
  getProductById,
  getProductComments,
} from "@/lib/server/actions/product";
import { getFallbackProduct } from "@/lib/client/fallbackProduct";

export default async function ProductPage({ params }) {
  params = await params;
  const productId = params.slug;

  // Fetch product and comments in parallel
  const [{ productRes, productErr }, { commentsRes, commentsErr }] =
    await Promise.all([
      getProductById(productId),
      getProductComments(productId),
    ]);

  const product = productRes?.data || getFallbackProduct(productId);

  return (
    <ProductSingle
      product={product}
      productError={productErr || null}
      comments={commentsRes || null}
      commentsError={commentsErr || null}
    />
  );
}
