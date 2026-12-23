# ممیزی اتصال واقعی پیشخوان و ورود فروشنده

محدوده: `/seller` و `/seller/login` (ورود حقیقی/حقوقی، OTP، ثبت‌نام و وضعیت اولیه حساب). سایر مسیرهای منو خارج از این ممیزی هستند.

## جداول فعلی دیتابیس MySQL لوکال

هر ۲۱ جدول زیر در دیتابیس اجراشده وجود دارد. migrationهای `seller_profiles_for_auth_onboarding`، `companies_and_seller_memberships_tables`، `seller_auth_tables` و `product_daily_views` اجرا شده‌اند.

| قابلیت | جداول و فیلدهای کلیدی | وضعیت |
| --- | --- | --- |
| هویت حقیقی/حقوقی | `users` (mobile, name, family, avatar)، `seller_profiles` (seller_type, national_id, onboarding_status, onboarding_step)، `companies`، `seller_memberships` (role,is_active) | موجود |
| OTP | `otp_challenges` (code_hmac, expires_at, resend_available_at, attempts, consumed_at, invalidated_at)، `domain_outbox_events` | موجود؛ کد توسط سرور تولید و بررسی می‌شود |
| ثبت‌نام | `seller_registration_tokens` (jti, challenge_id, seller_type, mobile, expires_at, consumed_at)، `users`, `companies`, `seller_profiles`, `seller_memberships` | موجود و توکن یک‌بارمصرف |
| نشست | `seller_refresh_tokens` (token_hash, family_id, seller_profile_id, expires_at, revoked_at)، `users`, `seller_profiles` | موجود؛ JWT و گردش refresh |
| فروش ماه و نمودار | `stores`, `orders` (store_id, total_amount, paid_at, created_at, status, currency) | محاسبه سمت سرور از سفارش‌های همین فروشنده |
| تعداد سفارش | `orders` | شمار واقعی ماه و کل |
| محصولات فعال | `products`, `product_variants`, `product_inventories` (is_active, listing_status, store_id) | شمار فعلی واقعی؛ وضعیت تاریخی ماه گذشته قابل بازسازی دقیق نیست |
| بازدید روزانه | `product_daily_views` (product_id, view_date, views_count) | موجود؛ بازدید سطح محصول است و بازدید مستقل شعبه ثبت نمی‌شود |
| پرفروش‌ها | `order_items`, `orders`, `products`, `product_variants`, `product_inventories`, `product_images` | واقعی، شامل قیمت و تصویر |
| سفارش اخیر | `orders`, `order_items`, `shipping_methods`, `deliveries` | واقعی؛ حداکثر ۵۰ سطر از قرارداد موجود |
| پیام خوانده‌نشده | `messages`, `conversations`, `conversation_messages` | شمار واقعی |

## نتیجه تطبیق رکوردهای لوکال با مرورگر

حساب فعال QA دارای رکوردهای Seed شده در خود دیتابیس است. رقم فروش ماه `489490000 IRR` معادل ۴۸٬۹۴۹٬۰۰۰ تومان، ۱۱ سفارش ماه، ۵ محصول فعال، ۱۰۸ بازدید امروز، ۲۴ سفارش اخیر، ۴ محصول پرفروش، ۶ ماه نمودار و یک پیام خوانده‌نشده بود. این مقادیر با پیشخوان مرورگر تطبیق داشتند. داده QA آزمایشی است اما از جداول/API زنده خوانده می‌شود و در JSX تعریف نشده است.

## اصلاحات فرانت

- حذف fallback آدرس ثابت بک‌اند؛ `SELLER_API_BASE_URL` باید در محیط اجرا مشخص باشد.
- اعتبارسنجی تعلق پاسخ پیشخوان به فروشنده نشست و وجود مجموعه‌های اصلی؛ پاسخ ناقص، خطای دریافت داده محسوب می‌شود.
- داده نمودار با فیلد عددی نامعتبر به مقدار صفر تبدیل نمی‌شود. صفر واقعی مجاز است. متن‌های ثابت، آیکن، واحد اندازه‌گیری و وضعیت خالی UI داده کسب‌وکار نیستند.
- کدهای ثابت پیش‌نمایش موجود در variantهای مالی یا کیف پول کامپوننت مشترک یا صفحات محصولات، پیام‌ها و سایر بخش‌های پنل در مسیر `/seller` رندر نمی‌شوند و در این مرحله تغییر نکردند.

## محدودیت واقعی و توسعه

- درصد رشد محصولات فعال نیازمند ثبت تاریخچه وضعیت انتشار و فعال بودن در طول زمان است. داده قبلی دقیق قابل استنتاج نیست، بنابراین `comparison_available=false` است و UI خط تیره نشان می‌دهد. برای بازدید با مبنای صفر نیز درصد نمایش داده نمی‌شود؛ بازدید شعبه به‌طور مستقل موجود نیست.
- OTP لوکال موقت طبق درخواست مالک فعال است. مقدار آن با `random_int` در بک‌اند تولید می‌شود و از endpoint تست محدود به تنظیمات توسعه برای همان challenge دریافت می‌شود. هیچ OTP ثابت در مرحله ورود استفاده نمی‌شود. ارسال واقعی SMS تولید و CAPTCHA عملیاتی این ممیزی لوکال را تکمیل نمی‌کنند.
- bypass موقت onboarding برای بررسی UI فقط در localhost فعال است و summary برای حساب غیرفعال `null` است؛ هیچ آمار یا اطلاعات فروشنده دیگری جایگزین نمی‌شود. endpoint واقعی همچنان لازم‌الاجرا و محدود به ACTIVE است.
- نتایج تست بک‌اند: ۲۶ تست و ۴۲۲ assertion موفق (احراز هویت، حقیقی و حقوقی، OTP، انقضا، refresh، مجوز و جداسازی داده‌ها و پیشخوان). ESLint فایل‌های فرانت تغییر‌یافته و `git diff --check` موفق. بررسی مرورگر پیشخوان با داده واقعی QA موفق بود.
