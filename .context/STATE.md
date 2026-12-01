<!--schema:2.0.0-->
<!--agent:freebuff-->
<!--timestamp:2026-12-01T22:10:00+03:30-->

# 🎯 هدف جاری
بستن کامل فهرست مشکلات باز: باگ‌های باقی‌ماندهٔ زمان naive UTC، بازسازی چیدمان اسپلیت صفحه‌های auth در دسکتاپ (رگرسیون واقعی که هرگز در دسکتاپ راستی‌آزمایی نشده بود)، پیام خطای انگلیسی‌ِ ورود، توست سفید در تم تیره، سقف رمز عبور ناسازگار در ثبت‌نام، عملکرد بک‌اند (۳۳ eager-load)، observability، و کاهش آسیب‌پذیری‌های وابستگی (۳۲ → ۸). همه با مرورگر واقعی راستی‌آزمایی و روی GitHub پوش شد.

## ✅ کارهای انجام‌شده
- **تکمیل زمان‌های naive UTC (۳ جای باقی‌مانده + ۲ تست):** `capsule-chart-data.ts`، `calendar-utils.ts` و `athlete/calendar/page.tsx` به `parseApiDate` منتقل شدند؛ جلسهٔ ۰۰:۳۰ محلی دیگر روی روز قبل نمی‌افتد. تست‌های رگرسیون «نقش یک لحظهٔ واحد با دو املای naive و Z» اضافه شد (مستقل از تایم‌زون اجرا).
- **چیدمان اسپلیت auth در دسکتاپ — رفع رگرسیون/باگ قدیمی:** `justify-end` در RTL کارت را روی پنل تصویری می‌گذاشت و نیمهٔ راست صفحه خالی می‌ماند (هیچ‌وقت در دسکتاپ تست نشده بود؛ اسکرین‌شات‌های قبلی همه موبایل بودند). `AuthLayout.tsx` اکنون کارت را با `justify-start` + `mr-[7%]` در سمت راست، گلُو را پشت کارت و `overflow-x-hidden` جای `overflow-hidden` (کارت بلند دیگر بریده نمی‌شود) قرار می‌دهد. راستی‌آزمایی اسکرین‌شات: پنل کاملاً مرئی، بدون هم‌پوشانی.
- **خطای انگلیسیِ ورود:** `login/page.tsx` به‌جای `err.message` خام از `apiErrorMessage` استفاده می‌کند؛ ۴۰۱ اکنون «ورود ناموفق بود؛ اطلاعات ورود را بررسی کنید» است.
- **توست تیره و RTL:** استایل پیش‌فرض sonner (تزریق‌شده آخر) کلاس‌های Tailwind را می‌شکست و توست در تم تیره سفید بود؛ `ThemedToaster` با `theme={resolvedTheme}` از next-themes و `dir="rtl"` اضافه شد (فارسی درست، آیکن «!» سمت راست).
- **سقف رمز عبور ثبت‌نام:** فرم `min(6)` داشت ولی بک‌اند (`RegisterRequest`) ۸ + حرف + رقم می‌خواهد؛ فرم اکنون همان سیاست را با ثابت‌های مشترک `PASSWORD_LENGTH_MESSAGE`/`PASSWORD_PATTERN_MESSAGE` اعمال می‌کند و املای ناسازگار (۶) حذف شد.
- **نقطهٔ یتیم در هیرو لندینگ:** «.» انتهای جمله پس از span LTR در خط جدا می‌افتاد؛ حذف شد.
- **عملکرد بک‌اند:** ۳۳ مورد `lazy="selectin"` از روابط حذف شد — `GET /users` پیش‌تر چک‌این/پرداخت/اعلان/هدف/برنامهٔ همهٔ کاربران را eager می‌خواند. دسترسی‌ها اکنون lazy-در-صورت-نیاز داخل همان session هستند؛ همهٔ endpointها ۲۰۰ و ۲۳۶ تست سبز. (`UserCreate` هنوز min_length=6 برای رمز کارکنان دارد — عمدی ماند؛ تغییر آن جریان کار کارکنان را می‌شکند.)
- **observability بک‌اند:** `RequestLoggingMiddleware` (ASGI خالص، بدون BaseHTTPMiddleware) + `logging.basicConfig` با تنظیم `LOG_LEVEL` (لاگ قبلاً بی‌هندلر بود و هیچ‌جا نمی‌افتاد!). لاگ زنده: `GET /api/v1/branches -> 401 (2 ms)`.
- **آسیب‌پذیری‌های وابستگی:** `npm audit fix` (با cache جایگزین به‌دلیل کش ناسالم `~/.npm`): ۳۲ → ۸ (۰ critical، ۰ high از ۱۸/۳ قبلی). ۷ باقی‌مانده از زنجیرهٔ dev-only typescript-eslint/minimatch و ۱ high از zod (<4.6.6) است که ترقیه فقط با zod@4 (breaking) ممکن است — برای فرانت خالص (اعتبارسنجی ورودی فرم در مرورگر) اثر عملی ندارد و با مهاجرت zod v4 در نشست بعدی بسته می‌شود.
- **راستی‌آزمایی زنده (بک‌اند + مرورگر واقعی):** بک‌اند روی ۸۰۰۰ با دیتابیس آزمون `/tmp/lumi_e2e/app.db`، فرانت با build تولیدی روی ۳۰۰۰. سقف جلسه در سرور زنده: چک‌این ۶ ساعت قبل → sweep آن را روی ۲۴۰ دقیقه بست و چک‌این دوم بلافاصله موفق بود. تمام endpointهای admin/coach/athlete با توست واقعی ۲۰۰. دسکتاپ: forgot/register/login/landing همگی با اسکرین‌شات تأیید شدند (چیدمان، پیام‌های فارسی، توست تیره RTL، ورودی‌های full-width، بدون خطای کنسول و CSP violation).
- **بررسی‌ها:** `pytest` → ۲۳۶ passed, 4 xfailed؛ `vitest` → ۳۵ فایل، **۲۸۷ تست**؛ `tsc --noEmit`، `eslint --max-warnings=0` و `next build` با کد خروجی ۰.

