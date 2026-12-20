"use client";

import { useState } from "react";

function chartValues(chart) {
  const rows = chart?.currency === "IRR" && Array.isArray(chart.items) ? chart.items : [];
  const validAmount = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0;
  const values = rows.filter((row) => typeof row?.month_label === "string" && row.month_label.trim() &&
    validAmount(row.current_year_sales) && validAmount(row.previous_year_sales)).map((row) => ({
    month: row.month_label,
    thisYear: row.current_year_sales,
    lastYear: row.previous_year_sales,
  }));
  const peak = Math.max(0, ...values.flatMap((row) => [row.thisYear, row.lastYear]));
  const scale = peak >= 10000000 ? 10000000 : peak >= 10000 ? 10000 : 10;
  const unit = scale === 10000000 ? "میلیون تومان" : scale === 10000 ? "هزار تومان" : "تومان";
  const scaledPeak = peak / scale;
  const interval = scaledPeak ? Math.ceil(scaledPeak / 4) : 1;
  const maximum = interval * 4;
  return {
    unit,
    steps: [4, 3, 2, 1, 0].map((step) => step * interval),
    items: values.map((row) => ({
      ...row,
      thisYear: row.thisYear / scale,
      lastYear: row.lastYear / scale,
      thisYearHeight: (row.thisYear / scale / maximum) * 100,
      lastYearHeight: (row.lastYear / scale / maximum) * 100,
    })),
  };
}

function ChartBar({ height, previous = false, className }) {
  if (height <= 0) return null;
  const top = 200 - Math.min(100, height) * 2;
  const radius = Math.min(6, (200 - top) / 2);
  return (
    <svg viewBox="0 0 32 200" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path
        d={`M0 200 V${top + radius} Q0 ${top} ${radius} ${top} H${32 - radius} Q32 ${top} 32 ${top + radius} V200 Z`}
        className={previous ? "fill-primary-50" : "fill-primary"}
      />
    </svg>
  );
}

function ChartMonth({ item, unit, active, onActivate, onDeactivate, mobile = false, edge }) {
  const description = `${item.month}، امسال ${item.thisYear.toLocaleString("fa-IR")}، سال گذشته ${item.lastYear.toLocaleString("fa-IR")} ${unit}`;
  return (
    <button
      type="button"
      aria-label={description}
      onMouseEnter={onActivate}
      onMouseLeave={onDeactivate}
      onFocus={onActivate}
      onBlur={onDeactivate}
      onClick={onActivate}
      onKeyDown={(event) => { if (event.key === "Escape") onDeactivate(); }}
      className="relative flex h-full min-w-0 flex-1 items-end justify-center bg-transparent p-0 active:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary"
    >
      {active && (
        <span dir="rtl" aria-hidden="true" className={`pointer-events-none absolute bottom-full z-20 whitespace-nowrap rounded-md bg-text-primary px-2.5 py-1 text-[11px] text-surface shadow-card ${edge === "start" ? "left-0" : edge === "end" ? "right-0" : "left-1/2 -translate-x-1/2"}`}>
          {description}
        </span>
      )}
      <span className="flex h-full items-end gap-1" dir={mobile ? "rtl" : "ltr"}>
        <ChartBar height={item.thisYearHeight} className={mobile ? "h-full w-[13px]" : "h-full w-6 lg:w-7"} />
        <ChartBar height={item.lastYearHeight} previous className={mobile ? "h-full w-[13px]" : "h-full w-6 lg:w-7"} />
      </span>
    </button>
  );
}

