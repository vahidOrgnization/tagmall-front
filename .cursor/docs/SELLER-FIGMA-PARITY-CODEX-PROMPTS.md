# پرامپت‌های اجرای پلن تطبیق فیگما برای Codex

این پرامپت‌ها مکمل `.cursor/docs/SELLER-FIGMA-PARITY-PLAN.md` هستند. نام route، شناسهٔ node و محدوده را از قراردادِ ثبت‌شده بردار؛ آن‌ها را از روی حدس تکمیل نکن.

## ۱. شروع و قفل‌کردن محدوده

```text
ابتدا .cursor/docs/SELLER-FIGMA-PARITY-PLAN.md، .cursor/docs/SELLER-FIGMA-PARITY-SCREEN-CONTRACT.md و .cursor/docs/SELLER-FIGMA-PARITY-QA.md را کامل بخوان. سپس AGENTS.md و راهنماهای ارجاع‌شده را بخوان.

فعلاً هیچ کدی را تغییر نده. Figma Bridge را واقعاً بررسی کن: فایل‌ها، metadata، selection، node tree، screenshot و prototype connections. node ID و نام تمام انتخاب‌های seller را ثبت کن؛ فریم dashboard مربوط به route /seller را هم پیدا و ثبت کن. برای هر نود، route و component واقعی را در سورس تعیین کن. اگر plugin، انتخاب، dashboard frame یا mapping مبهم است، متوقف شو و فقط سؤال دقیق و گزارش discovery بده. پس از تأیید محدوده، قرارداد و screenshot baseline بساز.
```

## ۲. اجرای یک برش

```text
طبق قرارداد زیر یک برش کامل و محدود را اجرا کن: <مسیر قرارداد>

فقط nodeهای ثبت‌شده و فایل‌هایی را که برای همان رفتار لازم‌اند تغییر بده. پیش از ساخت هر component/hook/icon/action، محل canonical پروژه را جست‌وجو و گزینهٔ موجود را reuse/extend کن. دادهٔ hardcodeشدهٔ فعلی فقط fixture موقتِ اعلام‌شده است؛ دادهٔ ساختگی جدید نساز و hardcode ظاهری، hex، style، SVG درون‌خطی یا کلاس arbitrary اضافه نکن. توکن/آیکنِ فاقد معادل را در قرارداد ثبت کن و پیش از تغییر تم یا توکن از کاربر تأیید بگیر.

رفتارهای واقعی، server actionها، validation، loading/error و accessibility را حفظ کن. بعد از تغییر، lint/build و diff را بررسی کن و کل ماتریس routeهای تحت‌تأثیر را با perfection-loop capture کن. پس از capture، قضاوت مستقل، ledger و اصلاح تا دروازهٔ QA را انجام بده. اگر بلوکه شدی، گزارش بده؛ حدس نزن و PASS اعلام نکن.
```

## ۳. بازبینی داشبورد قبلاً تطبیق‌یافته

```text
داشبورد فروشنده در /seller را مستقل از ادعای تطبیق قبلی از نو ممیزی کن. به .perfection/contract.md یا ledgerهای صفحات دیگر به‌عنوان مدرک dashboard استناد نکن. ابتدا Figma frame/node dashboard و screenshot جاری اپ را ثبت کن، سپس criteria بصری، stateها، flowها و viewportها را از قرارداد بساز. اختلاف‌های پیدا‌شده را در ledger dashboard ثبت و با loop کامل رفع/بازبینی کن. اگر فریم dashboard یا دادهٔ لازم موجود نیست، بازبینی را متوقف و کمبود را گزارش کن.
```

## ۴. پس از اتصال backend

```text
برای تمام screen contractهای این پکیج، fixtureهای hardcodeشدهٔ موقت را پیدا کن. با server action و شکل دادهٔ واقعی پروژه جایگزینشان کن؛ client component نباید endpoint را مستقیم صدا بزند. validation، loading، empty، success، server error و عدم دسترسی را با response واقعی بررسی کن. هیچ دادهٔ ساختگی را به‌عنوان رفتار نهایی نگه ندار. پس از تعویض داده، برای همهٔ routeهای متاثر capture کامل و judge مستقل جدید اجرا کن؛ evidence مرحلهٔ پیش از backend را به‌عنوان مدرک مرحلهٔ واقعی استفاده نکن.
```
