<!--schema:2.0.0-->
<!--agent:antigravity-->
<!--timestamp:2026-11-25T18:44:00+03:30-->

# 🎯 هدف جاری
بررسی و رفع علت خطای `409 Conflict` هنگام ثبت کاربر (`POST /api/v1/users`) و بررسی سلامت سرور تولید (`87.107.109.185`).

## ✅ کارهای انجام‌شده
- **بررسی لاگ ها و سلامت سرور (`87.107.109.185`):**
  - تایید سلامت کانتینرهای `lumi_backend` (پورت `8000`، پاسخ `200 OK` از `/ready`) و `lumi_web` (پورت `3000`، پاسخ `200 OK`)؛ مصرف منابع: دیسک `48%` (`30G` آزاد) و رم آزاد/در دسترس `6.5Gi`.
  - شناسایی ریشه خطای `409` در لاگ های `lumi_backend`: درخواست های `POST /api/v1/users` پس از ثبت یک کاربر موفق، به دلیل تکراری بودن ایمیل (`Email already registered`) با کد `409 Conflict` رد می شدند.
- **اصلاح نمایش خطای `409` در فرانت اند (`apps/web/src/components/auth/auth-helpers.ts`, `apps/web/src/app/coach/athletes/new/page.tsx`):**
  - رفع باگ `apiErrorMessage` که پیام انگلیسی `Email already registered` را رد کرده و متن خام اکسیوس (`Request failed with status code 409`) را نمایش می داد؛ اکنون این خطا به «این ایمیل قبلاً ثبت شده است» ترجمه می شود و هیچ خطای خام HTTP به کاربر نمایش داده نمی شود.
  - استفاده از `apiErrorMessage` در صفحه ثبت شاگرد جدید مربی (`coach/athletes/new/page.tsx`).
  - افزودن 3 تست واحد جدید در `apps/web/src/components/auth/auth-helpers.test.ts`.
- **یکسان سازی بررسی یکتایی ایمیل در بک اند (`backend/app/routers/users.py`, `backend/app/routers/auth.py`):**
  - غیرحساس کردن بررسی تکراری بودن ایمیل نسبت به حروف بزرگ و کوچک (`func.lower(User.email)`) در `create_user`، `update_user` و `register` هم راستا با منطق `login`.
- **راستی آزمایی:**
  - `npx tsc --noEmit`: بدون خطا.
  - `npx vitest run`: `34` فایل تست و `258` تست واحد همگی پاس شدند.
  - `PYTHONPATH=. ./venv/bin/python -m pytest -q`: `214 passed, 4 xfailed`.
  - به روزرسانی گراف دانش پروژه (`graphify update .`).

## 📁 فایل‌های تغییریافته
- `apps/web/src/components/auth/auth-helpers.ts`
- `apps/web/src/components/auth/auth-helpers.test.ts`
- `apps/web/src/app/coach/athletes/new/page.tsx`
- `backend/app/routers/users.py`
- `backend/app/routers/auth.py`
- `.context/STATE.md`
- `.context/SESSION_LOG.md`

## 🎯 تسک دقیق بعدی
1. در صورت تایید کاربر، ثبت کامیت اتمیک، `git push origin main` و استقرار نسخه جدید روی سرور `87.107.109.185`.

## 🧠 تصمیمات فنی و چرایی
- نمایش `Request failed with status code 409` باعث سردرگمی کاربر و تلاش مجدد مکرر برای ثبت ایمیل تکراری می شد؛ ترجمه دقیق پیام به فارسی در `apiErrorMessage` و جلوگیری از نشت متن خطای خام اکسیوس این مشکل را برطرف می کند.
- با توجه به اینکه ورود (`login`) با ایمیل به صورت case-insensitive است، بررسی یکتایی ایمیل در ثبت نام و ایجاد کاربر نیز باید با `func.lower` انجام شود.

## ⚠️ نکات حساس و موانع
- تغییرات روی ماشین محلی اعمال و تست شده اند و هنوز به مخزن گیت هاب یا سرور `87.107.109.185` پوش/دیپلوی نشده اند.