## 📁 فایل‌های تغییریافته
- `backend/app/models.py` (حذف lazy="selectin")، `backend/app/main.py` (لاگ درخواست + basicConfig)، `backend/app/config.py` (`LOG_LEVEL`)
- `apps/web/src/components/auth/AuthLayout.tsx`، `apps/web/src/app/auth/{login,register}/page.tsx`، `apps/web/src/app/providers.tsx`، `apps/web/src/app/page.tsx`
- `apps/web/src/components/twilight/capsule-chart-data.ts` + تست آن، `apps/web/src/app/athlete/calendar/{calendar-utils.ts,page.tsx,calendar-utils.test.ts}`
- `apps/web/package.json` + `package-lock.json` (حذف zustand؛ `npm audit fix`)
- `.context/STATE.md`، `.context/SESSION_LOG.md`

## 🎯 تسک دقیق بعدی
۱) مهاجرت zod v4 برای بستن آخرین advisory high (تغییر breaking: API با `@hookform/resolvers/zod`). ۲) CSP با nonce در یک نشست اختصاصی: نیازمند رندر دینامیک همهٔ ~۳۰ صفحهٔ استاتیک (`connection()` در هر صفحه) و پاسخ به اسکریپت inline سراسری next-themes — با A/B روی FCP (پروژه به FCP حساس است؛ ببینید گزارش FCP قبلی). ۳) بازسازی `graphify-out` روی کامیت جدید. ۴) بررسی `UserCreate.password` (min_length=6 بدون سیاست) برای هم‌راستا کردن با سیاست سراسری. ۵) مهاجرت proxy.ts برای Next 16 (middleware.ts deprecated؛ فعلاً از آن استفاده نمی‌کنیم).

## 🧠 تصمیمات فنی و چرایی
- **چرا CSP با nonce اجرا نشد:** در Next 16، nonce یعنی رندر دینامیکِ هر صفحه؛ ~۳۰ صفحهٔ استاتیک با `output: standalone` و LCP حساس (A/B قبلی inlineCss) دینامیک می‌شدند، و اسکریپت inline سراسری next-themes نیاز به پشتیبانی nonce دارد. با policy فعلی (`script-src 'self' 'unsafe-inline'`) منشأ اسکریپت‌ها محدود است؛ اجرای نصفه‌و‌نیمه ریسک شکستن کل محصول را داشت. طرح کامل در «تسک بعدی» ثبت شد.
- **حذف eager-load به‌جای انتخابی:** روابط `User` تقریباً هرگز سریالایز نمی‌شوند (فقط `Conversation.athlete/coach` در messages خوانده می‌شود که lazy-load سالم است)؛ حذف کلی رفتار API را عوض نمی‌کند و N+1 فقط جایی رخ می‌دهد که واقعاً به رابطه نیاز باشد. اگر بعداً endpoint سنگین پیدا شد، با `selectinload` هدف‌مند برش می‌گردد.
- **توست:** به‌جای جنگ specificity با CSS تزریقی sonner، `theme` رسمی آن پاس داده شد؛ `dir="rtl"` هم ترتیب کلمات فارسی و جای آیکن را اصلاح کرد.
- **`npm audit fix` بدون breaking:** `--force` (zod@4) اجرا نشد؛ ۸ باقی‌مانده مستند و برنامهٔ بسته‌شدن دارد.

## ⚠️ نکات حساس و موانع
- دیتابیس واقعی `backend/gymapp.db` دست‌نخورده؛ راستی‌آزمایی روی `/tmp/lumi_e2e/app.db` بود. سرورهای پس‌زمینه در پایان نشست متوقف شدند.
- کش npm سراسری (`~/.npm`) فایل‌های root-owned دارد (`EPERM`)؛ نصب‌ها با `--cache /tmp/npm-cache-freemilk` اجرا شد. کاربر می‌تواند با `sudo chown -R 501:20 ~/.npm` آن را دائمی کند.
- `next dev` در این محیط با خطای Turbopack «unable to start FSEvent stream» متوقف می‌شود (محدودیت sandbox، نه کد)؛ به‌جای آن `next build` + `next start` استفاده شد.
- Next از 16.3.8 به 16.4.6 و تعدادی وابستگی dev تازه شد (همهٔ تست‌ها سبز).
- ثبت‌نام اکنون «۸ کاراکتر + حرف + رقم» می‌خواهد؛ هر متن/مستند قدیمی که ۶ می‌گوید منسوخ است.
