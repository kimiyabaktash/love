# ساختار کد

```
src/
  main.tsx            ورود اپ؛ ترتیب import فایل‌های CSS اینجاست (ترتیب را عوض نکنید)
  App.tsx             قاب اصلی: هدر، منوی قلب، مودال‌ها و انتخاب تب
  app/
    useAppState.tsx   همه‌ی state، effectها و اکشن‌های مشترک اپ
    AppContext.tsx    useApp() برای خواندن state در تب‌ها
    helpers.tsx       توابع کمکی عمومی (تاریخ، زمان، ...)
  tabs/<tab>/
    <Tab>Tab.tsx      رابط کاربری همان تب
    *.ts              منطق مخصوص همان تب
    styles/*.css      استایل‌های همان تب
  components/         کامپوننت‌های مشترک (DatePicker، MusicPlayer، Envelope3D، ...)
  lib/                منطق مشترک: همگام‌سازی Drive، ادغام، پشتیبان، نرمال‌سازی
  styles/             استایل‌های سراسری و تم‌ها (theme-ramin/theme-shared تولیدی‌اند)
  types.ts, version.ts
```

تب‌ها: home, sky, mood, memories, fun, dreams, loveCards, music, calendar, money, letters (صندوقچه)، activity, settings.

نکته: CSS ها سراسری‌اند و روی هم اثر می‌گذارند، پس ترتیب import در `main.tsx` باید همان بماند.
