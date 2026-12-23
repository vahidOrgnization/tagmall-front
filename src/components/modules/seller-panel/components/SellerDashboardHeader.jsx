import { toPersianNumber } from "@/lib/client/utils";

function SellerDashboardHeader({ serverTime }) {
  const date = serverTime?.jalali_formatted ? toPersianNumber(serverTime.jalali_formatted) : "";
  const [day, time] = date.split(" ساعت ");
  return (
    <header className="flex flex-col gap-[2px] lg:gap-1 text-right">
      <h1 className="text-[22px] leading-[30px] [font-weight:450] text-text-primary">
        پنل فروشگاه تگ مال
      </h1>
      <p className="text-caption leading-[18px] [font-weight:325] text-text-muted">
        {day || "—"}
        {time && <span className="hidden sm:inline"> ساعت {time}</span>}
      </p>
    </header>
  );
}

export default SellerDashboardHeader;
