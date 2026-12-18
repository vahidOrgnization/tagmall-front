# راهنمای QA و شواهد تطبیق Figma پنل فروشنده

این سند مکمل `.cursor/docs/SELLER-FIGMA-PARITY-PLAN.md` است. در این پروژه قبلاً شواهد مربوط به کارهای دیگری در `.perfection/` ثبت شده‌اند؛ فایل‌های فعلی `.perfection/contract.md` و `.perfection/ledger.md` را بازنویسی یا پاک نکن. برای این مأموریت پوشهٔ مجزا بساز.

## ساختار شواهد

برای هر route/برش یک پوشهٔ مجزا:

```text
.perfection/seller-figma-parity/
  index.md
  dashboard/
    contract.md
    ledger.md
    round-0-baseline/
    round-1/
    round-2/
  <screen-slug>/
    contract.md
    ledger.md
    round-0-baseline/
    round-1/
```

`index.md` باید هر route، Figma file/page/node ID، وضعیت، آخرین round و blockهای باز را فهرست کند. نام screenshotها باید در هر round قابل مقایسه و ثابت بماند، مثلاً:

```text
1440x900_light_default_fold.png
1440x900_light_default_full.png
390x844_light_filter-open.png
768x1024_light_form-error.png
```

فایل screenshot مرجع Figma و اپ را با نام‌های جفت‌شونده و مشخص نگه دار. هیچ credential، token یا دادهٔ شخصی واقعی را در تصویر، contract یا گزارش ذخیره نکن؛ از حساب QA مجاز استفاده کن و داده را پیش از ثبت تصویر بررسی کن.

## Capture واقعی

1. اپ را از همین شاخه/نسخه‌ای که بررسی می‌شود اجرا کن؛ mock، code snippet یا screenshot فیگما جای خروجی مرورگر واقعی را نمی‌گیرد.
2. routeهای خصوصی فروشنده را با نشست QA مجاز باز کن. هیچ رمز، cookie یا token را در plan یا فایل شواهد ننویس.
3. از نودهای Figma تصویر مرجع و از اپ با viewport و state متناظر تصویر بگیر. فونت، شبکه و انیمیشن را settle کن و تمام صفحه را برای lazy content پیمایش کن.
4. اندازهٔ منطقی هر فریم Figma را capture کن؛ علاوه بر آن، برای هر route اندازه‌های موبایل، تبلت، دسکتاپ و هر دو سوی breakpointهای واقعی همان route را آزمایش کن. شروع پیشنهادی بر پایهٔ شواهد موجود ریپو: `390x844`, `768x1024`, `1440x900`. اگر route در width خاصی breakpoint دارد، یک capture در دو طرف همان breakpoint اضافه کن؛ اندازهٔ frameهای واقعی Figma از همه مهم‌تر است. در صورت وجود layout مخصوص نمایشگر عریض، `1920x1080` را هم اضافه کن.
5. تم‌های پشتیبانی‌شده را بررسی کن؛ dark mode را فقط اگر اپ واقعاً پشتیبانی می‌کند اضافه کن. `prefers-reduced-motion` را برای motionهای موجود هم پوشش بده.
6. از helper موجود استفاده کن:

```bash
python .agents/skills/perfection-loop/scripts/capture.py \
  --url http://localhost:3000 \
  --path /seller \
  --viewports 390x844,768x1024,1440x900 \
  --out .perfection/seller-figma-parity/dashboard/round-1
```

برای routeهای دیگر `--path` را تکرار کن؛ برای stateها یک فایل steps جدا بساز و با `--steps <steps.json>` بده. اسکریپت علاوه‌بر screenshot، console/page error، درخواست شکست‌خورده، پاسخ بد، overflow افقی، تصویر خراب، alt، target کوچک و متن بریده/ریز را در `report.json` ثبت می‌کند. خروجی exit code صفر به‌تنهایی PASS نیست؛ محتوای گزارش و تصاویر را بررسی کن. اگر capture شکست خورد (exit code `2`)، آن را defect/مانع ثبت کن.

## مقایسهٔ تصویری

