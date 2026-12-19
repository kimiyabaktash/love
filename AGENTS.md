# AGENTS.md — Us project rules

## انتشار خصوصی

تغییرات فقط به شاخه انتخاب‌شده در مخزن خصوصی ilia55555/kimia-love پوش می‌شوند. انتقال خودکار به مخزن عمومی ممنوع است. برای هر انتشار عمومی، دستور مستقیم و جداگانه کاربر برای همان انتشار لازم است.

## انتشار تغییرات و سهمیه Netlify — قانون اجباری یک Commit و یک Push

- واحد انتشار، کل درخواست کاربر است، نه هر فایل، تب، زیروظیفه، مرحله داخلی یا دور اصلاح. برای هر درخواست دارای تغییرات، ابتدا تمام تغییرات را محلی یا در محیط staging آماده کنید، همه بررسی‌ها و تست‌های لازم را اجرا کنید، diff نهایی و شاخه مقصد را کنترل کنید و فقط در پایان، دقیقاً یک کامیت شامل همه فایل‌های مرتبط و یک Push به شاخه مقصد انجام دهید. اگر تغییری لازم نیست، هیچ Commit یا Push انجام ندهید.
- Commit یا Push میانی، انتشار فایل‌به‌فایل، Push برای گزارش پیشرفت، Push آزمایشی و Push جداگانه برای نسخه، مستندات یا رفع خطاهای همان درخواست ممنوع است. تغییرات نسخه و مستندات موردنیاز نیز باید در همان کامیت نهایی باشند. هیچ مرحله داخلی مجوز انتشار مستقل نیست؛ استثنا فقط با درخواست صریح کاربر برای انتشار جداگانه است.
- هنگام استفاده از GitHub API، همه فایل‌ها را در یک Git tree جمع کنید، یک commit با والد HEAD فعلی بسازید و فقط یک بار ref شاخه مقصد را به‌روزرسانی کنید. برای تغییر چند فایل از فراخوانی جداگانه Contents API برای هر فایل استفاده نکنید، زیرا هر فراخوانی ممکن است یک کامیت و رویداد انتشار مستقل ایجاد کند. اگر ابزار موجود انتشار اتمی را پشتیبانی نمی‌کند، هیچ تغییر جزئی روی شاخه منتشر نکنید؛ مانع را گزارش کنید و تغییرات را در صورت امکان محلی نگه دارید.
- در صورت خطا یا پاسخ نامشخص Push/API، پیش از هر تلاش مجدد HEAD شاخه مقصد را بررسی کنید تا کامیت تکراری یا انتشار دوم ایجاد نشود. از force-push استفاده نکنید و در صورت تغییر همزمان شاخه، بدون بازنویسی تاریخچه، مانع را گزارش کنید.
- برای تغییرات صرفاً مستنداتی، قوانین یا سایر تغییرات بدون نیاز به انتشار سایت، عبارت `[skip netlify]` را در پیام همان کامیت قرار دهید. برای هر درخواست حداکثر یک دیپلوی لازم مجاز است؛ دیپلوی دستی یا Build hook اضافی برای همان درخواست ممنوع است مگر با درخواست صریح کاربر.
- در گزارش نهایی، شاخه مقصد، SHA کامیت و تعداد واقعی Commit و Push انجام‌شده را اعلام کنید؛ وضعیت Netlify را فقط در صورت تأیید گزارش کنید.

