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


## رفتار فعال‌سازی (نسخه به‌روزشده)
- شناسه کارت‌ها به صورت `CARD-00001` است.
- اولین اسکن QR کارت غیرفعال، صفحه فعال‌سازی را باز می‌کند و یک کد ۶ رقمی یک‌بارمصرف در نشست امن مرورگر صادر می‌شود؛ اعتبار آن ۵ دقیقه است. مشتری لازم نیست کد را دستی تایپ کند. اگر زمان تمام شد، QR را دوباره اسکن کند.
- پس از فعال شدن کارت، اسکن‌های بعدی مستقیم به پیج اینستاگرام ثبت‌شده هدایت می‌شوند.
- در فرم، فقط آیدی اینستاگرام وارد می‌شود؛ `@regzly` و `regzly` هر دو به `https://instagram.com/regzly` تبدیل می‌شوند.
- در این مدل، کارت غیرفعال تا زمان فعال‌سازی به هر اسکن جدید یک کد موقت تازه می‌دهد؛ برای جلوگیری از سوءاستفاده، قبل از فروش انبوه حتماً محدودیت نرخ درخواست و CAPTCHA اضافه و جریان را آزمایش کنید.

## خروجی چاپ دسته‌ای
در پنل `/admin` تعداد کارت‌ها را بسازید، سپس از «دانلود PDF آماده چاپ» برای PDF چندصفحه‌ای (هر صفحه ۲۰×۲۰ سانتی‌متر، یک QR اختصاصی) استفاده کنید. «دانلود فایل‌های لایه‌باز SVG (ZIP)» شامل یک SVG برای هر کارت است که تصویر اصلی و QR جداگانه قابل تعویض‌اند. فایل چاپی از `public/print-card-template.png` استفاده می‌کند؛ فایل صحنه روی شیشه برای پیش‌نمایش سایت در `public/instagram-card.webp` باقی می‌ماند. قبل از چاپ سری کامل، حتماً یک نمونه را در ابعاد واقعی چاپ و اسکن کنید.

## Visual refresh (December 2026)

The landing page visual system was refreshed while preserving the existing Next.js routes, activation flow, API endpoints, product image, and admin functionality.

- Replaced the previous muted/competing colors with a consistent warm-ivory, deep-navy, teal, and coral palette.
- Added matching dark-mode tokens and retained the theme preference toggle.
- Tightened desktop hero spacing and reduced the product image footprint so the three-step section stays close to the hero.
- Kept the two feature cards and single primary call to action.
- Reworked mobile spacing and stacking for the hero, product image, and three steps.
- Updated activation form surfaces to follow the same palette.

Run `npm install`, then `npm run build` to validate/build in your deployment environment.