برای هر frame و state متناظر، اپ و فیگما را در همان اندازه کنار هم ببین؛ در صورت امکان overlay/diff تصویری بساز. هر یافته باید به pixels مشخص و screenshot name اشاره کند. بررسی این موارد را فراموش نکن:

- جایگاه، عرض/ارتفاع، grid، alignment، padding و gap؛ overflow، clipping و رفتار fold/full.
- رنگ، contrast، border، radius، shadow و سطح‌بندی.
- فونت Dana، وزن/اندازه/line-height/letter spacing، wrap، متن فارسی و اعداد فارسی.
- شکل، جهت، ابعاد و alignment آیکن‌ها؛ عکس، crop، aspect ratio و fallback.
- RTL، ترتیب بصری/معنایی، focus ring، hover/pressed/disabled، z-index و overlay.
- متن کوتاه/بلند، دادهٔ خالی و تعداد زیاد؛ رفتار در شکست شبکه یا server action.

Anti-aliasing فونت و تفاوت renderer را جدا از نقص واقعی layout ثبت کن؛ pixel-diff به‌تنهایی حکم قبولی/رد نیست. هدف، نبود اختلاف قابل‌مشاهده یا تعامل شکسته در برابر قرارداد ثبت‌شده است؛ هیچ اختلاف را با taste یا «به نظر خوبه» waive نکن.

قبل از ارزیابی، برای هر تصویر کلیدی ۲ تا ۳ جملهٔ توصیف عینی بنویس (چه چیزی واقعاً دیده می‌شود). خود پیاده‌ساز هم باید تصاویر را ببیند؛ «judgeها دیده‌اند» جای نگاه مستقیم را نمی‌گیرد.

## تعامل و دسترس‌پذیری

از prototype connections و رفتار واقعی کد، برای هر flow فایل steps بساز. حداقل stateهای مرتبط را شامل کن: default، focus با کیبورد، hover (در دستگاه مناسب)، فرم خطا/موفقیت، disabled/loading، منو یا dialog باز، دادهٔ خالی، متن بلند و حالت شبکهٔ ناموفق. مواردی که به آن صفحه ربط ندارند را حذف کن و دلیل را در contract ثبت کن.

بررسی دستی:

- navigation و route مقصد؛ back/close/dismiss.
- Tab/Shift+Tab، Enter/Space، Escape، focus قابل‌مشاهده و focus trap در dialog.
- `aria-label` برای کنترل آیکنی، label واقعی فرم، alt معنادار برای تصویر.
- targetهای لمسی و تعامل روی موبایل؛ رفتار در portrait و اندازه‌های تبلت.
- stateهای واقعی loading/error/empty که در Figma نیستند حذف نشوند. اگر مرجع بصری ندارند، با سیستم موجود مدیریت و به‌عنوان شکاف مرجع گزارش شوند.

## Judgeهای مستقل

برای هر طراحی/تغییر دارای تعامل، پنل کامل مهارت `perfection-loop` را در context مستقل و به‌صورت موازی اجرا کن: **A Requirements، B Layout، C Design craft، D Interaction & UX، E Accessibility، F Motion، G Copy، H Technical، I Regression**. Judge رگرسیون از round دوم به بعد فعال است. اگر تغییر واقعاً بدون motion است، F فقط نبود regression مربوط به motion را بررسی کند، نه اینکه ایراد تازه اختراع کند.

هر judge فقط این ورودی‌ها را بگیرد: contract، فایل‌های evidence، گزارش capture، rubric خودش و schema ثابت `references/judges.md`. reasoning یا نظر پیاده‌ساز و خروجی judgeهای دیگر را برایش نفرست. قاعدهٔ شواهد را نگه دار: هر DEFECT باید نام screenshot، viewport/state و region دقیق داشته باشد؛ بدون شاهد تصویری/کدی ایراد ثبت نشود.

اگر Codex عامل مستقل در دسترس ندارد، rubricها را جداگانه و با context تازه بخواند؛ هر گزارش جدا ذخیره و bias خود را در ledger اعلام کند. این fallback از داوری مستقل واقعی ضعیف‌تر است و باید در گزارش نهایی گفته شود.

