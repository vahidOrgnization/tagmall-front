"use client";

import { useState } from "react";
import Image from "next/image";
import { BarcodeReadIcon } from "@/icons";

export default function SellerProductThumbnail({ src, alt, className = "", sizes = "72px", cover = false }) {
  const [failedSource, setFailedSource] = useState(null);
  return (
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-subtle ${className}`}>
      {src && failedSource !== src ? (
        <Image src={src} alt={alt} fill sizes={sizes} unoptimized className={cover ? "object-cover" : "object-contain"}
          onError={() => setFailedSource(src)} />
      ) : (
        <span role="img" aria-label="تصویر محصول در دسترس نیست"><BarcodeReadIcon size={24} className="text-text-muted" /></span>
      )}
    </div>
  );
}
