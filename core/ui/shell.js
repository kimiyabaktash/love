import { Bell, BookHeart, Heart, Images, Home, SunMoon, Smile, Dices, Sparkles, Gift, Music2, CalendarDays, Wallet, Settings, Send } from './icons.js';
export function SyncArrowsIcon({
  size = 22,
  busy = false,
  state
}) {
  // 1.0.352.0 model 2 (heart + rotating arrows); 1.0.353.0 — Kimiya:
  // «کل رنگ آیکون عوض بشه این نقطه رو بردار» — no badge dot; the WHOLE
  // icon (heart + both arrows, shades of one hue) takes the state color:
  // pending amber, done green, upload/download blue, error/offline red.
  const colors = state === 'pending' ? {
    heart: '#F59E0B',
    a: '#D97706',
    b: '#FBBF24'
  } : state === 'done' ? {
    heart: '#22C55E',
    a: '#16A34A',
    b: '#4ADE80'
  } : state === 'error' ? {
    heart: '#F43F5E',
    a: '#E11D48',
    b: '#FB7185'
  } : {
    heart: '#0EA5E9',
    a: '#0284C7',
    b: '#38BDF8'
  };
  return Dom.element("svg", {
    className: 'love-sync-icon' + (busy ? ' is-syncing' : '') + (state ? ' sync-state-' + state : ''),
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    "aria-hidden": "true",
    children: [Dom.element("g", {
      className: "love-sync-orbit",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      children: [Dom.element("path", {
        d: "M20 12a8 8 0 0 1-13.7 5.6",
        stroke: colors.b,
        strokeWidth: "1.9"
      }), Dom.element("path", {
        d: "M4 12a8 8 0 0 1 13.7-5.6",
        stroke: colors.a,
        strokeWidth: "1.9"
      }), Dom.element("path", {
        d: "M18.2 3.4v3.4h-3.4",
        stroke: colors.a,
        strokeWidth: "1.9"
      }), Dom.element("path", {
        d: "M5.8 20.6v-3.4h3.4",
        stroke: colors.b,
        strokeWidth: "1.9"
      })]
    }), Dom.element("path", {
      d: "M12 16.8c-2.9-2.3-4.9-4.2-4.9-6.3 0-1.5 1.1-2.7 2.5-2.7 1 0 1.9.5 2.4 1.3.5-.8 1.4-1.3 2.4-1.3 1.4 0 2.5 1.2 2.5 2.7 0 2.1-2 4-4.9 6.3z",
      fill: colors.heart
    })]
  });
}
const APP_VERSION = '1.0.361.1';
export function Shell({
  section,
  setSection,
  setSharedTab,
  children,
  syncNotice,
  unreadActivityCount,
  profile,
  tr,
  language
}) {
  const [navOpen, setOpen] = ViewState.state(false);
  const [heartTooltip, setHeartTooltip] = ViewState.state('visible');
  const setNavDrawer = value => {
    setHeartTooltip('hidden');
    setOpen(value);
  };
  ViewState.watch(() => {
    const fade = window.setTimeout(() => setHeartTooltip('fading'), 3000);
    const hide = window.setTimeout(() => setHeartTooltip('hidden'), 3400);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(hide);
    };
  }, []);
  ViewState.watch(() => {
    const escape = e => {
      if (e.key === 'Escape') setNavDrawer(false);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
const nav = [{
  id: 'home',
  label: tr('خانه‌ی عشق', 'Love Home'),
  icon: Home
}, {
  id: 'sky',
  label: tr('آسمان عشق', 'Sky of Love'),
  icon: SunMoon
}, {
  id: 'dates',
  label: tr('تقویم ما', 'Our Calendar'),
  icon: CalendarDays
}, {
  id: 'mood',
  label: tr('حال دل ما', 'Our Hearts'),
  icon: Smile
}, {
  id: 'shared',
  label: tr('نامه و دلنوشته', 'Letters & Notes'),
  icon: BookHeart
}, {
  id: 'love',
  label: tr('هدیه‌های عاشقانه', 'Love Gifts'),
  icon: Gift
}, {
  id: 'memories',
  label: tr('خاطرات ما', 'Our Memories'),
  icon: Images
}, {
  id: 'music',
  label: tr('کتابخانه‌ی عشق', 'Love Library'),
  icon: Music2
}, {
  id: 'dreams',
  label: tr('رؤیاهای ما', 'Our Dreams'),
  icon: Sparkles
}, {
  id: 'fun',
  label: tr('بازی و سرگرمی', 'Games & Fun'),
  icon: Dices
}, {
  id: 'money',
  label: tr('حساب مشترک ما', 'Our Shared Account'),
  icon: Wallet
}, {
  id: 'settings',
  label: tr('تنظیمات', 'Settings'),
  icon: Settings
}];

  const syncKind = null, driveSession = false, nextUploadAt = 0, clock = Date.now();
  const online = false,
    syncing = false,
    driveError = false,
    needsSync = false,
    autoUpload = false;
  const setShowSyncLog = () => window.alert('اتصال و پشتیبان‌گیری هنوز فعال نیست.');
  const syncWithDrive = setShowSyncLog;
  const toFaDigits = n => n.toLocaleString('fa');
  function goSection(id) {
    if (id === 'shared') setSharedTab('letters')
    setNavDrawer(false);
    setSection(id);
  }
  return Dom.element("main", {
    className: 'app-shell ' + (section === 'home' ? 'home-view' : ''),
    lang: language,
    dir: language === 'fa' ? 'rtl' : 'ltr',
    children: [Dom.element("header", {
      className: "topbar",
      children: [Dom.element("div", {
        className: "brand",
        children: [Dom.element("img", {
          className: "brand-logo",
          src: "./core/public/infinite-love-exact.webp",
          alt: ""
        }), Dom.element("div", {
          className: "brand-copy",
          children: [Dom.element("strong", {
            dir: "auto",
            children: ["Infinite Love ", Dom.element("span", {
              className: "brand-separator",
              children: "|"
            }), " \u0639\u0634\u0642 \u0628\u06CC\u200C\u0646\u0647\u0627\u06CC\u062A"]
          }), Dom.element("small", {
            children: ["\u0646\u0633\u062E\u0647 ", APP_VERSION, " \xB7 Our Infinite Love World"]
          })]
        })]
      }), Dom.element("div", {
        className: "top-actions",
        children: [Dom.element("button", {
          type: "button",
          className: "home-bell",
          "aria-label": tr('تازه‌های ما', 'Our latest'),
          onClick: () => setSection('activity'),
          children: [Dom.element(Bell, {
            size: 19
          }), unreadActivityCount > 0 && Dom.element("span", {
            className: "home-bell-badge",
            children: language === 'fa' ? toFaDigits(unreadActivityCount) : unreadActivityCount
          })]
        }), Dom.element("button", {
          type: "button",
          className: 'sync-pill sync-action ' + (!online ? 'sync-offline' : syncing ? 'sync-busy' : driveError ? 'sync-offline' : needsSync ? 'sync-pending' : 'sync-ok'),
          onClick: () => setShowSyncLog(true),
          title: !online ? tr('آفلاین؛ اطلاعات دریافت نشده است', 'Offline; updates not received') : syncing ? syncKind === 'download' ? tr('در حال دریافت اطلاعات…', 'Receiving updates…') : tr('در حال آپلود اطلاعات…', 'Uploading updates…') : driveError ? tr('همگام‌سازی انجام نشد؛ برای دیدن علت بزن', 'Sync failed; tap for details') : needsSync ? tr('تغییرات هنوز همگام نشده‌اند', 'Changes not synced yet') : tr('همه‌چیز دریافت و همگام شده است', 'Everything is received and synced'),
          "aria-label": !online ? tr('آفلاین؛ اطلاعات دریافت نشده است', 'Offline; updates not received') : syncing ? syncKind === 'download' ? tr('در حال دریافت اطلاعات', 'Receiving updates') : tr('در حال آپلود اطلاعات', 'Uploading updates') : driveError ? tr('همگام‌سازی انجام نشد', 'Sync failed') : needsSync ? tr('تغییرات هنوز همگام نشده‌اند', 'Changes not synced yet') : tr('همه‌چیز دریافت و همگام شده است', 'Everything is received and synced'),
          children: [Dom.element(SyncArrowsIcon, {
            busy: syncing,
            state: !online || driveError ? 'error' : syncing ? syncKind === 'download' ? 'download' : 'upload' : needsSync ? 'pending' : 'done'
          }), Dom.element("span", {
            className: "sync-label",
            children: !online ? tr('آفلاین', 'Offline') : syncing ? syncKind === 'download' ? tr('دریافت…', 'Updating…') : tr('آپلود…', 'Uploading…') : driveError ? tr('خطا', 'Error') : needsSync ? tr('ذخیره‌نشده', 'Unsaved') : tr('به‌روز', 'Up to date')
          })]
        }), Dom.element("button", {
          type: "button",
          className: "sync-pill upload-now",
          disabled: syncing,
          onClick: () => void syncWithDrive(true, 'upload'),
          title: tr('آپلود دستی همین الان', 'Upload now'),
          children: [Dom.element(Send, {
            size: 14
          }), Dom.element("span", {
            children: autoUpload && driveSession ? (() => {
              const left = Math.max(0, Math.ceil((nextUploadAt - clock) / 1000));
              return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
            })() : tr('آپلود', 'Upload')
          })]
        }), Dom.element("span", {
          className: 'profile-indicator ' + (profile === 'Kimia' ? 'profile-kimia' : 'profile-ramin'),
          children: [Dom.element("span", {
            className: "profile-heart",
            "aria-hidden": "true",
            children: profile === 'Kimia' ? '🩷' : '🩵'
          }), " ", profile === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')]
        })]
      })]
    }), syncNotice && Dom.element("div",{className:"sync-notice",role:"status",children:syncNotice}), children, navOpen && Dom.element("button", {
      type: "button",
      className: "nav-heart-backdrop",
      "aria-hidden": "true",
      tabIndex: -1,
      onClick: () => setNavDrawer(false)
    }), Dom.element("nav", {
      className: 'bottom-nav bottom-nav-heartmenu ' + (navOpen ? 'is-open' : 'is-closed'),
      "aria-label": tr('بخش‌های برنامه', 'All app sections'),
      children: [Dom.element("button", {
        type: "button",
        className: 'nav-heart-toggle' + (section === 'home' ? ' is-home' : ''),
        "aria-expanded": navOpen,
        "aria-label": tr('منوی عشق', 'Love menu'),
        onClick: () => setNavDrawer(!navOpen),
        children: [Dom.element("span", {
          className: "nav-heart-badge",
          "aria-hidden": "true",
          children: [Dom.element(Heart, {
            size: 44,
            fill: "currentColor"
          }), Dom.element(Home, {
            size: 16,
            className: "nav-heart-home-icon"
          }), unreadActivityCount > 0 && Dom.element("i", {
            className: "nav-unread-badge",
            children: language === 'fa' ? toFaDigits(unreadActivityCount) : unreadActivityCount
          })]
        }), heartTooltip !== 'hidden' && Dom.element("span", {
          className: 'nav-heart-label nav-heart-tooltip' + (heartTooltip === 'fading' ? ' is-fading' : ''),
          role: "tooltip",
          children: [Dom.element("span", {
            className: "nav-heart-label-text",
            children: tr('منوی عشق', 'Love menu')
          }), Dom.element("span", {
            className: "nav-heart-label-emoji",
            "aria-hidden": "true",
            children: "\uD83D\uDC97"
          })]
        })]
      }), Dom.element("div", {
        className: "nav-heart-panel",
        "aria-hidden": !navOpen,
        children: Dom.element("div", {
          className: "nav-tiles",
          children: nav.map(item => {
            const Icon = item.icon;
            return Dom.element("button", {
              type: "button",
              tabIndex: navOpen ? 0 : -1,
              "aria-current": section === item.id ? 'page' : undefined,
              className: 'nav-tile nav-tile-' + item.id + (section === item.id ? ' active' : ''),
              onClick: () => goSection(item.id),
              children: [Dom.element(Icon, {
                size: 19
              }), Dom.element("span", {
                className: item.label.length > 11 ? 'nav-label-long' : undefined,
                children: item.label
              }), item.id === 'home' && unreadActivityCount > 0 && Dom.element("i", {
                className: "nav-tile-badge",
                children: language === 'fa' ? toFaDigits(unreadActivityCount) : unreadActivityCount
              })]
            }, item.id);
          })
        })
      })]
    })]
  });
}
