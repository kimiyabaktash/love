import { Bell, BookHeart, Heart, Images, Home, SunMoon, Smile, Dices, Sparkles, Gift, Music2, CalendarDays, Wallet, Settings, Send } from './icons.js';
const _jsx = (type, props, key) => React.createElement(type, key == null ? props : {...props,key})
const _jsxs = _jsx, _Fragment = React.Fragment
export function SyncArrowsIcon({
  size = 22,
  busy = false,
  state
}) {
  const heart = 'M12 21s-6.7-4.3-9.3-8.1C.9 10 2.5 6.5 5.8 6.5c2 0 3.4 1.1 4.2 2.4.8-1.3 2.2-2.4 4.2-2.4 3.3 0 4.9 3.5 3.1 6.4C18.7 16.7 12 21 12 21z';
  const badge = state === 'download' ? '↓' : state === 'upload' ? '↑' : state === 'done' ? '✓' : state === 'error' ? '!' : state === 'pending' ? '•' : '';
  const badgeColor = state === 'done' ? '#22C55E' : state === 'error' ? '#F43F5E' : state === 'pending' ? '#F59E0B' : '#0EA5E9';
  return _jsxs("svg", {
    className: 'love-sync-icon' + (busy ? ' is-syncing' : '') + (state ? ' sync-state-' + state : ''),
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    "aria-hidden": "true",
    children: [_jsxs("g", {
      className: "love-sync-orbit",
      fill: "none",
      strokeLinecap: "round",
      children: [_jsx("path", {
        d: "M4.1 8.7A8.8 8.8 0 0 1 17.8 4.2",
        stroke: "#F472B6",
        strokeWidth: "1.7"
      }), _jsx("path", {
        d: "M19.9 15.3A8.8 8.8 0 0 1 6.2 19.8",
        stroke: "#38BDF8",
        strokeWidth: "1.7"
      }), _jsx("circle", {
        cx: "18.6",
        cy: "4.7",
        r: "1.25",
        fill: "#F9A8D4",
        stroke: "none"
      }), _jsx("circle", {
        cx: "5.4",
        cy: "19.3",
        r: "1.25",
        fill: "#7DD3FC",
        stroke: "none"
      })]
    }), _jsx("path", {
      d: heart,
      transform: "translate(1.1 3.4) scale(.62)",
      fill: "#EC4899"
    }), _jsx("path", {
      d: heart,
      transform: "translate(8.1 1.5) scale(.58)",
      fill: "#38BDF8",
      opacity: ".94"
    }), badge && _jsxs("g", {
      className: "love-sync-badge",
      children: [_jsx("circle", {
        cx: "19",
        cy: "19",
        r: "4.4",
        fill: badgeColor,
        stroke: "#fff",
        strokeWidth: "1.4"
      }), _jsx("text", {
        x: "19",
        y: "19.2",
        textAnchor: "middle",
        dominantBaseline: "central",
        fontSize: state === 'pending' ? '9' : '7.5',
        fontWeight: "900",
        fill: "#fff",
        children: badge
      })]
    })]
  });
}
const APP_VERSION = '1.0.338.0';
export function Shell({
  section,
  setSection,
  setSharedTab,
  children,
  unreadActivityCount,
  profile,
  tr,
  language
}) {
  const [navOpen, setOpen] = React.useState(false);
  const [heartTooltip, setHeartTooltip] = React.useState('visible');
  const setNavDrawer = value => {
    setHeartTooltip('hidden');
    setOpen(value);
  };
  React.useEffect(() => {
    const fade = window.setTimeout(() => setHeartTooltip('fading'), 3000);
    const hide = window.setTimeout(() => setHeartTooltip('hidden'), 3400);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(hide);
    };
  }, []);
  React.useEffect(() => {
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
    id: 'mood',
    label: tr('حال دل ما', 'Our Hearts'),
    icon: Smile
  }, {
    id: 'memories',
    label: tr('خاطرات ما', 'Our Memories'),
    icon: Images
  }, {
    id: 'fun',
    label: tr('بازی و سرگرمی', 'Games & Fun'),
    icon: Dices
  }, {
    id: 'dreams',
    label: tr('رؤیاهای ما', 'Our Dreams'),
    icon: Sparkles
  }, {
    id: 'love',
    label: tr('هدیه‌های عاشقانه', 'Love Gifts'),
    icon: Gift
  }, {
    id: 'music',
    label: tr('کتابخانه‌ی عشق', 'Love Library'),
    icon: Music2
  }, {
    id: 'dates',
    label: tr('تقویم ما', 'Our Calendar'),
    icon: CalendarDays
  }, {
    id: 'money',
    label: tr('حساب مشترک ما', 'Our Shared Account'),
    icon: Wallet
  }, {
    id: 'shared',
    label: tr('نامه و دلنوشته', 'Letters & Notes'),
    icon: BookHeart
  }, {
    id: 'settings',
    label: tr('تنظیمات', 'Settings'),
    icon: Settings
  }];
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
  return _jsxs("main", {
    className: 'app-shell ' + (section === 'home' ? 'home-view' : ''),
    lang: language,
    dir: language === 'fa' ? 'rtl' : 'ltr',
    children: [_jsxs("header", {
      className: "topbar",
      children: [_jsxs("div", {
        className: "brand",
        children: [_jsx("img", {
          className: "brand-logo",
          src: "../public/infinite-love-exact.webp",
          alt: ""
        }), _jsxs("div", {
          className: "brand-copy",
          children: [_jsxs("strong", {
            dir: "auto",
            children: ["Infinite Love ", _jsx("span", {
              className: "brand-separator",
              children: "|"
            }), " \u0639\u0634\u0642 \u0628\u06CC\u200C\u0646\u0647\u0627\u06CC\u062A"]
          }), _jsxs("small", {
            children: ["\u0646\u0633\u062E\u0647 ", APP_VERSION, " \xB7 Our Infinite Love World"]
          })]
        })]
      }), _jsxs("div", {
        className: "top-actions",
        children: [_jsxs("button", {
          type: "button",
          className: "home-bell",
          "aria-label": tr('تازه‌های ما', 'Our latest'),
          onClick: () => setSection('activity'),
          children: [_jsx(Bell, {
            size: 19
          }), unreadActivityCount > 0 && _jsx("span", {
            className: "home-bell-badge",
            children: language === 'fa' ? toFaDigits(unreadActivityCount) : unreadActivityCount
          })]
        }), _jsxs("button", {
          type: "button",
          className: 'sync-pill sync-action ' + (!online ? 'sync-offline' : syncing ? 'sync-busy' : driveError ? 'sync-offline' : needsSync ? 'sync-pending' : 'sync-ok'),
          onClick: () => setShowSyncLog(true),
          title: !online ? tr('آفلاین؛ اطلاعات دریافت نشده است', 'Offline; updates not received') : syncing ? syncKind === 'download' ? tr('در حال دریافت اطلاعات…', 'Receiving updates…') : tr('در حال آپلود اطلاعات…', 'Uploading updates…') : driveError ? tr('همگام‌سازی انجام نشد؛ برای دیدن علت بزن', 'Sync failed; tap for details') : needsSync ? tr('تغییرات هنوز همگام نشده‌اند', 'Changes not synced yet') : tr('همه‌چیز دریافت و همگام شده است', 'Everything is received and synced'),
          "aria-label": !online ? tr('آفلاین؛ اطلاعات دریافت نشده است', 'Offline; updates not received') : syncing ? syncKind === 'download' ? tr('در حال دریافت اطلاعات', 'Receiving updates') : tr('در حال آپلود اطلاعات', 'Uploading updates') : driveError ? tr('همگام‌سازی انجام نشد', 'Sync failed') : needsSync ? tr('تغییرات هنوز همگام نشده‌اند', 'Changes not synced yet') : tr('همه‌چیز دریافت و همگام شده است', 'Everything is received and synced'),
          children: [_jsx(SyncArrowsIcon, {
            busy: syncing,
            state: !online || driveError ? 'error' : syncing ? syncKind === 'download' ? 'download' : 'upload' : needsSync ? 'pending' : 'done'
          }), _jsx("span", {
            className: "sync-label",
            children: !online ? tr('آفلاین', 'Offline') : syncing ? syncKind === 'download' ? tr('دریافت…', 'Updating…') : tr('آپلود…', 'Uploading…') : driveError ? tr('خطا', 'Error') : needsSync ? tr('ذخیره‌نشده', 'Unsaved') : tr('به‌روز', 'Up to date')
          })]
        }), _jsxs("button", {
          type: "button",
          className: "sync-pill upload-now",
          disabled: syncing,
          onClick: () => void syncWithDrive(true, 'upload'),
          title: tr('آپلود دستی همین الان', 'Upload now'),
          children: [_jsx(Send, {
            size: 14
          }), _jsx("span", {
            children: autoUpload && driveSession ? (() => {
              const left = Math.max(0, Math.ceil((nextUploadAt - clock) / 1000));
              return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
            })() : tr('آپلود', 'Upload')
          })]
        }), _jsxs("span", {
          className: 'profile-indicator ' + (profile === 'Kimia' ? 'profile-kimia' : 'profile-ramin'),
          children: [_jsx("span", {
            className: "profile-heart",
            "aria-hidden": "true",
            children: profile === 'Kimia' ? '🩷' : '🩵'
          }), " ", profile === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')]
        })]
      })]
    }), children, navOpen && _jsx("button", {
      type: "button",
      className: "nav-heart-backdrop",
      "aria-hidden": "true",
      tabIndex: -1,
      onClick: () => setNavDrawer(false)
    }), _jsxs("nav", {
      className: 'bottom-nav bottom-nav-heartmenu ' + (navOpen ? 'is-open' : 'is-closed'),
      "aria-label": tr('بخش‌های برنامه', 'All app sections'),
      children: [_jsxs("button", {
        type: "button",
        className: 'nav-heart-toggle' + (section === 'home' ? ' is-home' : ''),
        "aria-expanded": navOpen,
        "aria-label": tr('منوی عشق', 'Love menu'),
        onClick: () => setNavDrawer(!navOpen),
        children: [_jsxs("span", {
          className: "nav-heart-badge",
          "aria-hidden": "true",
          children: [_jsx(Heart, {
            size: 44,
            fill: "currentColor"
          }), _jsx(Home, {
            size: 16,
            className: "nav-heart-home-icon"
          }), unreadActivityCount > 0 && _jsx("i", {
            className: "nav-unread-badge",
            children: language === 'fa' ? toFaDigits(unreadActivityCount) : unreadActivityCount
          })]
        }), heartTooltip !== 'hidden' && _jsxs("span", {
          className: 'nav-heart-label nav-heart-tooltip' + (heartTooltip === 'fading' ? ' is-fading' : ''),
          role: "tooltip",
          children: [_jsx("span", {
            className: "nav-heart-label-text",
            children: tr('منوی عشق', 'Love menu')
          }), _jsx("span", {
            className: "nav-heart-label-emoji",
            "aria-hidden": "true",
            children: "\uD83D\uDC97"
          })]
        })]
      }), _jsx("div", {
        className: "nav-heart-panel",
        "aria-hidden": !navOpen,
        children: _jsx("div", {
          className: "nav-tiles",
          children: nav.map(item => {
            const Icon = item.icon;
            return _jsxs("button", {
              type: "button",
              tabIndex: navOpen ? 0 : -1,
              "aria-current": section === item.id ? 'page' : undefined,
              className: 'nav-tile nav-tile-' + item.id + (section === item.id ? ' active' : ''),
              onClick: () => goSection(item.id),
              children: [_jsx(Icon, {
                size: 19
              }), _jsx("span", {
                className: item.label.length > 11 ? 'nav-label-long' : undefined,
                children: item.label
              }), item.id === 'home' && unreadActivityCount > 0 && _jsx("i", {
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
