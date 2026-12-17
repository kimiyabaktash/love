
Kimia.define("tabs/settings/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
function useModel(props) {
  const {
    setSection,
    profile,
    language,
    changeLanguage,
    tr,
    data,
    setDataRaw,
    setShowProfileModal,
    periodCycles,
    setPeriodCycles,
    syncWithDrive,
    driveSession,
    driveKey,
    setDriveKey,
    driveUrl,
    setDriveUrl,
    online,
    driveStatus,
    driveError,
    syncing,
    lastSynced
  } = props;
  const [backupNotice, setBackupNotice] = (0, _react.useState)('');
  return {
    setSection,
    language,
    profile,
    setShowProfileModal,
    tr,
    changeLanguage,
    data,
    setDataRaw,
    online,
    driveUrl,
    setDriveUrl,
    driveKey,
    setDriveKey,
    driveSession,
    lastSynced,
    driveStatus,
    driveError,
    syncing,
    periodCycles,
    setPeriodCycles,
    backupNotice,
    setBackupNotice,
    syncWithDrive
  };
}

})

Kimia.define("tabs/settings/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = SettingsTab;
var _lucideReact = get("icons");
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _ThemeSettings = _interopRequireDefault(get("components/ThemeSettings"));
var _model = get("tabs/settings/model");
var _helpers = get("app/helpers");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function SettingsTab(props) {
  const {
    setSection,
    language,
    profile,
    setShowProfileModal,
    tr,
    changeLanguage,
    data,
    setDataRaw,
    online,
    driveUrl,
    setDriveUrl,
    driveKey,
    setDriveKey,
    driveSession,
    lastSynced,
    driveStatus,
    driveError,
    syncing,
    periodCycles,
    setPeriodCycles,
    backupNotice,
    setBackupNotice,
    syncWithDrive
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: "content-card",
    children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "settings"
    }), (0, _jsxRuntime.jsx)("h3", {
      children: tr('تنظیمات و حریم خصوصی', 'Settings & privacy')
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "profile-settings-row",
      children: [(0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("strong", {
          children: tr('کاربر فعلی', 'Current user')
        }), (0, _jsxRuntime.jsx)("small", {
          children: profile === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
        })]
      }), (0, _jsxRuntime.jsx)("button", {
        type: "button",
        className: "soft-button",
        onClick: () => setShowProfileModal(true),
        children: tr('تغییر کاربر فعلی', 'Change current user')
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "profile-settings-row language-settings-row",
      children: [(0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("strong", {
          children: tr('زبان برنامه', 'App language')
        }), (0, _jsxRuntime.jsx)("small", {
          children: tr('زبان نمایش منوها و بخش‌های اپ را انتخاب کن.', 'Choose the display language for the app.')
        })]
      }), (0, _jsxRuntime.jsxs)("select", {
        "aria-label": tr('زبان برنامه', 'App language'),
        value: language,
        onChange: event => changeLanguage(event.target.value),
        children: [(0, _jsxRuntime.jsx)("option", {
          value: "fa",
          children: "\u0641\u0627\u0631\u0633\u06CC"
        }), (0, _jsxRuntime.jsx)("option", {
          value: "en",
          children: "English"
        })]
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "profile-settings-row",
      children: [(0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("strong", {
          children: tr('اعلان‌ها و تازه‌های ما', 'Alerts & our latest')
        }), (0, _jsxRuntime.jsx)("small", {
          children: tr('زنگوله‌ی خانه‌ی عشق تازه‌ها را نشان می‌دهد؛ یادآوری اذان در تنظیمات آسمان عشق است و فقط وقتی اپ باز است کار می‌کند.', 'The Love Home bell shows the latest; the prayer reminder lives in Sky of Love settings and works only while the app is open.')
        })]
      }), (0, _jsxRuntime.jsx)("button", {
        type: "button",
        className: "soft-button",
        onClick: () => setSection('activity'),
        children: tr('دیدن تازه‌های ما', 'View our latest')
      })]
    }), (0, _jsxRuntime.jsx)(_ThemeSettings.default, {
      language: language
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "profile-settings-row",
      children: [(0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("strong", {
          children: tr('به‌روزرسانی اپ', 'App update')
        }), (0, _jsxRuntime.jsxs)("small", {
          children: [tr('نسخه‌ی فعلی', 'Current version'), " ", '1.0.338.0', " \xB7 ", tr('بدون پاک شدن اطلاعات، نسخه‌ی تازه را می‌گیرد.', 'Fetches the fresh version without deleting data.')]
        })]
      }), (0, _jsxRuntime.jsx)("button", {
        type: "button",
        className: "soft-button",
        onClick: () => {
          const recover = window.__loveRecover;
          if (recover) recover();else {
            const u = new URL(window.location.href);
            u.searchParams.set('love-rescue', '1');
            window.location.replace(u.toString());
          }
        },
        children: tr('بررسی به‌روزرسانی', 'Check for update')
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "backup-tools",
      children: [(0, _jsxRuntime.jsx)("h4", {
        children: "\u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u200C\u06AF\u06CC\u0631\u06CC \u0648 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u06A9\u0627\u0645\u0644 \u0627\u0637\u0644\u0627\u0639\u0627\u062A"
      }), (0, _jsxRuntime.jsx)("p", {
        className: "muted",
        children: "\u0641\u0627\u06CC\u0644 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 \u0634\u0627\u0645\u0644 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0627\u067E \u0648 \u062A\u0627\u0631\u06CC\u062E\u0686\u0647 \u0686\u0631\u062E\u0647 \u0634\u062E\u0635\u06CC \u0647\u0645\u06CC\u0646 \u062F\u0633\u062A\u06AF\u0627\u0647 \u0627\u0633\u062A. \u0622\u0646 \u0631\u0627 \u062F\u0631 \u062C\u0627\u06CC \u0627\u0645\u0646 \u0646\u06AF\u0647 \u062F\u0627\u0631\u06CC\u062F."
      }), (0, _jsxRuntime.jsxs)("button", {
        className: "soft-button",
        onClick: () => setBackupNotice("پشتیبان‌گیری هنوز فعال نیست."),
        children: ["\u062F\u0631\u06CC\u0627\u0641\u062A \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 \u06A9\u0627\u0645\u0644 (ZIP) ", (0, _jsxRuntime.jsx)(_lucideReact.Send, {
          size: 16
        })]
      }), (0, _jsxRuntime.jsxs)("label", {
        className: "restore-file",
        children: ["\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0627\u0632 \u0641\u0627\u06CC\u0644 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646", (0, _jsxRuntime.jsx)("input", {
          type: "file",
          disabled: true
        })]
      }), backupNotice && (0, _jsxRuntime.jsx)("p", {
        className: "muted",
        role: "status",
        children: backupNotice
      })]
    }), (0, _jsxRuntime.jsxs)("label", {
      className: "oauth-field",
      children: [(0, _jsxRuntime.jsx)("span", {
        children: "\u0622\u062F\u0631\u0633 \u0627\u0633\u06A9\u0631\u06CC\u067E\u062A \u06AF\u0648\u06AF\u0644 (Web App URL)"
      }), (0, _jsxRuntime.jsx)("input", {
        disabled: true,
        type: "url",
        dir: "ltr",
        autoCapitalize: "none",
        autoCorrect: "off",
        spellCheck: false,
        value: driveUrl,
        onChange: event => {
          const value = event.target.value;
          setDriveUrl(value);
          session.setItem('us-drive-script-url', value);
        },
        placeholder: "https://script.google.com/macros/s/.../exec"
      })]
    }), (0, _jsxRuntime.jsxs)("label", {
      className: "oauth-field",
      children: [(0, _jsxRuntime.jsx)("span", {
        children: "\u06A9\u0644\u06CC\u062F \u0645\u062E\u0641\u06CC"
      }), (0, _jsxRuntime.jsx)("input", {
        disabled: true,
        type: "password",
        dir: "ltr",
        autoCapitalize: "none",
        autoCorrect: "off",
        spellCheck: false,
        value: driveKey,
        onChange: event => {
          const value = event.target.value;
          setDriveKey(value);
          session.setItem('us-drive-script-key', value);
        }
      }), (0, _jsxRuntime.jsx)("small", {
        children: "\u06CC\u06A9 \u0628\u0627\u0631 \u0627\u0633\u06A9\u0631\u06CC\u067E\u062A \u0631\u0627 \u0628\u0627 \u062C\u06CC\u0645\u06CC\u0644 \u0645\u0634\u062A\u0631\u06A9 \u062F\u0631 script.google.com \u0645\u0646\u062A\u0634\u0631 \u06A9\u0646 (\u0631\u0627\u0647\u0646\u0645\u0627: docs/apps-script/README.md) \u0648 \u0647\u0645\u06CC\u0646 \u0622\u062F\u0631\u0633 \u0648 \u06A9\u0644\u06CC\u062F \u0631\u0627 \u0631\u0648\u06CC \u0647\u0631 \u062F\u0648 \u06AF\u0648\u0634\u06CC \u0648\u0627\u0631\u062F \u06A9\u0646."
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "drive-status-panel",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "drive-status-title",
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Cloud, {
          size: 18
        }), (0, _jsxRuntime.jsx)("strong", {
          children: tr('وضعیت کامل اتصال به Google Drive', 'Google Drive connection status')
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "setting-row",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: tr('اتصال اینترنت', 'Internet connection')
        }), (0, _jsxRuntime.jsx)("strong", {
          className: online ? 'status-good' : 'status-bad',
          children: online ? '● برقرار' : '● قطع'
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "setting-row",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: tr('آدرس و کلید اسکریپت', 'Script URL & key')
        }), (0, _jsxRuntime.jsx)("strong", {
          className: driveUrl.trim() && driveKey.trim() ? 'status-good' : 'status-bad',
          children: driveUrl.trim() && driveKey.trim() ? '● ثبت شده' : '● وارد نشده'
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "setting-row",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: tr('وضعیت ذخیره‌سازی ابری', 'Cloud storage status')
        }), (0, _jsxRuntime.jsx)("strong", {
          className: lastSynced ? 'status-good' : 'status-wait',
          children: lastSynced ? '● ذخیره موفق تأیید شده' : '● هنوز آزمایش نشده'
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "setting-row",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: tr('آخرین نتیجه', 'Last result')
        }), (0, _jsxRuntime.jsx)("strong", {
          children: driveStatus
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "setting-row",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: tr('آخرین همگام‌سازی موفق', 'Last successful sync')
        }), (0, _jsxRuntime.jsx)("strong", {
          children: (0, _helpers.formatSyncStamp)(lastSynced)
        })]
      })]
    }), (0, _jsxRuntime.jsx)("p", {
      className: "muted",
      children: "\u0646\u06CC\u0627\u0632\u06CC \u0628\u0647 \u0648\u0631\u0648\u062F \u0628\u0647 \u06AF\u0648\u06AF\u0644 \u0631\u0648\u06CC \u06AF\u0648\u0634\u06CC \u0646\u06CC\u0633\u062A\u061B \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062F\u0631 Drive \u0647\u0645\u0627\u0646 \u062C\u06CC\u0645\u06CC\u0644\u06CC \u0630\u062E\u06CC\u0631\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u06A9\u0647 \u0627\u0633\u06A9\u0631\u06CC\u067E\u062A \u0631\u0627 \u0645\u0646\u062A\u0634\u0631 \u06A9\u0631\u062F\u0647 \u0627\u0633\u062A."
    }), driveError && (0, _jsxRuntime.jsx)("p", {
      className: "error-text",
      children: driveError
    }), (0, _jsxRuntime.jsxs)("button", {
      className: "primary-button",
      disabled: syncing,
      onClick: () => void syncWithDrive(true),
      children: [syncing ? 'در حال همگام‌سازی…' : driveSession ? 'همگام‌سازی اکنون' : 'اتصال و همگام‌سازی', " ", (0, _jsxRuntime.jsx)(_lucideReact.Cloud, {
        size: 16
      })]
    }), (0, _jsxRuntime.jsxs)("button", {
      className: "soft-button",
      onClick: () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'us-backup.json';
        anchor.click();
        URL.revokeObjectURL(url);
      },
      children: ["\u062F\u0631\u06CC\u0627\u0641\u062A \u0646\u0633\u062E\u0647 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 ", (0, _jsxRuntime.jsx)(_lucideReact.Send, {
        size: 16
      })]
    })]
  });
}

})