function SellerSalesChart({ variant = "default", chart }) {
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const { items, steps, unit } = chartValues(chart);

  if (variant === "financial") {
    return (
      <section
        aria-labelledby="weekly-revenue-title"
        className="flex h-[310px] min-w-[min(100%,380px)] flex-[37] flex-col gap-5 rounded-card bg-surface p-6"
        dir="rtl"
      >
        <div className="flex h-[25px] items-center justify-between gap-3">
          <h2 id="weekly-revenue-title" className="text-body [font-weight:325] lg:[font-weight:600]">
            نمودار درآمد هفتگی
          </h2>
          <div className="flex flex-row-reverse items-center gap-2 text-caption text-text-secondary">
            <span className="size-2 rounded-full bg-primary" />
            درآمد روزانه (تومان)
          </div>
        </div>
        <div className="border-t border-border-subtle" />
        <div className="flex h-40 items-start justify-center py-5" dir="ltr">
          <svg
            viewBox="0 0 450 103"
            role="img"
            aria-label="روند درآمد هفتگی از شنبه تا جمعه"
            className="h-[103px] w-[450px] max-w-full overflow-visible text-primary"
          >
            <polyline
              points="0,100 75,72 150,89 225,33 300,56 375,17 450,0"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className="flex justify-between text-[11px] leading-[17px] text-text-muted" dir="ltr">
          {["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="relative bg-surface rounded-xl border-0 shadow-none p-4 max-[380px]:p-2 sm:p-6 lg:rounded-xl lg:ring-1 lg:ring-inset lg:ring-border-subtle lg:shadow-card lg:pt-7 lg:px-8 lg:pb-6 flex flex-col justify-start gap-4 sm:gap-0 h-auto min-h-[332px] lg:h-[399px]">
      {/* Header with Title and Legend */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div>
          <h2 className="text-[18px] leading-[26px] [font-weight:450] text-text-primary sm:text-body sm:leading-[25px] sm:[font-weight:600]">
            نمودار فروش ماهانه{" "}
            <span className="hidden sm:inline">
              ({(chart?.months_count ?? 6).toLocaleString("fa-IR")} ماه اخیر)
            </span>
          </h2>
          <p className="mt-[2px] text-[12px] leading-[18px] [font-weight:325] text-text-muted sm:hidden">
            {(chart?.months_count ?? 6).toLocaleString("fa-IR")} ماه اخیر
          </p>
        </div>

        {/* Legend */}
        <div className="flex h-[18px] items-center gap-4 sm:gap-5 text-caption leading-[18px] [font-weight:325] text-text-secondary sm:text-text-primary">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>امسال</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary-100 sm:bg-primary-50" />
            <span>سال گذشته</span>
          </div>
        </div>
      </div>

      {!items.length ? (
          <p className="flex flex-1 items-center justify-center text-small text-text-secondary">
          داده‌ای برای نمودار فروش وجود ندارد.
        </p>
      ) : (
        <>
          {/* Mobile chart: month order and value axis follow the PWA frame. */}
          <div className="relative flex h-[204px] w-full gap-2 max-[380px]:gap-1 sm:hidden" dir="rtl">
            <div className="relative h-[176px] w-6 max-[380px]:w-4 shrink-0 text-caption [font-weight:325] text-text-muted">
              <div className="absolute inset-0 flex flex-col justify-between">
                {steps.map((step) => (
                  <span key={step} className="relative">
                    <span className="absolute right-0 top-0 -translate-y-1/2">{step.toLocaleString("fa-IR")}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="relative h-[176px]" dir="ltr">
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                  {steps.map((step) => <span key={step} className="border-t border-primary-50" />)}
                </div>
                <div className="absolute inset-0 flex gap-1 max-[380px]:gap-0">
                  {[...items].reverse().map((item, index, list) => (
                    <ChartMonth key={item.month} item={item} unit={unit} mobile
                      active={hoveredMonth === item.month}
                      edge={index === 0 ? "start" : index === list.length - 1 ? "end" : undefined}
                      onActivate={() => setHoveredMonth(item.month)} onDeactivate={() => setHoveredMonth(null)} />
                  ))}
                </div>
              </div>
              <div className="mt-2 flex gap-1 max-[380px]:gap-0 text-center text-caption [font-weight:325] text-text-secondary max-[380px]:text-[11px]" dir="ltr">
                {[...items].reverse().map((item) => <span key={item.month} className="min-w-0 flex-1">{item.month}</span>)}
              </div>
            </div>
          </div>

          {/* Desktop chart */}
          <div className="mt-6 hidden flex-1 flex-col justify-between sm:flex">
            <div className="relative h-[220px] shrink-0 lg:h-[246px]" dir="ltr">
              <div className="pointer-events-none absolute inset-0 ml-[21px] flex flex-col justify-between">
                {steps.map((step) => (
                  <div key={step} className="relative border-t border-primary-50">
                    <span className="absolute right-full top-0 w-[21px] -translate-y-1/2 text-left text-[11px] leading-[13px] font-normal text-text-primary [font-family:Inter,Arial,sans-serif]">{step}</span>
                  </div>
                ))}
              </div>
              <div className="absolute inset-y-0 left-8 right-4 flex">
                {items.map((item, index) => (
                  <ChartMonth key={item.month} item={item} unit={unit}
                    active={hoveredMonth === item.month}
                    edge={index === 0 ? "start" : index === items.length - 1 ? "end" : undefined}
                    onActivate={() => setHoveredMonth(item.month)} onDeactivate={() => setHoveredMonth(null)} />
                ))}
              </div>
            </div>
            <div className="mt-3 flex pl-8 pr-4 text-center text-caption [font-weight:325] text-text-primary" dir="ltr">
              {items.map((item) => <span key={item.month} className="min-w-0 flex-1">{item.month}</span>)}
            </div>
          </div>
        </>
      )}
      {items.length > 0 && items.every((item) => item.thisYear === 0 && item.lastYear === 0) && (
        <p role="status" className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-fit rounded-lg bg-surface px-3 py-2 text-small text-text-secondary">
          در این بازه فروشی ثبت نشده است.
        </p>
      )}
    </div>
  );
}

export default SellerSalesChart;
