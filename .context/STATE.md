<!--schema:2.0.0-->
<!--agent:buffy-->
<!--timestamp:2026-12-04T02:30:00+03:30-->

# 🎯 هدف جاری
بازبینی کاملِ فول‌استک (همهٔ کامپوننت‌ها و قابلیت‌ها) برای یافتن شکاف و باگ، و سپس پالایش نهایی و دیباگ — با حفظ تصمیمات قبلی (Preserve & Justify) و بدون تغییر مدل داده یا دیتابیس واقعی.

## ✅ کارهای انجام‌شده
- **پایهٔ راستی‌آزمایی:** `pytest` → ۲۳۶ passed + ۴ xfailed؛ `vitest` → ۳۵ فایل/۲۸۷ تست؛ `tsc --noEmit`، `eslint --max-warnings=0` و `next build` صفر. md5 دیتابیس واقعی `backend/gymapp.db` قبل/بعد آزمون یکسان ماند.
- **هم‌راستایی قرارداد API:** همهٔ ۶۸ مسیر FastAPI از `openapi()` استخراج و با `apps/web/src/lib/api-client.ts` مقایسه شد؛ هیچ متد یا مسیری که فرانت صدا می‌زند روی سرور وجود نداشته باشد پیدا نشد (برعکسش هم: `POST /memberships/{id}/deduct` و aliasهای PATCH/POST برای read-all عمداً legacy مانده‌اند).
- **باگ naive-UTC در `formatRelativeTime`:** رشته‌های بدون offset را با `new Date` می‌خواند (وقتی در سراسر پروژه `parseApiDate` قاعده است). یعنی «۳ ساعت پیش» برای پیامی که همین حالا رسیده — در هر منطقهٔ زمانی شرق UTC. اکنون `parseApiDate`؛ یک تست رگرسیون مستقل از TZ اضافه شد. `calculateDaysRemaining` هم به همان قاعده منتقل شد.
- **enumهای انگلیسی در UI:** صفحهٔ رسید پرداخت ورزشکار `{p.method}` و `{p.status}` خام چاپ می‌کرد («card»، «pending»)؛ اکنون از نقشه‌های مشترک `paymentMethodLabels`/`paymentStatusLabels`. وضعیت اشتراک در `/athlete/membership` هم به `membershipStatusConfig` وصل شد (قبلاً برای غیرفعال‌ها «frozen/expired» انگلیسی بود).
- **باگ Badge خالی در `/admin/payments`:** نقشهٔ محلی روش پرداخت `online` را نداشت (seed دقیقاً همین را می‌نویسد) ⇒ نشان روش پرداخت برای پرداخت‌های آنلاین خالی و بی‌رنگ بود. نقشهٔ محلی با `PAYMENT_METHOD` مشترک جایگزین شد و `online` به نقشهٔ variantها اضافه شد.
- **رفتار اشتباه مخاطب اطلاع‌رسانی:** چیپ «اشتراک‌های در حال انقضا» در پنل مدیر `role=athlete` می‌فرستاد، یعنی برای **همهٔ ورزشکاران**؛ هیچ فیلتری روی تاریخ پایان روی سرور نبود. اکنون `expiring_days` (۱ تا ۳۶۵) به `NotificationBroadcast` و `POST /notifications/broadcast` اضافه شد و عضویت‌های `active` با `end_date` داخل بازه را هدف می‌گیرد؛ UI برای این چیپ ۳۰ روز می‌فرستد، `mock-service` هم آینه شد، و تست `test_notification_broadcast_expiring_audience_only_reaches_ending_terms` رفتار را قفل می‌کند.
- **بیدِ نسبت‌های عددی (همان باگ «۳ / ۱۰» که قبلاً در عضویت رفع شده بود):** چهار صفحهٔ دیگر هنوز `{current}/{target}` داشتند (داشبورد ورزشکار، برنامهٔ ورزشکار، پروفایل عضو در پنل مدیر، پروفایل شاگرد در پنل مربی) و `athlete/goals` هم در subtitle با `/` می‌ساخت؛ همه به «از» تغییر کردند.
- **پیام‌های خطای خام انگلیسی:** ۹ نقطه `(e as Error)?.message` یا helper محلی داشتند (میز پذیرش، چک‌این/اعلان/آمادگی ورزشکار، ثبت پرداخت و تمدید اشتراک) که متن axios یا متن انگلیسی بک‌اند («Member already checked in») را به کاربر نشان می‌داد؛ همه به `apiErrorMessage` منتقل شدند. در میز پذیرش fallback حالا وضعیت «ورود از قبل باز است» را هم توضیح می‌دهد.
- **اسپم درخواست در میز پذیرش:** پیش‌نمایش عضو با هر کاراکتر کد (۳۶ کاراکتر UUID) یک `GET /users/{id}` می‌فرستاد ⇒ ۳۶ درخواست/۴۰۴ برای یک کد. Debounce 300ms با cleanup اضافه شد و کارت پیش‌نمایش تا رسیدن پاسخ همان کد نمایش داده نمی‌شود (بدون کارت کهنه).
- **حالت‌های خالی/خطا:** بخش «اعلان‌های دریافتی» پنل مدیر EmptyState نداشت و خطا هم دکمهٔ تلاش دوباره نمی‌داد؛ هر دو اضافه شد. تب‌های اهداف/پرداخت‌های پروفایل عضو هم پیام «ثبت نشده» گرفتند.
- **فرم پرداخت ورزشکار:** پس از ثبت موفق، مبلغ و state دست‌نخورده می‌ماند و دکمهٔ دوم می‌توانست همان پرداخت را دوباره ثبت کند؛ اکنون فرم به مقدار پیش‌فرض برمی‌گردد.
- **راستی‌آزمایی پایانی:** `pytest tests -q` → **۲۳۷ passed, 4 xfailed**؛ `vitest` → ۳۵ فایل/ **۲۸۸ تست**؛ `tsc`، `eslint --max-warnings=0` و `next build` با کد خروجی ۰؛ md5 `backend/gymapp.db` بدون تغییر.

