# ما دو نفر

**سایت زنده:** https://kimiyabaktash.github.io/love/

برای اجرا [index.html](index.html) را باز کنید یا در ویندوز روی Run-Kimia.bat دوبار کلیک کنید.

| کار | مسیر |
|---|---|
| تغییر یک تب | [tabs](tabs) ← پوشه همان تب ← فایل JS و CSS هم‌نام |
| تغییر صفحه خانه | [home.js](tabs/home/home.js) و [home.css](tabs/home/home.css) |
| تغییر ناوبری | [app.js](app.js) و [core/routes.js](core/routes.js) |
| زیرساخت، اجزای مشترک و ابزارهای ساخت | [core](core) |
| راهنمای توسعه | [docs/STRUCTURE.md](docs/STRUCTURE.md) |

نسخه 1.1.0.115 با ذخیره محلی رمزگذاری‌شده، حافظه آفلاین و اتصال اختیاری Google Drive اجرا می‌شود. [راهنمای راه‌اندازی و مهاجرت](docs/GOOGLE-SETUP.md)

تصاویر سربرگ‌ها و جلدهای آلبوم از فایل‌های WebP محلی با مسیر نسبی بارگذاری می‌شوند؛ اجرای GitHub Pages به Build نیاز ندارد.

تصاویر ثابت با Cache Storage و پیش‌بارگذاری محدود آماده می‌شوند؛ تغییر تب پس از آماده‌سازی تصاویر انجام می‌شود. در صورت نبود پشتیبانی کش، مسیر معمول مرورگر استفاده می‌شود.

شماره نسخه در تنظیمات از appVersion در package.json تولید می‌شود. بعد از تغییر نسخه، npm run build یا npm run version:sync را اجرا کنید و فایل تولیدشده core/version.js را همراه نسخه ثبت کنید.
