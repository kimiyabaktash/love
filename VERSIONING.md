## 1.0.219.0

- آلبوم از اول طراحی شد: سربرگ مینیمال بدون ایموجی و K+R، چهار فصل هم‌اندازه با عدد فارسی، انتخاب مدل فشرده و هر مدل با چیدمان واقعاً متفاوت.

## 1.0.218.0

- Urgent blank-page/404 repair: stable Vite entry asset names (assets/index.js, assets/index.css), network-first no-store shell/assets in SW, asset-404 recovery that purges CacheStorage/unregisters SW only (never localStorage/IndexedDB), faster Persian rescue, and 404.html fallback. PWA cache v218.

## 1.0.217.0

- Fixed PWA update path: controllerchange reload throttled to 10s instead of once per session, navigations bypass HTTP cache (Pages max-age=600 pinned old releases), settings gained a manual update-check button. PWA cache v217.

## 1.0.216.0

- Full audit; softened dark purple couple calendar and added horizontal-overflow guard.

## 1.0.215.0

- Simplified settings theme: removed quick swatches and free global accent/background pickers that could clash with per-section themes; kept four harmonious presets and dark mode. Legacy custom choices reset to balanced default. PWA cache v215.

## 1.0.214.0

- Album preview-fidelity fix: prominent seasonal garden-arch header (autumn leaves), decorative seasonal backgrounds, compact polaroid storybook cards, rounded-rect photos object-position top (no arch face crop), film strip only in cinematic model, single Jalali date in Persian digits, auto-height note, visible heart timeline nodes. Selectable models and food album preserved. PWA cache v214.

## 1.0.213.0

- Album redesign combining polaroid, heart timeline with month labels, gol-o-morgh, Shiraz garden arch and storybook page; collapsible memory form, album shelves. Data preserved. PWA cache v212.

## 1.0.211.0

- Urgent repair of 210 header overflow: legacy auto margin reset, responsive minmax(0,...) grid, no off-screen switch; work save button orange both states. PWA cache v211.

## 1.0.210.0

- Work save button vivid orange gradient (disabled soft peach, dark text), calendar header segments fill full width with no empty gap in all modes. PWA cache v210.

## 1.0.209.0

- Shared period history for Ramin now renders inside the calendar grid exactly like Kimia's (pink period days/dots, lilac PMS, legend, شمسی/میلادی modes) instead of an English date list; the list is removed for Ramin and Kimia's collapsible history uses Jalali dates. PWA cache v209.

## 1.0.207.0

- Optional separate «share period history with Ramin» permission, default off. Only when Kimia enables it, past cycles (start/end/period length) sync in careShare.history and Ramin sees the list; turning off removes shared history. Phase and mood permissions remain separate. PWA cache v207.

## 1.0.206.0

- Removed cycle-history import card/UI; stored cycle dates untouched. Full dates/history/forecast gated to Kimia only and stripped from synced careShare (no predictedStart/phaseDate); Ramin sees only phase/message with cycle permission and feelings/energizers with separate mood permission. PWA cache v206.

## 1.0.205.0

- Private cycle-history JSON import with preview and de-duplication; full dates stay local.

## 1.0.204.0
- Heart-menu entry tooltip moved above the heart icon; still shows once for 3 seconds on app entry, fades/removes, no «بستن» label. PWA cache v204.

## 1.0.203.0
- Heart-menu label is now a one-time entry tooltip: «منوی عشق 💗» shows for 3 seconds on app entry, fades and is removed (tap hides it sooner); no «بستن» label in any state, heart alone otherwise. Tooltip absolutely positioned so removal does not shift the heart. PWA cache v203.

## 1.0.202.0
- Heart-menu label proportion/alignment fix: fixed-width (76px) pill exactly centered under the 62px heart badge in both states; label split into text + emoji flex group, centered with symmetric padding and 4px gap (no RTL separation). New src/heart-label.css imported last. PWA cache v201.

## 1.0.200.0
- Home «مشاهده جزئیات و نمودار» button recolored from harsh magenta-purple-blue to pink-orange gradient with white text; audited similar home primary buttons and album view-all. New src/home-buttons.css imported last. PWA cache v200.

## 1.0.199.0
- PMS/period romantic support («کنارتم»): separate Kimia-controlled share toggles (cycle phase snapshot only; feelings/energizers log), actual period-start correction, phase detection incl. approaching PMS, romantic message variants, Ramin in-app banner + care card with invitations, copy/share, browser Notification opt-in (true closed-app push needs a server — not claimed). Connected حال ما + calendar period mode. Heart-menu label centered. PWA cache v199.

## 1.0.198.0
- Relationship mood recolor: dull purple removed; card gradient Kimia pink → peach → Ramin sky, active range tab pink-orange with white text, inactive pastel, joint score vivid soft gradient with dark text, pink heart icon, chart lines Kimia pink / Ramin sky. New src/relationship-mood.css imported last. PWA cache v198.

## 1.0.197.0
- Settings crash fix: Intl.DateTimeFormat combining dateStyle with hour/minute throws TypeError "Invalid option : option" when lastSynced exists — settings + sync-log modal crashed. Replaced with explicit day/month/year + 24h time via safe formatSyncStamp helper (try/catch, invalid dates show —); same invalid combo fixed in formatMoodDate. Section-error retry button pink-orange gradient. PWA cache v197.

## 1.0.196.0
- Calendar jump-to-today: «📍 امروز» button in calendar header sets anchor month + selected date to device-local today; today cell highlighted with ring + «امروز» badge + legend entry + aria-current. Top box rebalanced (title / today / شمسی-میلادی switch one aligned grid row, mode-tinted month pill, equal tabs) and brand bar fixed so version next to logo never clips (version shown first). New src/calendar-today.css imported last. PWA cache v196.

## 1.0.195.0
- Four selectable letter sheet designs (rose cream, gol-o-morgh, pastel modern, pink night) with compose gallery «طرح برگه»; sheetModel persisted/synced per letter, legacy defaults rose. Removed bottom shadow and big gold heart/infinity seal stack; simple signature with small seal beside sender name. PWA cache v195.

## 1.0.194.0
- Letter sheet model 1 (cream paper, pink rose corners, gold accents) implemented per Kimia choice; wide sheet, date pill, no heavy ruled lines, larger rounded photo, gold signature seal, sender accent pink/sky.

## 1.0.192.0
- Scratch gift realism: dinner = each cooks own food on video call, kebab replaced by cooking the same dish together online, abgoosht = each cooks own + talk/eat on call, motorcycle = plan a future trip. Custom gift options: add (emoji+name+card text), edit any option, delete/hide, restore defaults; persisted/synced as giftOptions records. PWA cache v192.

## 1.0.191.0
- Love cards cleanup: removed long description + eyebrow, one-line title «کارت‌های عشق 🎁», short one-row sub-tabs, smaller single-scroll category chips, shorter card tiles/less padding, harsh magenta-purple active states softened to pink, vault text shortened, brand version wrap reinforced. PWA cache v191.

## 1.0.190.0
- Soft mood identity colors (Kimia screenshot): removed harsh magenta→blue active «حال من» tab and magenta→purple «ثبت حال جدید» CTA. Tabs are profile-aware (Kimia soft pink, Ramin sky blue, relationship lilac pink→sky), CTA matches owner profile, selected mood tile ring clear, relationship period tabs and score tracks softened. New src/mood-soft.css imported last. PWA cache v190.

## 1.0.189.0
- Real fix for «حال ما» global recovery on 1.0.188 (screenshot 20:31): section JSX was evaluated inline in App's render, so render errors inside a section bypassed SectionBoundary and hit the global boundary. SectionBoundary now takes a render function evaluated inside a child component, so header + heart menu always survive. Extracted src/state-normalize.ts: thorough type coercion for every collection (moods, period cycles, relationship logs, events, letters, expenses, trips, media, quiz, syncMeta) preserving records; mood rendering uses defensively re-normalized records; localStorage arrays (activity ids, sticker favorites/recent, period cycles, sync logs) validated; pre-render sorts string-guarded. Error detail code (name + truncated message, no personal data) shown in section and global fallbacks. Malformed-fixture tests: scripts/test-state-normalize.mjs. Calendar cleanup (Kimia 20:31): custom 24h hour/minute selects with Persian digits for work start/end + letter time (no native AM/PM), compact 4-col city/category chips, short RTL search placeholder, compact dual preview, balanced calendar title row, work month pill orange/peach, brand version wrap. Heart root cause: base .bottom-nav left:50%/translateX(-50%) never overridden — now bottom-center horizontally, low at 2px+safe-area from bottom edge (Kimia correction «وسط صفحه باشه بهتره» = centered, not mid-height), panel opens above (column-reverse), content padding 116px. New src/calendar-cleanup.css imported last. PWA cache v189.

## 1.0.188.0
- Anti-blank hardening (Kimia still blank «حال ما» after 1.0.186, screenshot 19:55): mood render audited safe in current code (normalizeState + safe dates + section boundary), so remaining cause is stale PWA JS still running on phone / stale hashed chunk. SW registration now reloads once on controllerchange (sessionStorage guard), checks update every 60s + on visibility/focus; global error boundary in main.tsx with Persian recovery + cache-bust reload; inline index.html rescue after 9s if root empty (bundle never rendered) with same recovery; visible version in header next to app name. No data deletion. PWA cache v188.