## 📁 فایل‌های تغییریافته
- `backend/app/schemas.py`، `backend/app/routers/notifications.py`، `backend/tests/test_contract_v2.py`
- `apps/web/src/lib/{utils.ts,utils.test.ts,api-client.ts,mock-service.ts}`، `apps/web/src/hooks/use-api.ts`
- `apps/web/src/app/athlete/{page.tsx,membership/page.tsx,membership/payments/[id]/page.tsx,checkin/page.tsx,notifications/page.tsx,programs/[id]/page.tsx}`، `apps/web/src/app/athlete/_components/ReadinessWidget.tsx`، `apps/web/src/app/coach/athletes/[id]/page.tsx`
- `apps/web/src/app/admin/{checkins/page.tsx,desk/page.tsx,members/[id]/page.tsx,notifications/page.tsx,payments/page.tsx}`
- `.context/STATE.md`، `.context/SESSION_LOG.md`

## 🎯 تسک دقیق بعدی
۱) مهاجرت `zod` به v4 (تنها آسیب‌پذیری high باقی‌مانده؛ `npm audit` = ۸ مورد: ۱ high + ۷ moderate از زنجیرهٔ typescript-eslint). ۲) توکن‌ها در localStorage → httpOnly cookie با CSRF (XSS/CSP). ۳) CSP با nonce (نیازمند داینامیک‌کردن صفحات استاتیک + اسکریپت inline next-themes). ۴) کنترل تاریخ جلالی به‌جای input بومی میلادی. ۵) بازبینی مرورگری پنل مربی/مدیر برای موارد ظاهری باقی‌مانده (فضای سرصفحهٔ اعلان‌ها، bidi «شعبه: Lumi Wellness»). ۶) بازسازی `graphify-out` روی کامیت جدید.

## 🧠 تصمیمات فنی و چرایی
- **`parseApiDate` به‌جای `new Date` در همهٔ ورودی‌های API:** بک‌اند naive UTC ذخیره می‌کند؛ هر خوانش مستقیم، شیفت منطقهٔ زمانی می‌دهد. `formatRelativeTime` تنها بازمانده بود.
- **«از» به‌جای اسلش در نسبت‌ها:** الگوریتم bidi در پاراگراف RTL جفت «عدد / عدد» را جابه‌جا می‌کند («۰ / ۲۰» → «۲۰ / ۰»)؛ «از» یک کلمهٔ RTL است و ترتیب را قفل می‌کند.
- **فیلتر انقضا روی سرور، نه کلاینت:** مخاطب در UI یک قرارداد است؛ اگر سرور آن را نادیده بگیرد، مدیر به گروه کوچک پیام می‌دهد و همه دریافت می‌کنند. دامنهٔ ۱..۳۶۵ جلوگیری از درخواست بی‌معناست.
- **یک نقشهٔ برچسب مشترک به‌جای نقشهٔ محلی:** نقشهٔ محلی `methodLabels` در پنل پرداخت‌ها از قلم افتاده بود؛ تکرار نقشه = همان باگ دوباره. نقشهٔ مشترک `admin-data.PAYMENT_METHOD` منبع یگانه شد (اصل Preserve & Justify: رفتار و ظاهر ثابت، فقط منبع یکی شد).
- **`apiErrorMessage` برای همهٔ toastهای خطا:** منطق آن از قبل وجود داشت (فارسی‌بودن پاکت، ترجمهٔ 409 ایمیل، رد کردن عبارت‌های ابزاری axios)؛ پراکندگی helperهای محلی همان منطق را دور می‌زد.
- **اسم فیلد جدید `expiring_days`:** با alias camelCase در `BaseSchema` به `expiringDays` نگاشت می‌شود و با بقیهٔ API یکدست است.

## ⚠️ نکات حساس و موانع
- راستی‌آزمایی مرورگری این نشست انجام نشد؛ تغییرات UI با typecheck/build/تست واحد تأیید شده‌اند، نه با کلیک واقعی. برای تأیید چشمی: `/athlete/membership`، `/athlete/membership/payments/{id}`، `/admin/payments`، `/admin/notifications`، `/admin/desk`.
- `next dev` در این محیط با Turbopack خطای FSEvent می‌دهد؛ فقط `next build` استفاده شد.
- `graphify-out/*`، `.serena/*` و `.context/*.png` عمداً در کامیت این نشست نیامدند (تولیدشده/خارج از محدوده).
- مبلغ‌ها هنوز در چند فرم به‌صورت رشتهٔ خام با `Number()` خوانده می‌شوند؛ ورودی با ارقام فارسی در فرم پرداخت ورزشکار پذیرفته نمی‌شود (پیشنهاد: نرمال‌سازی ارقام).
