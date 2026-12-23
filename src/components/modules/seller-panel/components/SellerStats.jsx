import {
  CoinFrontSwapIcon,
  BasketShoppingIcon,
  BarcodeReadIcon,
  CursorClickIcon,
  BoxUserIcon,
  ReceiptIcon,
} from "@/icons";

const STATS_DATA = [
  {
    id: "total-sales",
    title: "کل فروش (ماه)",
    key: "monthly_sales",
    unit: "تومان",
    icon: CoinFrontSwapIcon,
    iconSize: 24,
    iconColor: "text-primary",
    iconBg: "bg-primary-100",
    desktopIconBg: "bg-primary-100",
  },
  {
    id: "orders-count",
    title: "تعداد سفارشات",
    key: "orders_count",
    unit: "سفارش",
    icon: BasketShoppingIcon,
    iconSize: 20,
    mobileIconSize: 20,
    iconColor: "text-success-strong",
    iconBg: "bg-[#108981]/10",
    desktopIconBg: "bg-[#108981]/10",
  },
  {
    id: "active-products",
    title: "محصولات فعال",
    key: "active_products",
    unit: "کالا",
    icon: BarcodeReadIcon,
    iconSize: 24,
    mobileIconSize: 20,
    iconColor: "text-primary",
    iconBg: "bg-primary-50",
    desktopIconBg: "bg-primary-100",
  },
  {
    id: "daily-views",
    title: "بازدید امروز",
    key: "today_views",
    unit: "بار",
    icon: CursorClickIcon,
    iconSize: 24,
    mobileIconSize: 24,
    iconColor: "text-secondary",
    iconBg: "bg-secondary-50",
    desktopIconBg: "bg-secondary-100",
  },
];

const FINANCIAL_STATS = [
  {
    title: "کل فروش ( امروز )",
    value: "۱۲۴,۵۰۰,۰۰۰ تومان",
    change: "+۱۴.۲٪",
    icon: CoinFrontSwapIcon,
    color: "text-secondary bg-secondary-100/50",
  },
  {
    title: "هزینه کلیک ها",
    value: "۹۸,۲۰۰,۰۰۰ تومان",
    change: "+۱۸.۵٪",
    icon: CoinFrontSwapIcon,
    color: "text-primary bg-primary-600/10",
  },
  {
    title: "تعداد کلیک های معتبر",
    value: "نرخ کلیک",
    change: "پلکانی",
    icon: CursorClickIcon,
    color: "text-error bg-error/10",
  },
  {
    title: "تعداد تراکنش",
    value: "۳۴۲ تراکنش",
    change: "+۸٪",
    icon: BoxUserIcon,
    color: "text-secondary bg-secondary-100/50",
  },
];

function finiteNumber(value) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function dashboardStat(item, stats) {
  const data = stats?.[item.key];
  const isSales = item.key === "monthly_sales";
  const raw = finiteNumber(isSales ? data?.amount : data?.value);
  const value = raw === null || (isSales && data?.currency !== "IRR")
    ? null
    : isSales ? raw / 10 : raw;
  const number = value === null ? "—" : value.toLocaleString("fa-IR");
  const change = data?.comparison_available === false ? null : finiteNumber(data?.change_percent);
  const percent = change === null ? "—" : Math.abs(change).toLocaleString("fa-IR").replace("٫", ".");
  return {
    ...item,
    value: isSales || value === null ? number : `${number} ${item.unit}`,
    desktopValue: value === null ? number : `${number} ${item.unit}`,
    unit: value === null ? "" : item.unit,
    change,
    percent,
  };
}

