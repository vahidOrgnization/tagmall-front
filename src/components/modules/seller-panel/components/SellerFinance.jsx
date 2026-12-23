import Link from "next/link";
import { formatPrice, toPersianNumber } from "@/lib/client/utils";

const statuses = {
  pending: "در انتظار", calculating: "در حال محاسبه", ready: "آماده تسویه",
  processing: "در حال پردازش", paid: "پرداخت شده",
};
const toman = (value) => `${formatPrice(Number(value ?? 0) / 10)} تومان`;

export default function SellerFinance({ page, result }) {
  const data = result.ok ? result.data : null;

  return (
    <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-4 py-6 lg:px-10 lg:py-10">
      <h1 className="text-h4 [font-weight:450]">امور مالی</h1>
      <section className="flex flex-col gap-4 rounded-card bg-surface p-6">
        <h2 className="text-h5 [font-weight:450]">تسویه‌ها</h2>
        {!data ? <p role="alert">{result.message || "دریافت اطلاعات انجام نشد."}</p> : (
          <>
            <p className="text-small">مجموع خالص تسویه‌ها {toman(data.summary.net_amount)}</p>
            {data.settlements.length ? data.settlements.map((item) => (
              <article key={item.id} className="flex flex-wrap justify-between gap-3 border-b border-border-default py-3 text-small">
                <span>{item.settlement_number || `#${toPersianNumber(item.id)}`}</span>
                <span>{item.store?.name || "—"}</span>
                <span>{toman(item.net_amount)}</span>
                <span>{statuses[item.status] || item.status}</span>
              </article>
            )) : <p className="text-small text-text-muted">تسویه‌ای یافت نشد.</p>}
            <nav aria-label="صفحه‌بندی تسویه‌ها" className="flex gap-4 text-small text-primary">
              {page > 1 && <Link href={`?page=${page - 1}`}>قبلی</Link>}
              {page < data.pagination.last_page && <Link href={`?page=${page + 1}`}>بعدی</Link>}
            </nav>
          </>
        )}
      </section>
    </div>
  );
}
