"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BarcodeReadIcon } from "@/icons";
import ClippedText from "@/components/ui/ClippedText";
import { formatPrice } from "@/lib/client/utils";
import { getSellerProductImage } from "@/lib/client/sellerSummaryProducts";

function SellerTopProducts({ products }) {
  const items = Array.isArray(products) ? products : [];
  const [failedImages, setFailedImages] = useState({});
  return (
    <div className={`bg-surface rounded-xl lg:rounded-[20px] p-4 sm:p-6 flex flex-col gap-3 sm:gap-4 h-auto ${items.length ? "min-h-[434px] sm:min-h-[374px] lg:h-[397px]" : "min-h-40 xl:h-[397px]"}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-1">
        <h2 className="text-[18px] leading-[26px] sm:text-body sm:leading-[25px] [font-weight:450] sm:[font-weight:600] text-text-primary">
          پرفروش‌ترین محصولات
        </h2>
        <span className="text-[12px] leading-[18px] sm:text-caption text-text-muted [font-weight:325] sm:[font-weight:325]">
          پرفروش‌ترین کالاها
        </span>
      </div>
      <hr className="hidden sm:block border-t border-border-subtle" />
      {items.length ? (
        <div className="flex flex-col gap-[10px] sm:gap-3 flex-1">
          {items.map((product) => {
            const image = getSellerProductImage(product.image_url, { allowLocal: true });
            return (
              <Link
                key={product.product_id}
                href={`/seller/products/${encodeURIComponent(String(product.product_id))}`}
                className="bg-surface-subtle rounded-[12px] p-2.5 sm:p-2 flex items-center gap-3 h-[76px] sm:h-16 shrink-0 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <div className="relative h-[56px] w-12 rounded-[8px] sm:h-12 sm:rounded-[7.2px] overflow-hidden shrink-0 bg-surface flex items-center justify-center">
                  {image && !failedImages[image] ? (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="48px"
                      unoptimized={process.env.NODE_ENV === "development" && /^http:\/\/(127\.0\.0\.1|localhost):/.test(image)}
                      onError={() => setFailedImages((current) => ({ ...current, [image]: true }))}
                      className="object-cover"
                    />
                  ) : (
                    <BarcodeReadIcon size={24} className="text-text-muted" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                  <ClippedText focusable={false} className="w-full min-w-0 truncate text-right text-[14px] leading-[22px] text-text-primary [font-weight:325] sm:text-caption sm:leading-[18px] sm:[font-weight:325]">
                    {product.name}
                  </ClippedText>
                  <div className="flex w-full min-w-0 flex-row-reverse items-center justify-between gap-0 sm:w-auto sm:shrink-0 sm:flex-col sm:items-start sm:gap-[2px]">
                    <span className="shrink-0 whitespace-nowrap text-left text-caption leading-[18px] [font-weight:325] sm:[font-weight:600] text-success-strong">
                      {product.sales_count == null ? "—" : formatPrice(product.sales_count)} فروش
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-left text-[12px] leading-[18px] text-text-muted [font-weight:325] sm:text-[11px] sm:leading-[17px]">
                      {product.currency === "IRR" && product.unit_price != null
                        ? formatPrice(Number(product.unit_price) / 10) + " تومان"
                        : "—"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="flex flex-1 items-center justify-center text-small text-text-secondary">
          محصول پرفروشی برای نمایش وجود ندارد.
        </p>
      )}
    </div>
  );
}

export default SellerTopProducts;