## Triage و ledger

در هر route، `ledger.md` را با ستون‌هایی مشابه زیر نگه دار:

```md
| ID  | شدت | وضعیت | دور کشف | کجا (screenshot @ viewport/state) | مشاهده | انتظار/اثر | اصلاح |
| --- | --- | ----- | ------: | --------------------------------- | ------ | ---------- | ----- |
```

- شدت: `P0` جریان مسدود/محتوای غایب؛ `P1` شکست واضح layout، overlap، clipping، contrast یا خطای console؛ `P2` اختلاف محسوس spacing/hierarchy/state/motion؛ `P3` polish کوچک.
- وضعیت‌ها: `open`, `fixed` (منتظر بازبینی)، `verified`, `disputed` (به‌همراه evidence و بازبینی مجدد)، `waived` (فقط P3 با دلیل ثبت‌شده).
- findingهای تکراری judgeها را یکی کن. هر finding را در screenshot باز کن و خودت تأیید کن؛ نظر مخالف judge به‌تنهایی دلیل رد نیست.
- توکن/فریم/دادهٔ بک‌اندِ مفقود هم mismatch/blocker است؛ در ledger یا جدول ورودی مسدودکننده ثبتش کن. defect را `waived` نکن تا فقط برای «ظاهرشدن PASS» پاک شود.

## دور اصلاح و regression

هر تغییر در هر صفحه، احتمالاً صفحه یا component مشترک را هم تحت‌تأثیر می‌گذارد:

1. کوچک‌ترین اصلاح ریشه‌ای را انجام بده.
2. پیش از قضاوت، خروجی اصلاح را مستقیم ببین.
3. کل ماتریس routeهای تحت‌تأثیر را دوباره capture کن؛ screenshot موضعی کافی نیست.
4. judgeهای مستقل را دوباره اجرا کن؛ از round دوم regression judge قبل/بعد را هم می‌بیند.
5. ledger را با evidence به‌روز کن.

اگر یک defect بعد از سه تلاش باقی ماند، متوقف شو، کد/تشخیص را از ابتدا بررسی کن و راه متفاوت پیشنهاد بده. اگر دو round پیاپی تعداد ایرادها را کم نکرد یا به round ۸ رسیدی، loop را بی‌انتها نکن؛ مانع و پیشنهاد را به کاربر گزارش کن.

## دروازهٔ نهایی

فقط وقتی یک route «تأییدشده» است که همهٔ موارد زیر برقرار باشند:

- آخرین capture کامل بعد از آخرین تغییر روی کد نهایی انجام شده است.
- تمام stateها، flowها و viewportهای قرارداد evidence دارند.
- round مستقل نهایی صفر defect دارد؛ هر گزارش صفر، موارد واقعاً بررسی‌شده را نام می‌برد.
- ledger هیچ `open` یا `fixed` ندارد؛ همهٔ P3ها `verified` یا با دلیل صریح `waived` هستند.
- `npm run lint` و `npm run build` با نتیجهٔ ثبت‌شده اجرا شده‌اند؛ baseline قدیمی به خطای جدید نسبت داده نشده است.
- `git diff --stat` و diff کامل بررسی شده‌اند؛ تغییرات ناخواسته در `globals.css`، API، auth، business logic، shared UI و routeهای بیرون از محدوده وجود ندارد.
- اختلاف توکن/آیکن/فونت یا حل و تأیید شده، یا به‌صراحت unresolved باقی مانده و در آن صورت صفحه/پروژه **PASS کامل نیست**.
- دادهٔ موقت hardcodeشده به‌صراحت در گزارش ذکر شده است. تا زمان اتصال backend، گزارش فقط می‌تواند «ظاهر/تعامل با دادهٔ موقت بررسی شد» بگوید؛ پس از اتصال backend، دادهٔ واقعی جایگزین و کل loop دوباره اجرا شده است.
- گزارش نهایی دقیقاً می‌گوید چه چیزهایی بررسی شد و چه چیزهایی نشد؛ مرورگر موبایل واقعی، screen reader یا محیط واقعی را که آزمایش نشده، PASS فرض نکن.