## 1.0.187.0
- Heart menu model 1 (Kimia chose preview): bigger pink heart (70px, soft glow) floating bottom-LEFT above safe area instead of centre, label pill «منوی عشق 💗» replacing «بخش‌ها» (EN “Love menu 💗”, open state «بستن 💗»). Tap toggles all 11 section tiles panel anchored bottom-left (transform-origin left), tap again/select/Escape/outside collapses; heart stays visible/accessible when open, focus-visible ring, aria-expanded/labels updated, content bottom padding increased so heart does not cover buttons, dark theme label/panel preserved. PWA cache v187.

## 1.0.186.0
- Fix blank «حال ما»: invalid/missing createdAt in old or synced mood records threw RangeError in Intl date formatting (and unsafe localeCompare sorts), with no error boundary blanking whole app. Added normalizeState on local read/sync/restore (preserves records, defaults missing fields, ensures arrays incl nested trip/quiz/memory lists), safe mood date formatting, safe sorts, and per-section error boundary with retry/home fallback so one section never blanks the app. PWA cache v186.

## 1.0.185.0
- Love Cards tab redesign (Kimia: «خیلی شلوغ و بهم ریخته اس»): root cause was stickers.css scoped to .home-view after section moved to own tab, leaving native grey buttons. Scope fixed to .app-shell; three clear sub-tabs (کارت‌های عشق / کارت هدیه خراش / استیکرهای خصوصی), pastel gradient 2-col card tiles, wrapping category chips, gift chooser 2-col grid, vault actions grid with Persian custom file labels (انتخاب فایل پک / انتخاب عکس‌ها), no English native controls. New 'music' category رقص و ساز with 8 cards: dance on video call, Kimia qanun for Ramin, Kimia tombak, qanun+santur duet, tombak+santur rhythm, dance & traditional music, playing together from afar, teach each other a rhythm. Existing ids/favorites/sent/vault preserved. PWA cache v185.

## 1.0.184.0
- Heart-as-menu bottom nav (Kimia: «روی قلبه بزنیم قلبه حکم منو رو داشته باشه»): drawer handle pill/chevron removed entirely; collapsed = only centred pink heart toggle button with «بخش‌ها» label (+ current section name when not home), no bar, content space freed. Tap heart expands tiles panel (all 11 sections incl. خانه tile + کارت‌های عشق, two rows 6+5, active ring) with smooth expand/fade from heart; tap heart again / select section / Escape / outside tap collapses back into heart. Heart stays visible above panel with open-state ring/scale, aria-expanded/labels, safe-area, dark theme, first visit expanded then preference remembered. PWA cache v184.

## 1.0.183.0
- Collapsible drawer bottom nav (approved preview): collapsed = one row of 11 colorful icon circles + tiny labels, خانه pink heart bigger centre, handle pill + chevron on top edge; tap handle slides panel up (attached, no backdrop) to heart badge + 10 tiles in two rows (5+5), select/Escape/handle collapses. Smooth max-height/opacity transition, aria-expanded, safe-area, dark theme, first visit expanded then preference remembered (us-nav-drawer). New own tab «کارت‌های عشق» (Gift icon, pink/gold): love cards + scratch gift + private sticker vault moved from home into section 'love', activity deep link retargeted, all data/functionality preserved.

## 1.0.182.0
- Calendar date boxes merged into one (Kimia: «اصلا دو تاش باهم لازم نیست میشه یکی باشه»): month-range box removed from header, only compact month name + prev/next chevrons pill remains; single selected-day card below grid with Persian date in words + weekday chip, قمری/میلادی side-by-side labeled chips, dual clock as اصفهان pink / رجاینا sky mini-cards with centre اختلاف badge, fa time in correct RTL order. Mode gradients (lilac/pink/orange). All displayed times 24-hour (formatLocalTime hourCycle h23; calendar, event cards, preview, letters), no AM/PM/ق.ظ./ب.ظ. Nav home heart shrunk (50px) + panel top padding raised so it no longer covers سرگرمی دونفره tile. New src/calendar-date-boxes.css imported last. PWA cache v182.

## 1.0.181.0
- Dual-timezone calendar (Asia/Tehran Isfahan + America/Regina, Intl-computed, no hardcoded offsets): entry zone segmented selector defaulting by profile, live both-cities conversion preview with day-shift label, instant+creator-zone storage (legacy events display-derived, never shifted), event cards show both city times, dual clock strip with difference in selected-day card; lower calendar polish, solid orange save button. Calendar header per-mode fix from 1.0.180.0 included in this line.

## 1.0.180.0
- Calendar header per-mode surfaces made explicit (no vars/theme-class dependency) and calendar-header.css imported last: work header/month-nav orange-peach pastel (no blue left), couple lilac, period/PMS pink; compact header (tight title + شمسی/میلادی row, month nav and category tabs close, empty top corner removed), chevrons visible, selected day orange, grid unchanged.

