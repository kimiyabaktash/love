Kimia.define("components/ThemeSettings", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = ThemeSettings;
var _react = get("react");
var _lucideReact = get("icons");
var _jsxRuntime = get("jsx");
const PRESETS = [{
  id: 'cream-rose',
  label: 'طیف امضای ما',
  colors: {
    bgApp: '#FFF4FA',
    bgSurface: '#FFFFFF',
    bgSubtle: '#F4EEFF',
    accentPrimary: '#A855F7',
    accentSecondary: '#38BDF8',
    borderSoft: '#EAD7F0',
    textPrimary: '#2B1230',
    textMuted: '#624B66'
  }
}, {
  id: 'lilac-cloud',
  label: 'صورتی کیمیا',
  colors: {
    bgApp: '#FFF0F7',
    bgSurface: '#FFFFFF',
    bgSubtle: '#FFE0EF',
    accentPrimary: '#E91E8C',
    accentSecondary: '#FF4FA3',
    borderSoft: '#F7C7DF',
    textPrimary: '#2B1230',
    textMuted: '#75435F'
  }
}, {
  id: 'sage-calm',
  label: 'آبی رامین',
  colors: {
    bgApp: '#EFF9FF',
    bgSurface: '#FFFFFF',
    bgSubtle: '#E0F2FE',
    accentPrimary: '#0284C7',
    accentSecondary: '#38BDF8',
    borderSoft: '#BDE5F8',
    textPrimary: '#2B1230',
    textMuted: '#365B70'
  }
}, {
  id: 'powder-blue',
  label: 'بنفش مشترک',
  colors: {
    bgApp: '#F7F0FF',
    bgSurface: '#FFFFFF',
    bgSubtle: '#EDE2FF',
    accentPrimary: '#9333EA',
    accentSecondary: '#C084FC',
    borderSoft: '#DDC6F4',
    textPrimary: '#2B1230',
    textMuted: '#5F4778'
  }
}];
const STORAGE_KEY = 'infinite-love-theme-v1';
const DEFAULT_THEME = {
  preset: 'cream-rose',
  ...PRESETS[0].colors,
  darkMode: false
};
function readTheme() {
  try {
    var _parsed$darkMode, _parsed$darkMode2;
    const raw = session.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw);
    const savedPreset = PRESETS.find(item => item.id === parsed.preset);
    if (savedPreset) return {
      ...DEFAULT_THEME,
      ...savedPreset.colors,
      preset: savedPreset.id,
      darkMode: (_parsed$darkMode = parsed.darkMode) !== null && _parsed$darkMode !== void 0 ? _parsed$darkMode : false
    };
    // Legacy custom/global pickers were removed: they could clash with per-section themes.
    return {
      ...DEFAULT_THEME,
      darkMode: (_parsed$darkMode2 = parsed.darkMode) !== null && _parsed$darkMode2 !== void 0 ? _parsed$darkMode2 : false
    };
  } catch {
    return DEFAULT_THEME;
  }
}
function applyTheme(theme) {
  var _document$querySelect;
  const root = document.documentElement;
  const dark = theme.darkMode;
  const values = {
    '--bg-app': dark ? '#1C111D' : theme.bgApp,
    '--bg-surface': dark ? '#2B1C2E' : theme.bgSurface,
    '--bg-subtle': dark ? '#35243A' : theme.bgSubtle,
    '--accent-primary': theme.accentPrimary,
    '--accent-secondary': theme.accentSecondary,
    '--border-soft': dark ? '#553D57' : theme.borderSoft,
    '--text-primary': dark ? '#FFF6F9' : theme.textPrimary,
    '--text-muted': dark ? '#E9D2E0' : theme.textMuted
  };
  Object.entries(values).forEach(([key, value]) => root.style.setProperty(key, value))
  // Section palettes are global design tokens, never derived from the active profile or local accent picker.
  ;
  ['--section-accent', '--section-soft', '--section-soft-2', '--section-border'].forEach(key => root.style.removeProperty(key));
  root.dataset.theme = dark ? 'dark' : 'light';
  root.style.colorScheme = dark ? 'dark' : 'light';
  (_document$querySelect = document.querySelector('meta[name="theme-color"]')) === null || _document$querySelect === void 0 || _document$querySelect.setAttribute('content', values['--bg-app']);
}
function ThemeSettings({
  language
}) {
  const [theme, setTheme] = (0, _react.useState)(readTheme);
  const fa = language === 'fa';
  (0, _react.useEffect)(() => {
    applyTheme(theme);
    session.setItem(STORAGE_KEY, JSON.stringify(theme));
  }, [theme]);
  const choosePreset = id => {
    const preset = PRESETS.find(item => item.id === id);
    if (preset) setTheme(current => ({
      ...current,
      preset: preset.id,
      ...preset.colors
    }));
  };
  const toggleDark = () => setTheme(current => ({
    ...current,
    darkMode: !current.darkMode
  }));
  return (0, _jsxRuntime.jsxs)("section", {
    className: "theme-settings-panel",
    "aria-labelledby": "theme-settings-title",
    dir: fa ? 'rtl' : 'ltr',
    children: [(0, _jsxRuntime.jsxs)("div", {
      className: "theme-settings-heading",
      children: [(0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("span", {
          className: "theme-settings-kicker",
          children: fa ? 'ظاهر برنامه' : 'APP APPEARANCE'
        }), (0, _jsxRuntime.jsx)("h4", {
          id: "theme-settings-title",
          children: fa ? 'رنگ و تم برنامه' : 'Theme & colors'
        }), (0, _jsxRuntime.jsx)("p", {
          children: fa ? 'فقط یکی از ترکیب‌های هماهنگ آماده را انتخاب کن؛ رنگ مخصوص هر بخش سر جایش می‌ماند و این انتخاب فقط رنگ اصلی و پس‌زمینه‌ی کلی اپ را ملایم تغییر می‌دهد. روی همین دستگاه ذخیره می‌شود.' : 'Pick a harmonious preset. Each section keeps its own colors; this only gently changes the global accent and background, saved on this device.'
        })]
      }), (0, _jsxRuntime.jsx)("span", {
        className: "theme-preview-dot",
        style: {
          background: `linear-gradient(135deg,${theme.accentPrimary},${theme.accentSecondary})`
        },
        children: "\u221E"
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "theme-mode-row",
      children: [(0, _jsxRuntime.jsx)("span", {
        className: "theme-control-label",
        children: fa ? 'حالت نمایش' : 'Display mode'
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: "theme-mode-toggle",
        onClick: toggleDark,
        "aria-pressed": theme.darkMode,
        "aria-label": fa ? theme.darkMode ? 'فعال‌کردن حالت روشن' : 'فعال‌کردن حالت تیره' : theme.darkMode ? 'Switch to light mode' : 'Switch to dark mode',
        children: [theme.darkMode ? (0, _jsxRuntime.jsx)(_lucideReact.Sun, {
          size: 17
        }) : (0, _jsxRuntime.jsx)(_lucideReact.Moon, {
          size: 17
        }), (0, _jsxRuntime.jsx)("span", {
          children: fa ? theme.darkMode ? 'حالت روشن' : 'حالت تیره' : theme.darkMode ? 'Light mode' : 'Dark mode'
        })]
      })]
    }), (0, _jsxRuntime.jsx)("span", {
      className: "theme-control-label theme-presets-label",
      children: fa ? 'ترکیب‌های آماده' : 'Curated palettes'
    }), (0, _jsxRuntime.jsx)("div", {
      className: "theme-preset-grid",
      children: PRESETS.map(preset => (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: 'theme-preset ' + (theme.preset === preset.id ? 'active' : ''),
        onClick: () => choosePreset(preset.id),
        "aria-pressed": theme.preset === preset.id,
        children: [(0, _jsxRuntime.jsxs)("span", {
          className: "theme-preset-swatches",
          children: [(0, _jsxRuntime.jsx)("i", {
            style: {
              background: preset.colors.bgApp
            }
          }), (0, _jsxRuntime.jsx)("i", {
            style: {
              background: preset.colors.bgSurface
            }
          }), (0, _jsxRuntime.jsx)("i", {
            style: {
              background: preset.colors.accentPrimary
            }
          })]
        }), (0, _jsxRuntime.jsx)("b", {
          children: fa ? preset.label : {
            'cream-rose': 'Our signature gradient',
            'lilac-cloud': 'Kimia · pink',
            'sage-calm': 'Ramin · sky blue',
            'powder-blue': 'Shared · violet'
          }[preset.id]
        })]
      }, preset.id))
    }), (0, _jsxRuntime.jsx)("button", {
      type: "button",
      className: "theme-reset-button",
      onClick: () => setTheme({
        ...DEFAULT_THEME
      }),
      children: fa ? 'بازگشت به تم متعادل پیش‌فرض' : 'Restore balanced default'
    })]
  });
}

})