## Mandatory rules
1. Never create a new Git branch unless Kimia explicitly asks for it; work on the explicitly selected branch. For this rewrite use `no-spaghetti` only.
2. Preserve existing user data and files. Never delete or overwrite user content without explicit approval.
3. Keep this source repository private until a clean public release has been prepared. Earlier history contained personal names; do not expose that history.
4. Never commit personal information, photos, videos, memories, financial data, Gmail passwords, OAuth client secrets, access tokens, refresh tokens, private keys, or real user exports.
5. The app is publicly installable, but each couple must use its own dedicated shared Gmail account. Never use one universal Gmail for all couples.
6. Both partners intentionally sign in with the same dedicated couple Gmail on their own devices. Never store the Gmail password in the app or repository.
7. Never claim that a profile selector is authentication. Partner 1 / Partner 2 labels are local authorship labels only.
8. Never create public or anyone-with-link Drive permissions for couple content.
9. Use only the narrow Google Drive `drive.file` scope unless a broader scope is explicitly approved and justified.
10. Do not claim Google OAuth or Drive sync works until tested with the same dedicated Gmail on Android and iPhone.
11. Keep the app offline-first. Core reading and entry creation must work without a network connection.
12. Do not silently overwrite concurrent edits. Preserve both versions or ask users to resolve the conflict.
13. Never store OAuth tokens in Git or plaintext persistent browser storage. Keep access tokens in memory.
14. Keep an independent export/backup path.
15. GitHub Pages on GitHub Free requires a public repository. Do not switch this repo to public because its history contains personal names. Prepare a clean public release repository or use an eligible paid plan.
16. Do not claim the app is production-ready while media uploads, robust conflict resolution, security review, and cross-device testing are unfinished.

## Product requirements
- Product name: Us | ما دو نفر.
- Persian-first RTL interface with English text support.
- Pink, lavender, blue, and white palette.
- Android/iPhone installable PWA.
- One dedicated shared Gmail and one Google Drive per couple.
- Local profiles for two partners (labels, not secure identity).
- Modules: mood check-in/stickers, photo/video albums, memories/timeline, shared playlist links, dreams/goals, important dates, shared expense ledger, notifications, settings and backup.

## Engineering
- The app code uses only HTML, CSS and plain JavaScript with browser APIs. TypeScript, JSX/TSX, React, Vue, Angular, Svelte, other UI frameworks, CSS preprocessors and transpilers are forbidden in this branch; the TypeScript reference lives on `kimia` only. Build and test tooling also stays JavaScript and must not add a new language to the app. Libraries are permitted only when they meaningfully simplify a difficult task and pass the library rules below.
- Keep UI, local storage, Google authorization, and cloud sync modules separate.
- Validate all user input and media uploads; handle storage quota errors.
- Use stable IDs and timestamps for every shared record.
- Store dates in ISO 8601 and display them in the user's locale.
- Do not put real personal data in demo fixtures.
- Run `npm test` and `npm run build` before publishing.
- Document unfinished integrations honestly.