## 1.0.179.0
- Bottom nav model «قلب خانه و نه بخش» (Kimia's choice): all 10 sections always visible, «همه بخش‌ها» tab/sheet removed; home is a raised pink heart overlapping the panel, other nine sections in two compact pastel tile rows (5+4) with clear labels and active ring. Hafez card border single clean line: inset ring removed, ornament crops pushed past card edge + mask-feathered so no double border/rectangle seams.

## 1.0.178.0
- Hafez gol-o-morgh ornaments recropped corner-only, excluding all preview text; side vines removed, seams/ghost text gone, wider text padding.

## 1.0.177.0
- قاب گل و مرغ سنتی ایرانی روی کارت فال حافظ «باغ شیراز» به انتخاب کیمیا (مدل اول، قاب کامل): سه استیکر 🌿🌹🌿 بالای کارت حذف شد و نقش‌های مرغ فیروزه‌ای، رز صورتی و شاخه‌ی طلایی از تصویر پیش‌نمایش تأییدشده جدا شدند (`src/hafez-ornaments.ts`، شش برش گوشه/لبه، مجموع حدود ۶۷KB WebP با لبه‌های داخلی محو) و در چهار گوشه و دو لبه‌ی کارت، پشت متن و بدون گرفتن لمس، قرار گرفتند تا هیچ مستطیل یا بریدگی دیده نشود. فاصله‌ی داخلی کارت (به‌ویژه در موبایل) بیشتر شد تا عنوان، نام‌ها، شعر، تفسیر و دکمه روی نقش‌ها نیفتند؛ گرادیان، طاق، حاشیه‌ی فیروزه‌ای و منطق فال روزانه‌ی یکسان و بدون تکرار حفظ شد و کارت در هر سه تم یک‌شکل است. همگام‌سازی نسخه و کش Service Worker به v177.

## 1.0.176.0
- ناوبری پایین تک‌ردیفه شد (`src/bottom-nav.css`، آخرین لایه): پنج گزینه‌ی خانه، حال ما، تقویم، صندوقچه و «همه بخش‌ها» با ارتفاع جمع‌وجور، فاصله‌ی امن پایین گوشی (safe-area) و حالت فعال پاستیلی هم‌رنگ هر بخش با متن تیره و آیکون واضح؛ فضای خالی پایین محتوا با نوار باریک‌تر هماهنگ شد تا چیزی زیر آن پنهان نماند.
- «همه بخش‌ها» کشوی پایین (bottom sheet) با پس‌زمینه‌ی محو، دستگیره، دکمه‌ی بستن، بستن با لمس پس‌زمینه، کلید Escape و دکمه‌ی برگشت گوشی باز می‌کند؛ هر ده بخش (خانه، حال ما، آلبوم لحظه‌های ما، سرگرمی دونفره، رؤیاها، دنیای ما، تقویم، حساب ما، صندوقچه نامه‌ها، تنظیمات) کاشی گرادیانی پاستیلی و آیکون خودش را دارد، بخش فعلی حلقه‌ی صورتی و برچسب «همین‌جایی» می‌گیرد و لمس هر کاشی به همان بخش می‌رود و کشو بسته می‌شود. وقتی بخش فعلی جزو چهار گزینه‌ی اصلی نیست، دکمه‌ی «همه بخش‌ها» حالت فعال و نشان کوچک آیکون همان بخش را نشان می‌دهد. همه‌ی مقصدها و لینک‌های فعالیت قبلی حفظ شدند. همگام‌سازی نسخه و کش Service Worker به v176.

## 1.0.175.0
- پخش لینکی آهنگ در بخش موسیقی (`src/music-link.ts` + `src/MusicPlayer.tsx` + `src/music-player.css`): لینک ذخیره‌شده‌ی آهنگ تفسیر می‌شود و با دکمه‌ی «پخش آهنگ» و بارگذاری فقط پس از لمس (facade)، داخل کارت پخش می‌شود؛ یوتیوب/یوتیوب موزیک/شورتس با youtube-nocookie، اسپاتیفای (track/album/playlist/episode/show)، ساندکلاود و آپارات با پخش‌کننده‌ی جاسازی‌شده‌ی همان سایت، فایل صوتی مستقیم (mp3/m4a/ogg/wav و مانند آن) با کنترل‌های بومی مرورگر، و لینک ناشناخته با دکمه‌ی بازکردن در صفحه‌ی تازه. اسلایدر پیشرفت تزئینی و زمان‌های جعلی 00:00/—:— حذف شدند؛ صفحه و قلب و خاطره‌ی مشترک و طراحی کارت ماندند.
- امنیت: فقط پروتکل http/https پذیرفته می‌شود و نشانی جاسازی از شناسه‌ی استخراج‌شده روی میزبان‌های مجاز ساخته می‌شود، نه از نشانی خام کاربر؛ لینک خارجی با rel=noopener باز می‌شود. راهنمای فارسی فرم توضیح می‌دهد که چیزی آپلود نمی‌شود و فضای گوگل درایو استفاده نمی‌شود؛ آهنگ‌های قبلی و خاطره‌هایشان حفظ شدند. همگام‌سازی نسخه و کش Service Worker به v175.

## 1.0.174.0
- عبارت خشک «محقق شد ✨» در رؤیاهای کامل‌شده با «زندگی‌اش کردیم 💗» جایگزین شد تا با عنوان بخش «رؤیاهایی که زندگی کردیم» هماهنگ و عاشقانه باشد؛ تاریخ به‌صورت «روزی که زندگی‌اش کردیم: …» با شکستن خط مجاز نمایش داده می‌شود تا بریده نشود و برچسب دسترس‌پذیری تیک هم «… را زندگی کردیم» شد. نشان صورتی/طلایی پاستیلی با متن زرشکی خواناست و تم تیره هم هماهنگ شد. داده و منطق رؤیاها دست نخورد. همگام‌سازی نسخه و کش Service Worker به v174.

## 1.0.173.0
- سربرگ تقویم جمع‌وجور شد (`src/calendar-header.css`، آخرین لایه): زیرعنوان تکراری حالت تقویم (کار و جلسه/پریودی/رویداد) از زیر عنوان «تقویم دونفرهٔ ما» حذف شد چون تب‌های رنگی همان را نشان می‌دهند؛ سوییچ شمسی/میلادی به گوشه‌ی سمت چپ و هم‌ردیف عنوان منتقل شد و ناوبری ماه تمام‌عرض زیر آن آمد تا ارتفاع سربرگ کمتر شود.
- پس‌زمینه‌ی کارت، سربرگ، ناوبری ماه، جدول روزها و خلاصه‌ی روز انتخاب‌شده با حالت فعال هماهنگ شد: رویداد دونفره یاسی پاستیلی، پریود و PMS صورتی پاستیلی و کار و جلسه نارنجی/هلویی پاستیلی؛ سطوح آبی قدیمی حالت کار (کارت، سربرگ و فرم کار) با هلویی/کرمی جایگزین شدند تا تب نارنجی روی پس‌زمینه‌ی آبی ننشیند. حالت فعال سوییچ و تب و روز انتخاب‌شده گرادیان رنگ همان حالت با متن سفید است، فلش‌های ماه واضح‌اند و تم تیره خوانا ماند. همگام‌سازی نسخه و کش Service Worker به v173، بدون حذف داده یا قابلیت.

## 1.0.172.0
- نشان تیک قرمز (`letters-tab-check`) از هر شش گزینه‌ی فیلتر صندوقچه‌ی نامه‌ها حذف شد؛ حالت انتخاب‌شده با گرادیان پاستیلی، حلقه و حاشیه‌ی پررنگ‌تر و متن تیره‌ی بولد همچنان واضح است و شمارنده‌ها و برچسب‌ها ماندند. همگام‌سازی نسخه و کش Service Worker به v172.

## 1.0.171.0
- طرح «باغ شیراز» برای کارت فال حافظ به انتخاب کیمیا (`src/hafez-card.css` بازنویسی شد): طاق با شعاع بالای ۱۲۰px (۹۶px در موبایل تا عنوان بریده نشود)، گرادیان ۱۷۰ درجه‌ی `#ECFDF5` ← `#FDF2F8` ← `#FFF7ED`، حاشیه‌ی ۲px فیروزه‌ای `#5EEAD4` و سایه‌ی ملایم فیروزه‌ای، نقش 🌿🌹🌿 بالای طاق، عنوان زرشکی `#9D174D`، نام کیمیا صورتی و رامین آبی آسمانی با قلب‌های هم‌رنگ، شعر آلویی تیره‌ی `#3B1230`، تفسیر قهوه‌ای گرم `#6B4F3F`، دکمه‌ی صورتی با متن سفید و حذف کامل قلب بزرگ روی متن.
- علت دیده‌نشدن پاستیلی 1.0.164.0: قانون «HARD OVERRIDE» در `section-themes.css` با سلکتور `:not([class*=kimia])` اولویت (specificity) بالاتری از سلکتورهای ساده‌ی `hafez-card.css` داشت و گرادیان اشباع‌شده‌ی صورتی←بنفش←آبی را برنده می‌کرد، با اینکه فایل فال دیرتر وارد می‌شد. سلکتورهای جدید با کلاس اضافه‌ی `.home-hafiz-banner` و همان `:not` برای هر سه کلاس تم، از آن قانون بالاترند. کارت فال فقط یک‌جا (خانه) رندر می‌شود و منطق فال روزانه‌ی یکسان و بدون تکرار دست نخورد. همگام‌سازی نسخه و کش Service Worker به v171.

## 1.0.170.0
- دکمه‌ی نوشتن نامه از پایین فهرست به بالای صندوقچه (زیر فیلترها، بالای فهرست) منتقل شد و نسخه‌ی پایینی حذف شد تا تکراری و گیج‌کننده نباشد.
- چیپ تاریخ/ساعت کارت نامه دیگر بریده نمی‌شود: `white-space:normal` و شکستن خط مجاز، چیپ تاریخ پهن‌تر از چیپ فرستنده، جهت متن فارسی درست و اعداد جدولی؛ تاریخ سربرگ برگه‌ی نامه به‌صورت نشان کرمی خوانا و یادداشت قفل با شکستن خط مرتب شد.
- حذف تکرار فرستنده: خط «فرستنده: …» زیر کارت حذف شد و فقط چیپ «از طرف کیمیا 🩷 / رامین 🩵» با رنگ شخصی هرکدام ماند؛ زیر کارت فقط دکمه‌ی حذف با برچسب متنی است. همگام‌سازی نسخه و کش Service Worker به v170، بدون حذف داده یا قابلیت.

## 1.0.169.0
- تم سرگرمی دونفره از پالت گردونه‌ی شانس (`src/fun-wheel.css`، آخرین لایه؛ برش‌های گردونه دست نخوردند): متغیرهای پرسش‌ها/بازی/تفاهم پاستیلی شدند (صورتی←یاسی←آبی، زرد←هلویی←صورتی، نعنایی←آبی←یاسی) با جوهر آلویی تیره، تا یاسی یکدستِ کدر و کارت بنفش-سرخابی اشباع‌شده حذف شود.
- سربرگ گرادیان رنگین‌کمانی پاستیلی گردونه با آیکون تاس در حباب سفید؛ هر تب هویت رنگی خودش را دارد (کوییز صورتی/مرجانی، گردونه طلایی/نارنجی، اختلاف‌نظر نعنایی/فیروزه‌ای) و حالت فعال با گرادیان ملایم، متن تیره و حلقه مشخص است؛ تب غیرفعال هم رنگ روشن خودش و متن تیره دارد.
- کوییز: کارت چالش صورتی←یاسی←آبی با زیرعنوان خوانا، بسته‌های پرسش و گزینه‌های A تا D با رنگ پاستیلی جداگانه (صورتی، هلویی، نعنایی، آبی)، انتخاب/در انتظار واضح، دکمه‌ی ثبت و مقایسه خوانا و وضعیت انتظار با صورتی کیمیا و آبی رامین. گردونه: دکمه‌ی فعال «بامزه و سوپرایز» و دکمه‌ی چرخاندن طلایی/نارنجی/صورتی با متن تیره و خوانا، نتیجه و مدیریت آیتم‌ها پاستیلی. میز تفاهم: کارت کیمیا صورتی و کارت رامین آبی آسمانی واقعی، موضوع هلویی و ورودی‌ها خوانا. تم تیره هم خوانا ماند. همگام‌سازی نسخه و کش Service Worker به v169، بدون حذف داده یا قابلیت.

## 1.0.168.0
- لطیف‌سازی بخش رؤیاها (`src/dreams-soft.css`، آخرین لایه): علت ناخوانایی این بود که کل بخش گرادیان بنفش تیره‌ی `--gradient-dreams` می‌گرفت و جوهر سفید روی همه‌ی فرزندان، از جمله کارت‌های سفید رؤیا، اجباری می‌شد (سفید روی سفید)؛ زیرعنوان تیره روی بنفش و عنوان گروه سفید روی یاسی روشن هم گم می‌شدند.
- حالا متغیرهای بخش رؤیا پاستیلی‌اند (یاسی←صورتی←آبی آسمانی←هلویی، جوهر آلویی تیره) و پس‌زمینه‌ی بخش گرادیان پاستیلی چندرنگ است؛ کارت‌های رؤیا سفید/پاستلی متنوع با متن تیره، نشان تعداد خوانا، ورودی و placeholder خوانا، دکمه‌ی افزودن پاستیلی با متن تیره، تیک و دکمه‌ی سه‌نقطه واضح، منوی امکانات و ویرایش درون‌خطی خوانا، رؤیاهای محقق‌شده سبز/صورتی ملایم و حالت خالی خوانا؛ تم تیره هم آلویی عمیق و خوانا ماند. همگام‌سازی نسخه و کش Service Worker به v168، بدون حذف داده یا قابلیت.

## 1.0.167.0
- نام فارسی اپ در همه‌ی سطح‌های کاربر «عشق بی‌نهایت» شد: خط brandline بالای صندوقچه‌ی نامه‌ها حذف شد و `index.html` و هر سه manifest از «بی‌کران» به «بی‌نهایت» تغییر کردند؛ شناسه‌ها و داده‌ها دست نخوردند.
- بازطراحی ناوبری نامه‌ها (`src/letters-nav.css`، آخرین لایه): کارت واحد با دو ردیف برچسب‌دار — نویسنده (همه/من/رامین) و نمایش (همه/بازشده و گذشته/آینده و قفل‌دار) — با شمارنده روی هر گزینه، تیک و حلقه روی انتخاب فعال و خلاصه‌ی یک‌خطی بالای فهرست. پیش‌فرض ورود همه/همه است؛ مرتب‌سازی همه: بازشده‌ها تازه‌ترین اول، بعد قفل‌دارها نزدیک‌ترین تاریخ بازشدن اول، و متن نامه‌ی قفل‌دار همچنان دیده نمی‌شود. حالت خالی فیلتر فعلی را توضیح می‌دهد و دکمه‌ی بازگشت به همه‌ی نامه‌ها دارد.
- نوع نامه در فرم نوشتن از فیلتر فهرست جدا شد (`letterComposeMode` با انتخاب صریح یادگاری گذشته/نامه برای آینده) تا فیلتر نمایش روی نامه‌ی تازه اثر نگذارد؛ پس از ثبت، فهرست روی همان نامه‌ی تازه می‌رود. همگام‌سازی نسخه و کش Service Worker به v167، بدون حذف داده یا قابلیت.

## 1.0.166.0
- بازبینی آیکون‌های کل اپ (`src/icon-calendar.css`، آخرین لایه): علت محو شدن، رنگ سفیدِ ارث‌رسیده از قواعد hero روی دکمه‌های سفید داخل سربرگ تقویم بود (فلش ماه سفید روی سفید). حالا آیکون هر کنترل رنگ متن همان کنترل را می‌گیرد؛ روی سفید/پاستلی آلویی تیره یا تأکید بخش، روی سطح رنگی روشن، و حالت غیرفعال همچنان قابل دیدن است. پوشش: ناوبری ماه، تب‌های تقویم و بقیه‌ی تب‌ها، منوی پایین، سربرگ، دکمه‌ها، حذف، حباب آیکون و حالت‌های خالی.
- تقویم جمع‌وجورتر: پدینگ و فاصله‌های کادر و سربرگ کمتر، عنوان/شمسی‌میلادی/ناوبری ماه یکپارچه، تب دسته‌بندی ۴۴px با حالت فعال پاستیلی ملایم و متن تیره، جدول روزها بلافاصله زیر سربرگ (روز ۵۲px در موبایل) و خلاصه‌ی روز انتخاب‌شده باریک‌تر زیر جدول با ارجاع‌های قمری/میلادی در یک ردیف. هویت بنفش دونفره، صورتی پریود و نارنجی کاری حفظ شد. همگام‌سازی نسخه و کش Service Worker به v166، بدون حذف داده یا قابلیت.

## 1.0.165.0
- زمان نامه‌ها: فیلد ساعت در فرم نوشتن (ساعت نوشته‌شدن برای نامه‌ی گذشته و ساعت بازشدن برای نامه‌ی آینده) با ذخیره‌ی ISO در `writtenAt`/`unlockAt` و حفظ فیلدهای تاریخی `date`/`unlockDate` برای سازگاری. قفل نامه‌ی آینده بر اساس لحظه‌ی دقیق بازشدن است؛ نامه‌های قدیمی بدون ساعت با همان منطق تاریخی قبلی باز می‌شوند و زودتر باز یا دیرتر قفل نمی‌شوند. نمایش تاریخ و ساعت روی کارت پاکت، سربرگ برگه و یادداشت قفل، به وقت محلی هر گوشی از لحظه‌ی ISO ذخیره‌شده.
- مهر/امضای پایان نامه: انتخاب از جمله‌های آماده‌ی عاشقانه یا متن دلخواه (حداکثر ۶۰ نویسه، خالی = «با مهرِ بی‌نهایت») در فیلد `signature` ذخیره و پایین برگه کنار نام نویسنده نمایش داده می‌شود؛ نامه‌های قدیمی امضای پیش‌فرض قبلی را نگه می‌دارند. همگام‌سازی نسخه و کش Service Worker به v165، بدون حذف داده.

## 1.0.164.0
- رنگ کارت فال حافظ طبق عکس مرجع کیمیا به گرادیان پاستیلی ملایم صورتی ← یاسی ← آبی آسمانی (`#F9A8D4`/`#FBCFE8` ← `#C4B5FD` ← `#7DD3FC`) تغییر کرد؛ قلب به واترمارک سفید کم‌رنگ گوشه و پشت متن محدود ماند.
- خوانایی با متن آلویی تیره حفظ شد: شعر `#3B1230` با کنتراست ۸٫۷ تا ۹٫۶ به ۱ و تفسیر `#5B3550` با ۵٫۵ تا ۶٫۱ به ۱ روی توقف‌های گرادیان؛ دکمه روشن نیمه‌شفاف با متن تیره. منطق انتخاب فال روزانه‌ی یکسان و بدون تکرار ۳۰ روزه دست نخورد. همگام‌سازی نسخه و کش Service Worker به v164.

## 1.0.163.0
- لطیف‌سازی بصری صندوقچه‌ی نامه‌ها به درخواست کیمیا: تصویر سربرگ پاکت رز قرمز با مهر طلایی قلب (مدل ۲۱ از `src/envelope-models.ts`) شد؛ گرادیان تند قرمز←سرخابی←بنفش سربرگ و تب‌های فعال با گرادیان پاستیلی چندرنگ (صورتی ملایم←یاسی←آبی آسمانی←هلویی/طلایی) جایگزین شد تا همه‌ی سطح‌ها سرخابی تیره یا آبی تیره نباشند.
- خوانایی: متن‌های کوچک سربرگ جوهر آلویی تیره روی پاستیل روشن گرفتند (کنتراست عددی ۷٫۵ تا ۸٫۲ به ۱ برای eyebrow و ۱۴٫۴ تا ۱۵٫۵ به ۱ برای عنوان؛ متن تب فعال ۱۲٫۳ تا ۱۲٫۹ به ۱). کارت‌های نامه رنگ پاستیلی متنوع بر اساس نویسنده/ترتیب گرفتند و پاکت همچنان نقطه‌ی کانونی است؛ هویت صورتی کیمیا و آبی رامین به‌صورت تأکید حفظ شد.
- فقط بخش نامه‌ها تغییر کرد؛ داده‌ها، انتخاب مدل پاکت، باز/بسته شدن نامه و قفل نامه‌های آینده بدون تغییر ماندند. همگام‌سازی نسخه و کش Service Worker به v163، بدون تصویر شخصی.

## 1.0.162.0
- اصلاح سلیقه‌ی رامین در کارت‌های عشق: حذف قهوه و هر نشانه‌ی مشروب از پیشنهادها، جایگزینی با چای دونفره از راه دور و چای و شیرینی؛ افزودن کارت‌های سنتور رامین، چهارمضراب کیمیا، موسیقی سنتی/مکتب پایور، شعر و خوشنویسی، آبگوشت با تماس تصویری، رؤیای لانه‌ی مرغ و خروس خانه‌ی آینده و موتورسواری دونفره. شناسه‌های داخلی کارت‌های چای برای سازگاری داده ثابت ماندند.
- اشاره‌ی بخش موسیقی مشترک به سنتور رامین و چهارمضراب کیمیا؛ ساختار خالی `RAMIN_PHRASES` برای جمله‌های دقیق رامین که کیمیا بعداً می‌فرستد (بدون جمله‌ی ساخته‌شده). همگام‌سازی نسخه و کش Service Worker به v162، بدون حذف داده یا قابلیت و بدون تصویر شخصی.

## 1.0.161.0
- انتخاب دیداری مدل پاکت در فرم نامه: هر ۲۴ مدل طراحی‌شده (`src/envelope-models.ts`، WebP بهینه‌ی ۳۲۰px) با بندانگشتی، نام فارسی/انگلیسی و وضعیت انتخاب روشن؛ حذف دو کشویی رنگ پاکت و مهر پاکت. مدل در فیلد تازه‌ی `envelopeModel` روی نامه ذخیره و در صندوقچه رندر می‌شود؛ نگاشت سازگار با گذشته برای `envelopeStyle` قدیمی و پیش‌فرض فرستنده/آینده.
- حذف عنصر مهر/تمبر دایره‌ای از برگه‌ی نامه‌ی بازشده (در JSX و CSS) و بررسی حالت‌های بسته/باز/آینده؛ مهر فقط در کد مرده‌ی پاکت CSS قدیمی بود و رندر نمی‌شد. همگام‌سازی نسخه و کش Service Worker به v161، بدون حذف داده یا قابلیت.

## 1.0.160.0
- صندوقچهٔ خصوصی استیکرها (`src/sticker-vault.ts`): ذخیرهٔ عکس‌ها فقط در IndexedDB هر گوشی، وارد کردن پک ZIP با `manifest.json` یا عکس‌های جداگانه (کوچک‌سازی تا ۵۱۲px و WebP)، حذف از گوشی و خروجی پک برای گوشی همسر. هیچ تصویر شخصی/کارتونی در مخزن عمومی یا GitHub Pages منتشر نمی‌شود؛ رویداد ارسال فقط شناسه و متن را در حالت مشترک همگام می‌کند و نبود عکس روی گوشی گیرنده با نشانهٔ جایگزین و متن مدیریت می‌شود.
- گسترش مانیفست به ۳۵ کارت و بازنویسی پیشنهادها برای رابطهٔ از راه دور با تماس تصویری/آنلاین (قرار تصویری، قهوه و شام آنلاین، فیلم هم‌زمان، خواب با صدای هم، بازی آنلاین، آهنگ مشترک، اشتراک صفحهٔ خاطره‌ها، بوسه و آغوش مجازی، شمارش معکوس تماس، صبح/شب بخیر دو شهر، پیام صوتی، شعرخوانی و برنامه‌ی دیدار بعدی)؛ تب «تازه استفاده‌شده» و اشتراک‌گذاری تصویر استیکر در صورت پشتیبانی گوشی.
- استیکرهای کارتونی مشترک عمداً به مرحله‌ی پایانی موکول شدند تا پس از ارسال عکس‌های کیمیا، پک هر دو نفر با هم ساخته و به‌صورت خصوصی وارد شود؛ همگام‌سازی نسخه و کش Service Worker به v160، بدون حذف داده یا قابلیت.

## 1.0.159.0
- بازطراحی بخش کارت‌های عشق/استیکر خانه: مانیفست `src/sticker-manifest.ts` با ۱۶ کارت در ۵ دسته (سلام و دلتنگی، عاشقانه، خنده و شیطنت، حمایت و آرامش، قرار دونفره)، هویت رنگی مالک (کیمیا صورتی، رامین آبی آسمانی، مشترک گرادیان) و منبع تصویر قابل‌تعویض (`bundled`/`drive`/`local`) بدون انتشار هیچ تصویر شخصی یا کارتونی تا تصمیم حریم خصوصی کیمیا.
- علاقه‌مندی‌ها و اخیرها محلی و جدا برای هر پروفایل؛ ویرایش متن کارت، ارسال در اپ از مسیر `stickerSends` در حالت مشترک (همگام‌سازی عمومی رکوردها) و نمایش در فعالیت‌های اخیر طرف مقابل، کپی متن و اشتراک‌گذاری به‌عنوان جایگزین.
- کارت هدیهٔ خراش: انتخاب هدیه از کارت‌های قرار دونفره، آشکار/پنهان با لمس و ارسال مستقیم هدیه؛ همگام‌سازی نسخه و کش Service Worker به v159، بدون حذف داده یا قابلیت.

## 1.0.158.0
- بازطراحی کارت فال حافظ خانه (`src/hafez-card.css`): سطح عاجی/کرمی نسخهٔ خطی با حاشیه و زیور طلایی، متن آلویی تیره با کنتراست بالا، حذف قلب سفید بزرگ و جایگزینی با واترمارک کوچک کم‌رنگ در گوشه زیر متن، پدینگ امن موبایل و نمایش یکسان برای هر دو پروفایل و حالت تیره.
- گنجینهٔ فال در `src/hafez-fal.ts`: ۴۰ بیت اصیل حافظ با ترجمه و تفسیر کوتاه اصل؛ انتخاب قطعی بر پایهٔ روز تهران با الگوریتم حریصانهٔ هش‌محور که فال‌های ۳۰ روز گذشته را کنار می‌گذارد، پس در یک روز هر دو گوشی فال یکسان می‌بینند و تکرار نزدیک رخ نمی‌دهد (شبیه‌سازی ۴۰۰ روز: کمترین فاصلهٔ تکرار ۳۱ روز).
- حفظ انتقال فال به دلنوشته و همهٔ داده‌ها؛ همگام‌سازی نسخه و کش Service Worker به v158.

## 1.0.157.0
- بازطراحی صندوقچهٔ نامه‌ها با تصویر واقعی پاکت‌ها (مدل ۱۳ سرخابی برای کیمیا، مدل ۱۴ آبی آسمانی برای رامین، مدل ۱۱ شبانهٔ صورتی برای آینده/کپسول زمان و مدل ۰۲ صورتی پاپیونی برای سربرگ و حالت خالی)؛ حذف مدالیون قلب و بینهایت بالای بخش و حذف پاکت CSS/سه‌بعدی از مسیر نمایش.
- تعامل بازشدن: لمس پاکت آن را با محو شدن کنار می‌زند و برگهٔ نامه با تایپوگرافی خوانا، عنوان، تاریخ، امضای فرستنده، عکس و صدای همراه را نشان می‌دهد؛ لمس دوباره می‌بندد و `prefers-reduced-motion` رعایت می‌شود. نامه‌های قفل‌شده تا تاریخ بازشدن متن را نشان نمی‌دهند.
- تصاویر به WebP بهینه (۱۶ تا ۳۱KB هرکدام، مجموع حدود ۹۷KB) به‌صورت data-URI در `src/envelope-assets.ts` قرار گرفتند تا از مسیر انتشار متنی عبور کنند؛ همگام‌سازی نسخه و کش Service Worker به v157، بدون تغییر داده یا قابلیت‌ها.

## 1.0.156.0
- بازبینی سراسری کنتراست متن در همهٔ بخش‌ها (خانه، حال ما، آلبوم، سرگرمی، رؤیاها، دنیای مشترک، تقویم، حساب ما، نامه‌ها، تنظیمات و حالت تیره) و افزودن لایهٔ نهایی `src/text-contrast.css` که آخر از همه بارگذاری می‌شود.
- متن روی سفید/پاستلی تیرهٔ آلویی، روی گرادیان اشباع سفید و روی گرادیان روشن تیره است؛ توقف‌های بسیار روشن گرادیان‌های اشباع یک پله عمیق‌تر شدند تا متن سفید دست‌کم به کنتراست ۴٫۵ به ۱ برسد و هویت رنگی هر بخش حفظ شود.
- اصلاح تب‌های غیرفعال، منوی پایین، روزهای تقویم، placeholder، دکمه‌های غیرفعال، پاکت و کارت پستال نامه، وضعیت‌های همگام‌سازی و حالت تیره؛ همگام‌سازی نسخه و کش Service Worker به v156، بدون تغییر مدل داده یا قابلیت‌ها.

## 1.0.155.0
- یکدست‌سازی تم رنگی با پالت تأییدشدهٔ هر بخش: کاری نارنجی پرتقالی، بازی‌ها زرد ← نارنجی ← صورتی و مناسبت‌ها طلایی ← نارنجی ← صورتی.
- نگاشت تم داخلی سرگرمی بر اساس تب فعال (کوییز: پرسش‌های شناخت، گردونه: بازی‌ها، اختلاف‌نظر: مدیریت اختلاف) و نامه‌های آینده به کپسول زمان؛ رنگ شخصی کیمیا صورتی/سرخابی و رامین آبی آسمانی و خانهٔ مشترک یکسان حفظ شد.
- اصلاح کنتراست متن روی گرادیان‌های روشن (متن تیره روی نارنجی/زرد/طلایی/سبز روشن) و سطح مناسبت‌های تقویم با هویت طلایی ← نارنجی ← صورتی.
- همگام‌سازی نسخه در `src/version.ts`، `package.json`، `package-lock.json`، README و کش Service Worker به v155؛ بدون تغییر مدل داده یا قابلیت‌ها.

## 1.0.154.0
- رفع ریشه‌ای ناپدید شدن عنوان تب‌های تقویم: متن/آیکون هر تب در حالت فعال و غیرفعال رنگ مشخص و مستقل از ارث‌بری تم دارد؛ عنوان‌ها بدون ellipsis در دو خط جا می‌گیرند.
- پالت تب فعال تقویم: بنفش برای رویداد دونفره، سرخابی برای پریود و PMS، نارنجی برای کار و جلسه؛ حالت غیرفعال با زمینهٔ روشن و متن تیره.
- خوانایی کنترل شمسی/میلادی و آیکون‌های Chevron جهت‌دار برای ماه قبل/بعد.
- منوی پایین موبایل: شبکهٔ ۵ ستونه و ۲ ردیفه، ارتفاع یکنواخت، برچسب کوتاه موبایلی «دنیای ما» برای خانهٔ سلیقه، و رعایت safe-area و فضای اسکرول محتوا.
- بدون تغییر مدل داده، منطق تقویم، رویدادها، PMS یا مسیرهای ناوبری.

## 1.0.153.0
- اصلاح قالب و محاسبهٔ روزهای تقویم میلادی با تعیین صریح `u-ca-gregory`؛ جلوگیری از تداخل تقویم پیش‌فرض فارسی با روزهای میلادی.
- نمایش تاریخ‌های ذخیره‌شده با قالب محلیِ تقویم میلادی در نامه‌ها، تاریخچه و هزینه‌ها؛ انتخاب عنوان تاریخ اصلی مطابق حالت شمسی/میلادی.
- افزودن لایهٔ مستقل دسترس‌پذیری برای افزایش کنتراست متن‌ها در تم‌های صورتی، آبی و مشترک.
- افزایش کش Service Worker به v153؛ بدون تغییر یا مهاجرت داده‌های ذخیره‌شده.

## 1.0.144.0
- تنظیم ارتفاع پاکت بسته و لایه‌بندی مستقل تاریخ/فرستنده، مهر مرکزی و دکمه بازکردن برای جلوگیری از هم‌پوشانی در موبایل.
- پنهان‌سازی عنوان و پیش‌نمایش داخلی در حالت بسته؛ حفظ محتوای نامه در حالت باز و سازگاری با تم روشن/تیره.
- افزایش شناسه کش Service Worker به v145.

## 1.0.143.0
- اصلاح لینک مانیفست HTML به `./manifest.webmanifest`؛ فایل `.webmanifest` روی GitHub Pages با MIME استاندارد مانیفست ارائه می‌شود.
- سخت‌گیری آزمون CI: بررسی لینک manifest در `index.html` و وجود `dist/sw.js` که در برنامه ثبت می‌شود.
- به‌روزرسانی کش PWA به v144.

## 1.0.142.0
- افزایش نسخه به 1.0.142.0 و همگام‌سازی `src/version.ts`، `package.json`، `package-lock.json`، README و تاریخچه نسخه.
- اصلاح آزمون PWA: نام کامل و short_name مطابق مانیفست واقعی؛ scope و start_url مطابق مسیر GitHub Pages یعنی `/love/`.
- افزایش شناسه کش Service Worker به v143 برای جلوگیری از استفاده از فایل‌های قدیمی.

## 1.0.141.0
- بارگذاری CSS بخش نامه‌ها بعد از سیستم تم برای جلوگیری از override شدن مختصات و لایه‌های پاکت.
- بازسازی بصری پاکت کرم با تاخوردگی‌های مثلثی و مهر مومی صورتی بی‌نهایت؛ حفظ تمام داده‌ها و عملکرد نامه‌ها.
- تغییر نسخه کش Service Worker به v141 و به‌روزرسانی آدرس ثبت آن برای رفع نمایش CSS قدیمی.

## 1.0.140.0
- بازسازی ساختار پاکت با لایهٔ پشتی، درِ مثلثی، تاخوردگی‌های جلویی متقارن و مهر مومی صورتی با نماد بی‌نهایت؛ هماهنگ با تصویر مرجع.
- رفع باقی‌ماندن مهر شیشه‌ای بنفش در نامه‌های قدیمی با یکسان‌سازی کلاس مهر در رندر.
- حفظ تاریخ، فرستنده، عنوان، پیش‌نمایش، نامهٔ بازشده، قفل زمانی، عکس و صوت؛ بدون تغییر داده‌های ذخیره‌شده.

## 1.0.139.0
- بازطراحی پاکت نامه با کاغذ کرمِ بیرون‌آمده، تاخوردگی‌های مثلثی متوازن و مهر مومی برجستهٔ صورتی با نشان بی‌نهایت.
- حفظ تاریخ، نام فرستنده، عنوان و پیش‌نمایش متن، قفل زمانی، محتوای نامهٔ بازشده، عکس و پیام صوتی؛ بهینه‌سازی تناسب در نمایش موبایل.
- تغییرات فقط نمایشی هستند و ساختار ذخیره‌سازی و داده‌های موجود را تغییر نمی‌دهند.

## 1.0.105.0
- بازطراحی بصری چهار فضای دونفره با لایهٔ CSS مستقل: کپسول زمان و نامه‌ها، سرگرمی/کوییز/میز تفاهم، آلبوم خاطرات و موسیقی، و رؤیاهای مشترک.
- یکپارچه‌سازی پالت مشترک صورتی–یاسی–آبی، کارت‌های نرم، تب‌های فعال، فرم‌های خوانا و چیدمان واکنش‌گرا؛ بدون تغییر ساختار ذخیره‌سازی و بدون پاک‌کردن داده‌های قبلی.
- به‌روزرسانی شماره نسخهٔ قابل مشاهده و شناسهٔ ثبت سرویس‌ورکر.

## 1.0.98.0
- رفع تداخل استایل‌های پروفایل با تقویم و تثبیت رنگ‌های بنفش رویداد دونفره، سرخابی پریود/PMS و نارنجی کار/جلسه برای هر دو کاربر.
- افزایش اولویت انتخابگرهای CSS برای جلوگیری از بازنویسی تم رامین.

## 1.0.97.0
- تثبیت سه طیف مشترک برای تقویم هر دو کاربر: بنفش برای رویداد دونفره، سرخابی برای پریود و PMS، نارنجی برای کار و جلسه.
- حذف رنگ‌های خارج از این طیف از اجزای تقویم و تنظیم کنتراست متن روشن/تیره.

## 1.0.96.0
- یکسان‌سازی تم تقویم بین دو کاربر و تثبیت رنگ نارنجی تب «کار و جلسه» در هر دو پروفایل.

## 1.0.94.0
- فشرده‌سازی کادر نمایش تاریخ انتخاب‌شده با فاصله و padding کمتر.
- تثبیت سلسله‌مراتب تاریخ اصلی و دو تاریخ معادل در خطوط مستقل و بدون شکست نامرتب.
- حفظ RTL، رنگ‌های سه تقویم، خوانایی تاریخ‌های شمسی/میلادی/قمری و جلوگیری از پرش ارتفاع.

## 1.0.93.0
- افزودن لایهٔ مستقل CSS پس از تم‌های شخصی/مشترک؛ جلوگیری از بازنویسی رنگ تقویم توسط تم آبی-فیروزه‌ای رامین.
- رنگ‌های زنده و مستقل برای رویدادها (بنفش)، پریود/PMS (سرخابی/قرمز گرم) و کار/جلسه (نارنجی)، برای هر دو پروفایل.
- کنتراست قطعی دکمه‌ها، تب‌ها، سوئیچ شمسی/میلادی، روز انتخاب‌شده، تاریخ‌های فرعی و Selectها؛ بدون تغییر منطق تقویم و چیدمان RTL.

## 1.0.92.0
- تفکیک رنگی سه تقویم: رویداد دونفره با بنفش/یاسی، پریود و PMS با سرخابی/قرمز گرم، و کار/جلسه با نارنجی پرتقالی.
- افزایش کنتراست تمام تاریخ‌ها، متن‌های فرعی، راهنماها و آیکون‌ها؛ متن سفید روی انتخاب‌های پررنگ و متن تیره روی سطوح روشن.
- حفظ RTL، نمایش تاریخ‌ها، جابه‌جایی ماه و انتخاب روز؛ به‌روزرسانی شماره نسخه و کش سرویس‌ورکر.

## 1.0.83.0
- فهرست دقیق ۱۶ حال شخصی در شبکهٔ ۴×۴ و حفظ چهار ستون در موبایل.
- انتخاب بدون border/outline و با هالهٔ لطیف تم‌محور؛ بازخورد ثبت و به‌روزرسانی فوری تاریخچه.

## 1.0.81.0
- یکپارچه‌سازی ۱۴ گزینهٔ حال در یک شبکهٔ پیوستهٔ چهارستونه، بدون تیتر یا دسته‌بندی میانی.
- تنظیم فاصله‌ها و ابعاد استیکرها و نرم‌کردن حالت انتخاب با رنگ هماهنگ با تم کیمیا و رامین.

# Application versioning

## 1.0.80.0
- افزایش شمارهٔ نسخهٔ انتشار و هماهنگ‌سازی نسخهٔ برنامه، بسته‌ها و کش سرویس‌ورکر.

## 1.0.79.0
- ثابت ماندن شبکهٔ انتخاب حال در چهار ستون در موبایل و دسکتاپ، با ظاهر نرم و هالهٔ انتخاب هماهنگ با تم شخصی.
- حفظ ۱۴ حالت بدون تکرار و افزودن «در حال بهتر شدن» به‌جای گزینهٔ خارج از فهرست.


## 1.0.78.0
- امکان حذف ثبت‌های تاریخچهٔ طرف مقابل از تاریخچهٔ مشترک با تأیید؛ حذف با tombstone در همگام‌سازی ثبت می‌شود تا رکورد دوباره ظاهر نشود.
- ذخیرهٔ creator و userId در ثبت‌های جدید حال، در کنار owner برای تشخیص روشن‌تر ثبت‌کننده.


## 1.0.77.0
- جایگزینی فهرست پراکندهٔ حالات با ۱۴ گزینهٔ دسته‌بندی‌شده در چهار گروه و طراحی انتخاب بدون کادر.
- حفظ سازگاری تاریخچهٔ حالات قبلی؛ داده‌های قبلی حذف یا بازنویسی نمی‌شوند.


## 1.0.76.0
- اصلاح ترتیب فید فعالیت‌های اخیر: تمام ثبت‌های حال طرف مقابل ابتدا بر اساس زمان مرتب می‌شوند و سپس ۸ فعالیت تازه نمایش داده می‌شود؛ ترتیب آرایه پس از همگام‌سازی دیگر باعث پنهان‌شدن ثبت‌های جدید نمی‌شود.
- بازبینی قابلیت‌های تقویم شمسی/میلادی، نمایش زمان محلی بر پایه UTC، فرم کار و جلسه، تب‌های حال و محدودیت حذف تاریخچه به مالک.


## 1.0.75.0
- نمایش بازهٔ کامل تاریخ معادل در هدر تقویم دوگانه (روز، ماه و سال برای ابتدا و انتهای بازه) و هماهنگ‌سازی عنوان ماه میلادی با زبان رابط.
- بازبینی و حفظ قابلیت‌های تقویم شمسی/میلادی، زمان‌بندی UTC، فعالیت‌های اخیر، خلاصه حال رابطه و کنترل حذف تاریخچهٔ شخصی.


## 1.0.74.0
- نمایش ساعت‌های برنامه با فرمت خوانای محلی و AM/PM، ذخیرهٔ منطقهٔ زمانی دستگاه ثبت‌کننده و نمایش ساعت معادل در منطقهٔ زمانی طرف مقابل (ایران/ونکوور).
- افزودن چیپ‌های ثبت سریع، حذف فهرست دوم تکراری و افزایش کنتراست دکمهٔ ثبت برنامه.


## 1.0.73.0
- محدودسازی قطعی حذف تک‌آیتمی و گروهی به سوابقی که owner آن‌ها با پروفایل فعلی برابر است؛ جلوگیری از حذف تاریخچه طرف مقابل حتی در صورت شناسهٔ انتخاب‌شدهٔ قدیمی یا دست‌کاری رابط.
- نمایش برچسب مالکیت قفل‌دار در تاریخچهٔ طرف مقابل و مشخص‌کردن حالت فقط‌مشاهده.
- بهبود کنتراست دکمه‌های حذف انتخاب‌شده‌ها و حذف همه؛ حالت غیرفعال با رنگ خنثی و حالت فعال با رنگ و مرزبندی واضح.


## 1.0.72.0
- حذف حالت تکراری «خسته» و نگه‌داشتن یک گزینهٔ یکدست «خسته‌ام»؛ افزودن «در فکر تو»، «مشتاق دیدار»، «شکرگزار» و «استرسی / مضطرب» به ثبت سریع.
- به‌روزرسانی امتیازهای حالات تازه و حفظ سازگاری با تاریخچه‌های قدیمی.
- یکدست‌سازی استیکرها در انتخاب‌گر، کارت حال فعلی و تاریخچه با اندازه، قاب و پس‌زمینهٔ هماهنگ؛ تم صورتی/یاسی کیمیا و آبی/فیروزه‌ای رامین.


## 1.0.71.0
- حذف گزینهٔ احساسی تکراری «دلم برایت تنگ شده» از ثبت سریع حال؛ حالت‌های «نیازمند همراهی» و «حرف بزنیم» برای بیان دقیق‌تر نیاز به حمایت یا ارتباط حفظ شدند.
- همسان‌سازی نسخهٔ جاری README و به‌روزرسانی کش سرویس‌ورکر برای دریافت مطمئن نسخهٔ جدید.


## 1.0.70.0
- افزودن کارت مینیمال «حال رابطه» در خانه با آخرین حال کیمیا و رامین، خلاصه وضعیت و دکمه رفتن مستقیم به نمودار جزئیات.
- تفکیک صفحه «حال ما» به سه چیپ «حال من»، «حال رامین/کیمیا» و «حال رابطه ما»؛ ثبت سریع و تاریخچه شخصی در تب خود فرد و تاریخچه طرف مقابل در تب جداگانه قرار گرفت.
- جمع‌وجورتر شدن فعالیت‌های اخیر با نمایش فرد ثبت‌کننده، نوع آیتم، مقصد و زمان نسبی و افزودن گزینه علامت‌گذاری همه اعلان‌ها به‌عنوان خوانده‌شده.
- حذف حس تکراری «دلتنگ» و جایگزینی با «نیازمند همراهی» و دقیق‌تر شدن برچسب دلتنگی.



## 1.0.69.0
- بازچینی صفحه حال به ترتیب ثبت سریع حال کاربر و مشاهده آخرین حال طرف مقابل، کارت حال رابطه، سپس تاریخچه فشرده.
- افزودن نمودار خطی با دو سری مجزای کیمیا و رامین؛ تجمیع داده بر اساس ساعت (روزانه)، روز (هفتگی/ماهانه) و ماه (سالانه)، با نمایش شکاف‌های بدون داده.
- نمایش چهار مورد اخیر در تاریخچه و گسترش با «مشاهده همه»؛ کنترل‌های حذف شخصی و انتخاب گروهی در دسترس باقی می‌مانند.


## 1.0.68.0
- افزودن مدیریت تاریخچه حال شخصی: حذف تکی، انتخاب و حذف گروهی، و حذف کامل با پیام تأیید؛ آمار حال رابطه پس از هر حذف از نو محاسبه می‌شود.
- موتور خودکار حال رابطه برای روز، هفته، ماه و سال؛ هر روز فقط آخرین ثبت هر نفر در میانگین آن روز لحاظ می‌شود تا ثبت‌های پرتکرار وزن اضافه نگیرند.
- نمایش امتیاز فردی و مشترک از ۰ تا ۱۰۰، تعداد روزهای ثبت‌شده و روند نسبت به بازه قبلی؛ در صورت نبود ثبت یکی از طرفین، امتیاز مشترک پنهان و نقص داده روشن اعلام می‌شود.


## 1.0.67.0
- افزودن فید فعالیت‌های اخیر خانه برای موارد جدید ثبت‌شده توسط طرف مقابل در رؤیاها، خاطرات، دلنوشته‌ها و حال ما؛ با نام ثبت‌کننده، بخش مقصد، زمان نسبی، هدایت مستقیم به مورد، خوانده‌شدن و بستن اعلان.
- وضعیت خوانده‌شدن و اعلان‌های بسته‌شده به‌صورت محلی و جداگانه برای هر پروفایل ذخیره می‌شود؛ نویسنده برای رؤیاهای جدید نیز ثبت می‌شود.

## 1.0.66.0
- تقویم دوگانهٔ شمسی/میلادی با حالت پیش‌فرض متناسب با پروفایل، چینش RTL/LTR، اعداد معادل در خانه‌ها، و نمایش بازهٔ ماه در تقویم دیگر.
- فیلترهای تقویم به چیپ‌های افقی کم‌حجم با کنتراست بهتر تبدیل شدند؛ تاریخ قمری فقط در جزئیات روز انتخاب‌شده دیده می‌شود.
- رویدادهای روزانه با زمان UTC در ظهر محلی و جلسات با زمان شروع/پایان UTC ذخیره می‌شوند؛ داده‌های قدیمی همچنان خوانده می‌شوند.

## 1.0.65.0
- رفع ریشه‌ای نمایش تم رامین با همسان‌سازی CSS فعال و فایل تولیدشونده در زمان build؛ اصلاح به‌روزرسانی کلاس پروفایل هنگام تغییر کاربر، اتصال صریح استایل خانه، فاصله امن بالای ناوبری و گرید چهارستونه حالت‌ها.

## 1.0.64.0
- بهبود بخش حال امروز برای هر دو کاربر با ۱۶ حالت احساس دارای برچسب، چیدمان گرید چهارستونه، برجسته‌سازی انتخاب، و تم شخصی آبی رویال برای رامین و صورتی برای کیمیا؛ ثبت و تاریخچه همچنان از همان ساختار ذخیره‌سازی استفاده می‌کنند.



## 1.0.63.0
- بازطراحی صفحه خانه رامین با چیدمان آزاد و بدون کادر برای عنوان و تاریخ، فاصله امن پایین صفحه، گرادیان روشن آسمانی تا یاسی، کارت فال فیروزه‌ای/آبی رویال/نیلی، دکمه‌های شیشه‌ای و سفید، و رنگ‌بندی یکپارچه آبی برای هدر، منوی فعال و حال رامین.
- حفظ کارت صورتی کیمیا و یکدست‌سازی سلسله‌مراتب متن‌ها.



## 1.0.55.0
- بررسی و یکپارچه‌سازی تم تمام صفحات شخصی و مشترک؛ تثبیت هویت آبی آسمانی/فیروزه‌ای رامین و صورتی/سرخابی کیمیا و پالت مشترک صورتی–یاسی–آبی.
- هماهنگ‌سازی کارت‌ها، فرم‌ها، ناوبری، تقویم، موسیقی، خاطرات، رؤیاها، مالی، تنظیمات، حال روزانه، ابزار رابطه و بازی‌ها با کنتراست خوانا.


## 1.0.54.0
- تم جدید مشترک صورتی، یاسی و آبی آسمانی؛ تم شخصی کیمیا با صورتی/سرخابی و تم رامین با آبی آسمانی/فیروزه‌ای روشن.
- یکپارچه‌سازی رنگ‌ها در بنرها، کارت‌ها، دکمه‌ها، حال امروز و بخش اختلاف‌نظر؛ افزایش خوانایی متن‌ها و یکسان ماندن کارت فال حافظ در هر دو پروفایل.


## 1.0.45.0
- حذف صورتی چرک از تم مشترک؛ انتقال پس‌زمینه‌های صورتی ملایم به یاسی روشن و حفظ قرمز تمشکی برای جزئیات عاشقانه.

## 1.0.44.0
- حذف صورتی چرک از تم مشترک Lavender Love و جایگزینی آن با یاسی روشن؛ حفظ قرمز تمشکی برای جزئیات عاشقانه.

## 1.0.43.0
- بازطراحی تم مشترک به Lavender Love: یاسی و اسطوخودوسی با صورتی چرک و قرمز تمشکی برای جزئیات عاشقانه؛ حذف کامل طلایی، کرمی و بژ.

## 1.0.42.0
- تثبیت سیستم سه‌تمی: کیمیا با صورتی/سرخابی و یاسی/بنفش متوسط، رامین با آبی/سبز روشن، و صفحات مشترک با مرجانی/نارنجی/صورتی/طلایی.
- انتخاب تم بر اساس نقش فعلی و نوع صفحه؛ صفحات مشترک مستقل از حساب کاربر تم مشترک می‌گیرند و کارت فال حافظ در خانه هر دو نفر ظاهر مشترک خود را حفظ می‌کند.
- همگام‌سازی هیچ رکوردی را فقط به خاطر نبودنش روی یک گوشی حذف نمی‌کند؛ فقط حذف دستی کاربر (با زمان) منتقل می‌شود.
- زمان ویرایش برای هر رکورد: ویرایش جدیدتر برنده است و ویرایشِ بعد از حذف، رکورد را نگه می‌دارد.
- بررسی نسخه هنگام آپلود تا دو گوشی هم‌زمان تغییرات هم را بازنویسی نکنند؛ اپ دوباره ادغام و آپلود می‌کند.
- اسکریپت قبل از بازنویسی، ساعتی یک نسخه پشتیبان خصوصی در Drive نگه می‌دارد.
- ذخیره محلی: نوشتن به‌ترتیب، عدم بازنویسی با حالت خالی اگر خواندن ناموفق باشد، و نمایش خطای ذخیره.
- بازیابی ZIP اطلاعات فایل را اضافه می‌کند و چیزی را پاک نمی‌کند.

## 1.0.41.0
- گزارش و پیام خطای کامل برای آپلود و دریافت؛ پنجرهٔ وضعیت با لمس آیکن ابر.
- دکمهٔ آپلود دستی در هدر با شمارش معکوس؛ آپلود خودکار هر ۷ دقیقه (قابل خاموش کردن) و دریافت خودکار هر ۵ دقیقه.
- محدودیت زمان ۴۵ ثانیه برای درخواست به اسکریپت تا چرخش بی‌پایان رخ ندهد.

## 1.0.40.0
- پالت کامل آبی برای نقش رامین و صورتی برای کیمیا؛ بخش‌های مربوط به هر نفر همیشه به رنگ همان نفر.

## 1.0.39.0
- شروع اپ دو مرحله‌ای: انتخاب نقش و اتصال به Google Drive (قابل رد کردن با پیام توضیح).
- پشتیبان کامل ZIP شامل متن‌ها و همهٔ عکس‌ها و بازیابی از همان فایل (فایل‌های JSON قدیمی هم پشتیبانی می‌شوند).
- محدودیت اتصال حداکثر دو گوشی در اسکریپت Drive.
- رفع از دست رفتن اطلاعات واردشده حین همگام‌سازی، رسیدن ویرایش‌های گوشی دیگر و قطع نشدن همگام‌سازی خودکار پس از خطا؛ اسکریپت از جدیدترین فایل Drive استفاده می‌کند.
- چرخش ساعت‌گرد آیکن همگام‌سازی.

## 1.0.38.0
- دکمهٔ ابر بالای صفحه: سبز وقتی به‌روز است، قرمز وقتی آفلاین، آیکن همگام‌سازی وقتی تغییر ذخیره‌نشده هست و چرخش هنگام همگام‌سازی.
- بررسی اینترنت با سه بار تلاش؛ خطای همگام‌سازی خودکار دیگر پیام خطا نشان نمی‌دهد.

## 1.0.37.0
- همگام‌سازی همهٔ بخش‌ها با Drive (خرید، حساب‌ها، سفر، نامه‌ها، کپسول زمان، فیلم/کتاب، کار، رابطه، کوییز، گردونه، اختلاف‌ها)؛ قبلاً این بخش‌ها هنگام همگام‌سازی حذف می‌شدند. حذف رکوردها در همهٔ بخش‌ها به دستگاه دیگر منتقل می‌شود.

## 1.0.36.0
- جایگزینی OAuth گوگل با اسکریپت Google Apps Script؛ اتصال به Drive فقط با آدرس اسکریپت و کلید مخفی، بدون Google Cloud Console.


## 1.0.26.0
- تغییر عنوان کوچک انگلیسی بنر از «A LITTLE WORLD FOR TWO» به «A LITTLE WORLD FOR KIMIA & RAMIN».


## 1.0.25.0
- نمایش شعر و تفسیر فال جاری در بنر بالای خانه؛ هماهنگی خودکار با دکمهٔ «فال تازه».


## 1.0.24.0
- جایگزینی متن بنر خانه با بیت «الا یا ایها الساقی...» از غزل حافظ؛ حفظ گرادیان بنفش/صورتی و امضای دونفره، با تایپوگرافی واکنش‌گرا.


## 1.0.23.0
- بازگرداندن گرادیان بنفش/یاسی زنده به بنر خانه، افزایش کنتراست کارت شعر و ترازکردن دکمه‌ها و چک‌باکس.


## 1.0.22.0
- بازگرداندن بنر خوش‌آمدگویی و مینیمال‌سازی کارت شعر و فال؛ بهبود تراز و ارتفاع کارت‌های حال امروز.


## 1.0.21.0
- بازطراحی صفحه خانه با کارت شعر روزانه، ذخیره شعر در دلنوشته‌ها، نمایش حال مستقل دو نفر، کارت‌های شاعرانه رؤیا و خاطره و پیام متناسب با زمان روز.


## Current release

**1.0.67.0** — 2026-12-08

- Home now includes a recent-activity feed for partner-created dreams, memories, letters, and mood check-ins, with author, destination, relative time, direct navigation, read state, and dismiss controls.
- Read/dismiss state is stored locally per profile; new dreams record their author.

**Previous release: 1.0.2.0** — 2026-12-02

- Added separate period/PMS tracking, manual start/end dates, configurable PMS duration, cycle history, average cycle length, and estimated next-period/PMS windows.
- Added Persian/Gregorian/Umm al-Qura Hijri date display, common calendar occasions, and a gentle message composer for Ramin.
- Period history is stored locally on the device and excluded from shared Google Drive sync.
- Added edit and delete controls for memories.
- Memory deletions are retained as sync markers so removed memories do not reappear on the other device.\n\n- Added dream deletion with a confirmation prompt.\n- Added deletion markers so a removed dream does not reappear when the two devices synchronize.\n\n- Added a delete control to every dream, with a confirmation prompt to prevent accidental removal.

- Fixed false offline detection on browsers/PWAs by checking reachability against the app origin before syncing.
- Re-enabled manual Drive sync attempts when the browser's `navigator.onLine` value is inaccurate.
- Established the mandatory four-component version format.

## 1.0.1.9 — 2026-12-02
- Upgraded Memories to themed albums; each memory can contain up to 10 photos.
- Added in-browser image resizing and JPEG compression before saving, plus a full-screen viewer with photo navigation, date, and memory text.

## 1.0.2.0 — 2026-12-02
- Added separate cycle and PMS tracking, manual period start/end dates, editable PMS days, history, average cycle duration, and approximate forecast indicators. Cycle history is kept only on the current device and is excluded from shared Drive sync.
- Added period/PMS day status, a gentle message composer for Ramin, dual-calendar date display, Umm al-Qura Hijri dates, and common solar/Gregorian/Hijri occasion labels.

## Permanent version format

The product version **must always contain exactly four numeric components**:

```text
MAJOR.MINOR.PATCH.BUILD
```

Example: `1.0.1.0`.

- **MAJOR**: incompatible or major product changes.
- **MINOR**: backward-compatible feature additions.
- **PATCH**: backward-compatible fixes.
- **BUILD**: small release/build increments within the same patch.

When a component is incremented, reset every component to its right to zero. Do not omit components or add text suffixes.

## Files that must stay synchronized

For every release, update all of these in the same change:

1. `src/version.ts` — authoritative `APP_VERSION` used by the app UI.
2. `package.json` — custom `appVersion` field.
3. `README.md` — current app version.
4. This file — current release and release notes.

The standard npm `version` field in `package.json` must remain valid three-component SemVer (for this release: `1.0.1`). npm tooling does not accept the four-component product version in that field. The four-component `appVersion` is the product's authoritative release version.


## 1.0.1.4
- In the Dreams section, press and hold a dream for about 550 ms to reveal the delete action; the action still asks for confirmation before deleting.


## 1.0.1.5 — 2026-12-02
- Added a Persian/English language selector, with the selected language saved on each device.
- Replaced generic partner labels with Kimia and Ramin.


## 1.0.56.0
- Separate daily Hafez fortunes and saved-state tracking by active profile (Kimia / Ramin).
\n\n## 1.0.57.0\n- Ramin theme now uses the exact supplied pink-to-blue gradient palette; page headings and separators share consistent soft gradient and lavender-blue borders.\n