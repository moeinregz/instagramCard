# Instagram QR Card Platform — Vercel + MongoDB Atlas

این پروژه با Next.js و MongoDB Atlas کار می‌کند. هیچ فایل ZIP نمی‌تواند بدون اجازه و اطلاعات اتصال، خودش یک دیتابیس خصوصی Atlas بسازد یا به حساب شما وصل شود. برای امنیت، یک‌بار Atlas را به Vercel وصل کنید یا رشته اتصال را در Environment Variables قرار دهید؛ پس از آن برنامه به‌صورت خودکار وصل می‌شود.

## روش پیشنهادی: اتصال Atlas به Vercel

1. پروژه را در یک repository خصوصی GitHub قرار دهید و در Vercel از Add New > Project آن را Import کنید.
2. اگر در Vercel Marketplace، Integration مربوط به MongoDB Atlas برای حساب شما موجود است، آن را Connect کنید و دسترسی‌ها را تأیید کنید. اگر متغیر اتصال با نامی غیر از `MONGODB_URI` ساخته شد، همان مقدار را در Vercel با نام `MONGODB_URI` تنظیم کنید.
3. اگر integration در دسترس نبود، در MongoDB Atlas یک cluster و Database User بسازید؛ از Connect > Drivers رشته اتصال Node.js را بگیرید.
4. در Vercel > Project > Settings > Environment Variables این متغیرها را تنظیم کنید:
   - `MONGODB_URI`: رشته اتصال Atlas با username و password دیتابیس
   - `MONGODB_DB`: `insta_cards`
   - `ADMIN_TOKEN`: یک راز تصادفی طولانی و محرمانه (حداقل ۳۲ کاراکتر)
   - `ACTIVATION_CODE_PEPPER`: یک راز تصادفی جداگانه و محرمانه
   - `NEXT_PUBLIC_BASE_URL`: آدرس عمومی سایت، مثل `https://example.ir` بدون اسلش پایانی
5. در Atlas، بخش Network Access را طبق تنظیمات امن و نیازهای استقرار Vercel تنظیم کنید. دسترسی عمومی گسترده را بی‌دلیل دائمی نگذارید.
6. پس از ذخیره متغیرها، پروژه را Redeploy کنید.

## استفاده
- `/` صفحه فعال‌سازی کارت است.
- `/admin` پنل مدیریت و تولید کارت است.
- مسیر QR کارت: `/api/q/CARD-CODE`
- ابتدا ۲ یا ۳ کارت آزمایشی بسازید، فعال‌سازی و اسکن را تست کنید، سپس سراغ تیراژ ۱۰۰۰ عدد بروید.

## امنیت و چاپ
- اطلاعات اتصال Atlas و کلیدهای محرمانه را در سورس کد یا GitHub قرار ندهید.
- کد فعال‌سازی را روی سطح قابل مشاهده کارت یا داخل QR چاپ نکنید؛ داخل بسته‌بندی یا زیر برچسب خراشیدنی قرار دهید.
- خروجی فعلی پنل CSV برای شناسه/کد/لینک و JSON شامل تصاویر QR به صورت Data URL است؛ PDF/ZIP صفحه‌آرایی‌شده مخصوص چاپخانه در این نسخه وجود ندارد.
- پس از چاپ، دامنه و مسیر QR را تغییر ندهید.
- این نسخه هنوز rate limiting و CAPTCHA ندارد؛ پیش از عرضه عمومی بهتر است اضافه شوند.