## Versioning (mandatory)
- The application release version must always use exactly four numeric components: `MAJOR.MINOR.PATCH.BUILD` (for example, `1.0.1.0`). Never use a three-part or two-part app version.
- For every release, update `appVersion` in `package.json`, the version in `README.md`, and `docs/VERSIONING.md` release history together.
- لینک سایت زنده (https://kimiyabaktash.github.io/love/) همیشه همان اول `README.md`، زیر عنوان، بماند و حذف یا جابه‌جا نشود.
- Keep `package.json`'s standard npm `version` field valid SemVer with three components (for example, `1.0.1`); npm does not accept the four-part app version there. The four-part app version is authoritative for the product.
- Increment only the component appropriate to the change and reset all components to its right to zero. Keep all four components numeric.

## قواعد بازسازی در شاخه no-spaghetti

نسخه جدید در `tabs/` و `core/` توسعه می‌یابد. نسخه قدیمی مرجع رفتار است. به داده یا کش نسخه اصلی دست نزنید. انتشار مستقل از توسعه است.

### قانون ضد اسپاگتی و زبان‌های مجاز

- کد اجرایی اپ فقط با **HTML و CSS و JavaScript ساده** نوشته می‌شود. استفاده از TypeScript و JSX/TSX و React و Vue و Angular و Svelte و هر فریم‌ورک یا زبان دیگری، و نیز پیش‌پردازنده‌های CSS و ترنسپایلرها، در این شاخه ممنوع است؛ استثنا فقط با دستور صریح کیمیا.
- کد نباید اسپاگتی شود: هر فایل یک مسئولیت روشن و هر تابع یک کار مشخص داشته باشد. فایل یا تابع غول‌پیکر تازه ساخته نشود و هنگام دست‌کاری یک فایل بزرگ، بخش مرتبط همان‌جا به ماژول جدا و کوچک منتقل شود.
- منطق، نما، استایل، داده و همگام‌سازی با هم قاطی نشوند. CSS هر بخش محدود به همان بخش بماند؛ قانون تکراری، مرده یا override روی override ممنوع است و باید حذف یا در جای درستش ادغام شود.
- وابستگی‌ها یک‌طرفه و روشن باشند؛ چرخه‌ی وابستگی، متغیر سراسری تازه و فایل وضعیت مشترک برای کل اپ ممنوع است.
- تکرار کد ممنوع است؛ بخش واقعاً مشترک به `core/components/` یا `core/lib/` می‌رود، ولی انتزاع بی‌مصرف و پیچیدگی بی‌دلیل هم ساخته نمی‌شود.
- نام‌ها روشن باشند و کد مرده، کد کامنت‌شده و وصله‌ی موقت بدون توضیح باقی نماند. هر تغییر کوچک، خوانا و قابل تست باشد.
- پیش از هر انتشار بررسی شود که تغییر، اسپاگتی را بیشتر نکرده باشد؛ اگر کرده بود، مرتب‌سازی همان بخش در همان درخواست انجام شود و انتشار با کد درهم انجام نشود.

### انتخاب کتابخانه

استفاده از کتابخانه برای قابلیت‌های دشوار یا پرهزینه مجاز است. پیش از افزودن وابستگی، دلیل انتخاب، هزینه بارگذاری، مجوز، نگهداری، حریم خصوصی و سازگاری آفلاین را بررسی کنید. نسخه مشخص و بارگذاری محدود به بخش مصرف‌کننده را ترجیح دهید. منطق داده را از API کتابخانه مستقل نگه دارید.

### مرز مسئولیت‌ها

- `index.html` و `app.js` فقط پوسته، هدر، ناوبری و چرخه عمر نما را مدیریت می‌کنند.
- `core/routes.js` شناسه‌های ثابت و بارگذاری تنبل را نگه می‌دارد. نمای هر تب در `<name>.js` و منطق آن در ماژول‌های مستقل همان پوشه قرار می‌گیرد. هنگام خروج، درخواست، زمان‌سنج و شنونده را با سیگنال لغو کنید.
- `core/data.js` نقطه تزریق و اعتبارسنجی منبع داده است. قراردادهای اختصاصی را در پوشه همان تب تعریف کنید. از ساخت یک فایل وضعیت مشترک برای کل برنامه خودداری کنید.
- `tabs/<name>/` شامل نما، منطق مستقل، قرارداد داده و CSS محدود به همان بخش است. وارد کردن کد خصوصی تب دیگر ممنوع است. خانه خلاصه داده‌ها را از قراردادها می‌خواند.
- `core/styles/` برای متغیرهای طراحی و قواعد عمومی است. هنگام نیاز `core/components/` برای اجزای مشترک، `core/lib/` برای توابع خالص و `core/services/` برای ذخیره محلی، اتصال، همگام‌سازی و پشتیبان ایجاد می‌شوند.

### شرط پذیرش تک‌تک بخش‌ها

این قواعد شامل خانه، آسمان، حال دل، خاطرات، سرگرمی، رؤیاها، هدیه‌ها، موسیقی، تقویم، حساب مشترک، نامه‌ها، تازه‌ها و تنظیمات است.

1. پیش از پیاده‌سازی هر قابلیت، مالک داده، نوع فیلدها، مقادیر خالی، عملیات خواندن و نوشتن، دامنه اشتراک، نسخه طرح و روش مهاجرت را مشخص کنید. نمونه معتبر و نامعتبر را تست کنید.
2. فعلاً از منبع حافظه‌ای قابل جایگزینی استفاده و موقتی بودن تغییرات را به کاربر اعلام کنید. نما نباید مستقیماً به Drive، شبکه، IndexedDB یا localStorage وابسته باشد.
3. برای هر رکورد پایدار شناسه ثابت، شناسه زوج و نویسنده، زمان ایجاد و تغییر UTC، نسخه و نشان حذف تعریف کنید. تاریخ تقویمی و منطقه زمانی را جداگانه نگه دارید. ویرایش آفلاین، تلاش مجدد بدون تکرار، حذف و تعارض همزمان را پوشش دهید.
4. هیچ بخش دارای داده کاربر از اتصال، پشتیبان مستقل و بازیابی جا نماند. برای هر نوع داده، ثبت در فهرست همگام‌سازی و پشتیبان یا دلیل محلی/محاسباتی بودن لازم است. تنظیمات محلی قابل انتقال را هم در خروجی لحاظ کنید. اسرار، توکن‌ها و کش را کنار بگذارید.
5. پیوست‌ها و ارجاع‌های بین بخش‌ها را همراه فهرست نسخه‌دار و کنترل صحت صادر کنید. پیش از بازیابی، نسخه، سلامت فایل‌ها و روابط را بررسی کنید. ابتدا پیش‌نمایش و نسخه امن قبلی تهیه کنید و امکان بازگشت در صورت شکست بدهید.
6. تا آزمون رفت‌وبرگشت خروجی روی دستگاه خالی، شمارش و مقایسه رکوردها و رسانه‌ها، قطع شبکه، تعارض دو دستگاه، نسخه قدیمی و فایل خراب، یکپارچه‌سازی را کامل اعلام نکنید.

### الزام تطابق پیکسلی با نسخه اصلی

- مرجع قطعی ظاهر همه صفحات، حالت‌ها، تم‌ها و اندازه‌ها، خروجی نسخه اصلی React/TypeScript شاخه kimia است. مبنای فعلی 1.0.361.0 است. هیچ بازطراحی، ساده‌سازی یا تغییر سلیقه‌ای مجاز نیست. اختلاف مجاز حتی یک پیکسل هم نیست.
- ساختار DOM، ترتیب اعمال CSS، فونت‌ها، اندازه و فاصله‌ها، سایه‌ها، آیکون‌ها، تصاویر، انیمیشن‌ها، نقاط شکست و موقعیت عناصر را از مرجع حفظ کنید. قواعد کلی طراحی پایین مجوز تغییر ظاهر مرجع نیستند.
- برای پذیرش، تصاویر مرجع و بازسازی را با مرورگر، سیستم، فونت، مقیاس، نسبت پیکسل، ابعاد، تم، زبان، داده، ساعت و لحظه انیمیشن یکسان مقایسه کنید. معیار قبولی صفر پیکسل متفاوت با آستانه صفر است. نتیجه را برای هر وضعیت و عرض ثبت کنید. تا قبل از مقایسه موفق، تطابق را تأیید نکنید.

### تجربه کاربری موبایل و دسکتاپ

- ابتدا فارسی راست‌به‌چپ، متن ترکیبی و اعداد را بررسی کنید. از ویژگی‌های منطقی CSS استفاده کنید. متن بلند و بزرگ‌نمایی ۲۰۰٪ نباید باعث قطع محتوا شود.
- در عرض‌های ۳۲۰، ۳۹۰، ۷۶۸ و ۱۴۴۰ پیکسل تست کنید. موبایل تک‌ستونه، دسکتاپ با عرض خوانا و ستون‌های متناسب باشد. اسکرول افقی ناخواسته، پوشاندن محتوا با منو یا صفحه‌کلید و وابستگی به hover مجاز نیست.
- سطح لمس حداقل ۴۴ در ۴۴ پیکسل، حاشیه امن نمایشگر، کنتراست متن عادی حداقل ۴٫۵ به ۱، فوکوس قابل مشاهده، نام دسترس‌پذیر و پشتیبانی از صفحه‌کلید و کاهش حرکت الزامی است.
- حالت خالی، بارگذاری، خطا، تلاش مجدد و آفلاین را روشن نشان دهید. بازگشت مرورگر، باز کردن مکرر تب، لغو درخواست قبلی و حفظ ورودی را بررسی کنید.
- برای هر تغییر، تست منطق و قراردادها را اجرا و وضعیت تست بصری موبایل و دسکتاپ را جداگانه گزارش کنید. آزمون شبیه‌سازی‌شده جای تست دستگاه واقعی را نمی‌گیرد.
