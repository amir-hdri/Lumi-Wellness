<!--schema:2.0.0-->
<!--agent:freebuff-->
<!--timestamp:2026-12-01T21:15:00+03:30-->

# 🎯 هدف جاری
قابلیت «انتخاب شعبه» حذف و محصول تک‌شعبه شد (کامیت قبلی)؛ این نشست تغییرات نیمه‌کارهٔ نشست قبل (سقف جلسات فراموش‌شده، تایمر زندهٔ تمرین، مبلغ نهایی، متن پلن بدون سهمیه و رفع قفل‌شدن صفحه پس از Select) بازبینی، تکمیل و راستی‌آزمایی کرد و روی GitHub پوش شد.

## ✅ کارهای انجام‌شده
- **بازبینی تغییرات نشست قبل:** همهٔ دیف‌های کار-در-پیشرفت (سقف `MAX_WORKOUT_HOURS` در بک‌اند، تایمر زندهٔ `admin/desk` و `athlete/checkin`، مبلغ نهایی در پروفایل مدیر، متن «این پلن سهمیه جلسه ندارد» در `/athlete/membership`، انیمیشن خروج `SelectContent`) خوانده شد؛ `tsc --noEmit`، `eslint --max-warnings=0` و `vitest` (۳۵ فایل، ۲۸۵ تست) سبز بودند.
- **تکمیل ۱ — سقف جلسه روی خروج صریح هم اعمال شد:** سقف فقط در sweep اعمال می‌شد؛ یک عضو که بعد از ۷ ساعت با دست/کارت باز می‌گشت `durationMinutes = 420` می‌گرف، در حالی که همان جلسه اگر sweep می‌بست ۲۴۰ ثبت می‌کرد. `_capped_checkout()` در `backend/app/routers/checkins.py` اضافه شد و در هر دو نقطهٔ خروج (`POST /check-ins/check-out` و `PUT /check-ins/{id}/checkout`) خروج به `check_in + MAX_WORKOUT_HOURS` محدود شد. آینهٔ همین رفتار (`cappedCheckout`) در `lib/mock-service.ts` (`checkOut` و `checkOutAt`) اضافه شد. دو تست جدید در `backend/tests/test_checkin_workflow.py`.
- **تکمیل ۲ — رفع باقی‌ماندهٔ «زمان‌های naive UTC به‌جای محلی» در صفحه‌های حضور:** همان باگی که در `athlete/checkin` رفع شده بود، در ۴ جای دیگر باقی بود: `isToday` در `admin/desk` و `admin/checkins` (جلسهٔ ساعت ۰۰:۳۰ محلی به دیروزِ UTC می‌افتاد و از «حاضرین امروز» حذف می‌شد)، مرتب‌سازی همان لیست‌ها، ساعت‌های جدول `athlete/history/page.tsx` و `formatClock` در `athlete/history/HistoryDetails.tsx`. همه به `parseApiDate` منتقل شدند.
- **بررسی‌ها:** `backend` → **۲۳۶ passed, 4 xfailed** (۷ تست جدید workflow شامل دو تست سقف خروج صریح)؛ `vitest` → ۳۵ فایل، **۲۸۵ تست** سبز؛ `tsc --noEmit` و `eslint --max-warnings=0` با کد خروج ۰.
- **راستی‌آزمایی مرورگری این نشست انجام نشد** (فقط تست‌های خودکار؛ مرورگر زنده در نشست قبلی بود) — در «نکات حساس» ثبت شد.

## 📁 فایل‌های تغییریافته
- `backend/app/config.py` (`MAX_WORKOUT_HOURS=4`)، `backend/app/routers/checkins.py` (`close_stale_sessions` + `_capped_checkout`)
- `backend/tests/test_checkin_workflow.py` (جدید)، `backend/tests/test_attendance_timezones.py`، `backend/tests/conftest.py` (فیکسچر `max_workout_hours`)
- `apps/web/src/components/ui/Select.tsx` (انیمیشن خروج)
- `apps/web/src/lib/utils.ts` + `utils.test.ts` (`formatElapsedClock`، `formatWorkoutMinutes`)
- `apps/web/src/lib/mock-service.ts` (سweep + سقف خروج)
- `apps/web/src/app/admin/desk/page.tsx`، `apps/web/src/app/admin/checkins/page.tsx`، `apps/web/src/app/admin/members/[id]/page.tsx`
- `apps/web/src/app/athlete/checkin/page.tsx`، `apps/web/src/app/athlete/membership/page.tsx`، `apps/web/src/app/athlete/history/page.tsx`، `apps/web/src/app/athlete/history/HistoryDetails.tsx`
- `.context/STATE.md`، `.context/SESSION_LOG.md`

## 🎯 تسک دقیق بعدی
۱) راستی‌آزمایی مرورگری سقف جلسه و تایمر زنده (چک‌این → ۴ ساعت → ورود بعدی بدون خطا؛ تایمر `admin/desk` هر ثانیه). ۲) گروه‌بندی روزِ تقویم (`calendar-utils.ts` و `capsule-chart-data.ts` هنوز `new Date(checkInTime)` می‌خوانند؛ جلسهٔ ۰۰:۳۰ محلی روی روز قبل می‌افتد). ۳) باقی‌مانده‌های P2: CSP با nonce، حذف `lazy="selectin"`، observability، حذف `zustand`. ۴) ۲۹ آسیب‌پذیری وابستگی گزارش‌شدهٔ GitHub (۳ critical).

## 🧠 تصمیمات فنی و چرایی
- **سقف روی خروج صریح:** بدون این، «سقف جلسه» بسته به مسیر بستن، دو مدت متفاوت برای یک رکورد ثبت می‌کرد؛ sweep و خروج دستی حالا هر دو روی `check_in + cap` همگرا می‌شوند.
- **`parseApiDate` در فیلتر/مرتب‌سازی روز:** بک‌اند UTC-naive ذخیره می‌کند؛ خواندن به‌عنوان محلی، جلسات ابتدای روز محلی را به دیروز می‌برد و در صفحه‌های «حضور امروز» گم می‌کرد. فقط نمایش‌ها اصلاح شد؛ مدل داده و API دست‌نخورده ماند.
- **قفل همگام‌سازی:** نشست قبلی («buffy») قفل `.context/LOCK` را رها نکرده بود؛ قفل کهنه با `start freebuff` بازتملک شد.
- **`graphify-out/*` و `.serena/*` و `next-env.d.ts` همچنان خارج از کامیت** (طبق تصمیم نشست‌های قبلی).

## ⚠️ نکات حساس و موانع
- راستی‌آزمایی مرورگری این نشست انجام نشد؛ اعتبارسنجی با تست‌های خودکار (بک‌اند/فرانت) و بازخوانی دقیق کد انجام شده است.
- سرویس‌های زنده از نشست قبلی ممکن است هنوز بالا باشند (بک‌اند `127.0.0.1:8000`، فرانت `127.0.0.1:3000`)؛ کد بک‌اند این نشست تغییر کرده و سروِسuvicorn بدون reload قدیمی است — برای تست مرورگری باید ری‌استارت شود.
- دیتابیس آزمون `/tmp/lumi_e2e/app.db`؛ `backend/gymapp.db` دست‌نخورده. تصاویر `.context/*.png` کامیت نمی‌شوند.
- GitHub پس از پوش قبلی ۲۹ آسیب‌پذیری وابستگی (۳ critical) گزارش کرده که رسیدگی‌نشده باقی است.
