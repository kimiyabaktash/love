# اتصال به Google Drive بدون OAuth

یک بار، با جیمیل مشترک (هر جیمیلی):

1. به script.google.com برو و **New project** بزن.
2. محتوای `Code.gs` همین پوشه را جایگزین کد پیش‌فرض کن.
3. مقدار `SECRET_KEY` را به یک رمز طولانی و تصادفی تغییر بده و ذخیره کن.
4. **Deploy ← New deployment ← Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. دکمه Deploy را بزن و اجازه دسترسی به Drive را تأیید کن (فقط همین یک بار؛ اگر هشدار «unverified» دیدی: Advanced ← Go to project).
6. آدرس **Web app URL** (که به `/exec` ختم می‌شود) را کپی کن.

در اپ، روی هر دو گوشی: تنظیمات ← آدرس اسکریپت و کلید مخفی را وارد کن ← «اتصال و همگام‌سازی».

نکته‌ها:
- فایل `us-shared-data.json` خصوصی در Drive همان جیمیل می‌ماند؛ هیچ اشتراک عمومی ساخته نمی‌شود.
- آدرس و کلید را به کسی نده؛ هر کس هر دو را داشته باشد به اطلاعات دسترسی دارد.
- اگر کد اسکریپت را تغییر دادی: Deploy ← Manage deployments ← Edit ← Version: New version.