function StatChange({ item, mobile = false, large = false }) {
  const color = item.change === null || item.change === 0
    ? "text-text-secondary"
    : item.change < 0 ? "text-error" : "text-success-strong";
  const sign = item.change === null || item.change === 0 ? "" : item.change < 0 ? "−" : "+";
  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-1 ${large ? "text-small" : "text-caption"} [font-weight:325] ${color}`}
    >
      <span>{item.change === null ? item.percent : `${sign}${item.percent}${mobile ? "٪" : "%"}`}</span>
      {mobile && item.change !== null && item.change !== 0 && (
        <span className="sr-only">{item.change < 0 ? "کاهش" : "افزایش"}</span>
      )}
      {mobile && item.change !== null && item.change !== 0 && (
        <span aria-hidden="true">{item.change < 0 ? "↓" : "↑"}</span>
      )}
    </span>
  );
}

function SellerStats({ variant = "default", stats }) {
  if (variant === "wallet") {
    const metrics = [
      {
        title: "نرخ هر کلیک معتبر",
        value: "۵۰۰",
        unit: "تومان",
        icon: CursorClickIcon,
      },
      {
        title: "هزینهٔ کلیک‌ها",
        value: "۱٬۵۰۰٬۰۰۰",
        unit: "تومان",
        icon: ReceiptIcon,
      },
      {
        title: "تعداد کلیک معتبر",
        value: "۳٬۰۰۰",
        unit: "کلیک",
        icon: CursorClickIcon,
      },
    ];
    return (
      <div
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-4"
        dir="ltr"
      >
        {metrics.map(({ title, value, unit, icon: Icon }) => (
          <article
            key={title}
            className="flex h-[114px] min-w-0 flex-col gap-3 rounded-xl bg-surface p-5"
            dir="rtl"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[13px] leading-[21px] text-text-muted">{title}</h3>
              <Icon size={20} className="text-primary" />
            </div>
            <p className="flex items-baseline gap-2">
              <span className="text-[25px] font-normal leading-[41px]">{value}</span>
              <span className="text-[13px] text-text-muted">{unit}</span>
            </p>
          </article>
        ))}
      </div>
    );
  }
  if (variant === "financial") {
    return (
      <section
        aria-label="خلاصه گزارش مالی"
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-4"
        dir="ltr"
      >
        {FINANCIAL_STATS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              dir="rtl"
              className="flex h-[126px] min-w-0 flex-col gap-3 rounded-xl bg-surface p-5"
            >
              <div className="flex h-10 items-center justify-between gap-2">
                <h2 className="text-caption [font-weight:325] text-text-muted">{item.title}</h2>
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${item.color}`}
                >
                  <Icon size={24} />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-1 whitespace-nowrap">
                <p className="text-h4 [font-weight:600] leading-[34px]">{item.value}</p>
                <span
                  dir={item.change === "پلکانی" ? "rtl" : "ltr"}
                  className={`text-caption [font-weight:600] ${item.change === "پلکانی" ? "text-text-secondary" : "text-success-strong"}`}
                >
                  {item.change}
                </span>
              </div>
            </article>
          );
        })}
      </section>
    );
  }
  const items = STATS_DATA.map((item) => dashboardStat(item, stats));
  const [salesItem, ordersItem, productsItem, viewsItem] = items;

  const SalesIcon = salesItem.icon;
  const OrdersIcon = ordersItem.icon;
  const ProductsIcon = productsItem.icon;
  const ViewsIcon = viewsItem.icon;

  return (
    <section>
      {/* Mobile PWA Layout (Figma Node: 44:39361) */}
      <div className="flex flex-col gap-4 lg:hidden">
        {/* Card 1: Total monthly sales (Height: 164px, Radius: 16px) */}
        <div className="bg-surface rounded-xl p-5 flex flex-col justify-between h-[164px]">
          {/* Top row: Title and Icon */}
          <div className="flex items-center justify-between">
            <span className="text-small text-text-secondary [font-weight:325]">
              {salesItem.title}
            </span>
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${salesItem.iconBg} ${salesItem.iconColor}`}
            >
              <SalesIcon size={salesItem.iconSize} />
            </div>
          </div>

          {/* Middle row: Big amount + unit */}
          <div className="flex items-baseline gap-1.5">
            <span className="text-[28px] [font-weight:600] text-primary leading-[38px]">
              {salesItem.value}
            </span>
            <span className="text-small text-text-secondary [font-weight:325]">
              {salesItem.unit}
            </span>
          </div>

          {/* Bottom row: Growth badge (Arrow on right side of number in Figma) */}
          <div className="flex items-center justify-start">
            <StatChange item={salesItem} mobile large />
          </div>
        </div>

        {/* Cards 2 & 3: 2-Column Grid (Height: 124px each, Radius: 16px) */}
        <div className="grid grid-cols-2 gap-3">
          {/* Right: Orders count */}
          <div className="bg-surface rounded-xl p-3.5 flex flex-col justify-between h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] leading-[18px] text-text-secondary [font-weight:325]">
                {ordersItem.title}
              </span>
              <div
                className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${ordersItem.iconBg} ${ordersItem.iconColor}`}
              >
                <OrdersIcon size={ordersItem.mobileIconSize} />
              </div>
            </div>
            <div className="text-[18px] leading-[26px] [font-weight:450] text-text-primary">
              {ordersItem.value}
            </div>
            <div className="flex items-center justify-start">
              <StatChange item={ordersItem} mobile />
            </div>
          </div>

          {/* Left: Active products */}
          <div className="bg-surface rounded-xl p-3.5 flex flex-col justify-between h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] leading-[18px] text-text-secondary [font-weight:325]">
                {productsItem.title}
              </span>
              <div
                className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${productsItem.iconBg} ${productsItem.iconColor}`}
              >
                <ProductsIcon size={productsItem.mobileIconSize} />
              </div>
            </div>
            <div className="text-[18px] leading-[26px] [font-weight:450] text-text-primary">
              {productsItem.value}
            </div>
            <div className="flex items-center justify-start">
              <StatChange item={productsItem} mobile />
            </div>
          </div>
        </div>

        {/* Card 4: Daily views horizontal bar (Height: 70px, Radius: 16px) */}
        <div className="bg-surface rounded-xl px-[14px] py-3 flex items-center justify-between h-[70px]">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${viewsItem.iconBg} ${viewsItem.iconColor}`}
            >
              <ViewsIcon size={viewsItem.mobileIconSize} />
            </div>
            <div className="flex flex-col">
              <span className="text-[12px] leading-[18px] text-text-secondary [font-weight:325]">
                {viewsItem.title}
              </span>
              <span className="text-[18px] leading-[26px] [font-weight:450] text-text-primary">
                {viewsItem.value}
              </span>
            </div>
          </div>

          <StatChange item={viewsItem} mobile />
        </div>
      </div>

      {/* Desktop 4-Column Grid (Figma Node: 44:39024) */}
      <div className="hidden lg:grid lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.id}
              className="bg-surface rounded-xl p-5 flex flex-col justify-between h-[118px]"
            >
              {/* Top row: Icon and Title */}
              <div className="flex items-center justify-between">
                <span className="text-small text-text-secondary [font-weight:325]">
                  {item.title}
                </span>
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.desktopIconBg} ${item.iconColor}`}
                >
                  <Icon size={item.iconSize} />
                </div>
              </div>

              {/* Bottom row: Value and Growth Percentage */}
              <div className="flex items-baseline justify-between">
                <span className="text-h5 [font-weight:450] text-text-primary">
                  {item.desktopValue || item.value}
                </span>
                <StatChange item={item} large />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default SellerStats;
