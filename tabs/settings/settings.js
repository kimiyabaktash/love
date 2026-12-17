Kimia.define("tabs/settings/screen", (exports, get, session) => {
"use strict";

exports.default = SettingsTab;
var icons = get("icons");
var _SectionArt = get("components/SectionArt");
var _ThemeSettings = get("components/ThemeSettings");
var _model = get("tabs/settings/model");
var _helpers = get("app/helpers");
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
  } = _model.useModel(props);
  return Dom.element("section", {
    className: "content-card",
    children: [Dom.element(_SectionArt.default, {
      kind: "settings"
    }), Dom.element("h3", {
      children: tr('تنظیمات و حریم خصوصی', 'Settings & privacy')
    }), Dom.element("div", {
      className: "profile-settings-row",
      children: [Dom.element("div", {
        children: [Dom.element("strong", {
          children: tr('کاربر فعلی', 'Current user')
        }), Dom.element("small", {
          children: profile === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
        })]
      }), Dom.element("button", {
        type: "button",
        className: "soft-button",
        onClick: () => setShowProfileModal(true),
        children: tr('تغییر کاربر فعلی', 'Change current user')
      })]
    }), Dom.element("div", {
      className: "profile-settings-row language-settings-row",
      children: [Dom.element("div", {
        children: [Dom.element("strong", {
          children: tr('زبان برنامه', 'App language')
        }), Dom.element("small", {
          children: tr('زبان نمایش منوها و بخش‌های اپ را انتخاب کن.', 'Choose the display language for the app.')
        })]
      }), Dom.element("select", {
        "aria-label": tr('زبان برنامه', 'App language'),
        value: language,
        onChange: event => changeLanguage(event.target.value),
        children: [Dom.element("option", {
          value: "fa",
          children: "\u0641\u0627\u0631\u0633\u06CC"
        }), Dom.element("option", {
          value: "en",
          children: "English"
        })]
      })]
    }), Dom.element("div", {
      className: "profile-settings-row",
      children: [Dom.element("div", {
        children: [Dom.element("strong", {
          children: tr('اعلان‌ها و تازه‌های ما', 'Alerts & our latest')
        }), Dom.element("small", {
          children: tr('زنگوله‌ی خانه‌ی عشق تازه‌ها را نشان می‌دهد؛ یادآوری اذان در تنظیمات آسمان عشق است و فقط وقتی اپ باز است کار می‌کند.', 'The Love Home bell shows the latest; the prayer reminder lives in Sky of Love settings and works only while the app is open.')
        })]
      }), Dom.element("button", {
        type: "button",
        className: "soft-button",
        onClick: () => setSection('activity'),
        children: tr('دیدن تازه‌های ما', 'View our latest')
      })]
    }), Dom.element(_ThemeSettings.default, {
      language: language
    }), Dom.element("div", {
      className: "profile-settings-row",
      children: [Dom.element("div", {
        children: [Dom.element("strong", {
          children: tr('به‌روزرسانی اپ', 'App update')
        }), Dom.element("small", {
          children: [tr('نسخه‌ی فعلی', 'Current version'), " ", Dom.element("bdi", {
            dir: "ltr",
            className: "app-version",
            children: window.KimiaAppVersion
          })]
        })]
      }), Dom.element("button", {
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
    }), Dom.element("div", {
      className: "backup-tools",
      children: [Dom.element("h4", {
        children: "\u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u200C\u06AF\u06CC\u0631\u06CC \u0648 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u06A9\u0627\u0645\u0644 \u0627\u0637\u0644\u0627\u0639\u0627\u062A"
      }), Dom.element("p", {
        className: "muted",
        children: "\u0641\u0627\u06CC\u0644 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 \u0634\u0627\u0645\u0644 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0627\u067E \u0648 \u062A\u0627\u0631\u06CC\u062E\u0686\u0647 \u0686\u0631\u062E\u0647 \u0634\u062E\u0635\u06CC \u0647\u0645\u06CC\u0646 \u062F\u0633\u062A\u06AF\u0627\u0647 \u0627\u0633\u062A. \u0622\u0646 \u0631\u0627 \u062F\u0631 \u062C\u0627\u06CC \u0627\u0645\u0646 \u0646\u06AF\u0647 \u062F\u0627\u0631\u06CC\u062F."
      }), Dom.element("button", {
        className: "soft-button",
        onClick: async () => {try{await props.exportData();setBackupNotice("فایل ZIP پشتیبان ساخته شد.")}catch(error){setBackupNotice(error.message)}},
        children: ["\u062F\u0631\u06CC\u0627\u0641\u062A \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 \u06A9\u0627\u0645\u0644 (ZIP) ", Dom.element(icons.Send, {
          size: 16
        })]
      }), Dom.element("label", {
        className: "restore-file",
        children: ["\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0627\u0632 \u0641\u0627\u06CC\u0644 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646", Dom.element("input", {
          type: "file",
          accept: ".zip,application/zip,.json,application/json",
          disabled: syncing,
          onChange: async e => {const input=e.target;try{if(await props.restoreData(input.files?.[0]))setBackupNotice("رکوردهای پشتیبان اضافه شدند.")}catch(error){setBackupNotice(error.message)}finally{input.value=""}}
        })]
      }), Dom.element("button",{type:"button",className:"soft-button",onClick:async()=>{try{await props.exportPreSync();setBackupNotice("پشتیبان پیش از همگام‌سازی ذخیره شد.")}catch(error){setBackupNotice(error.message)}},children:tr("دریافت پشتیبان پیش از همگام‌سازی","Export pre-sync backup")}), backupNotice && Dom.element("p", {
        className: "muted",
        role: "status",
        children: backupNotice
      })]
    }), Dom.element("label", {
      className: "oauth-field",
      children: [Dom.element("span", {
        children: "\u0622\u062F\u0631\u0633 \u0627\u0633\u06A9\u0631\u06CC\u067E\u062A \u06AF\u0648\u06AF\u0644 (Web App URL)"
      }), Dom.element("input", {
        disabled: syncing,
        type: "url",
        dir: "ltr",
        autoCapitalize: "none",
        autoCorrect: "off",
        spellCheck: false,
        value: driveUrl,
        onChange: event => {
          const value = event.target.value;
          setDriveUrl(value);
        },
        placeholder: "https://script.google.com/macros/s/.../exec"
      })]
    }), Dom.element("label", {
      className: "oauth-field",
      children: [Dom.element("span", {
        children: "\u06A9\u0644\u06CC\u062F \u0645\u062E\u0641\u06CC"
      }), Dom.element("input", {
        disabled: syncing,
        type: "password",
        autoComplete: "off",
        dir: "ltr",
        autoCapitalize: "none",
        autoCorrect: "off",
        spellCheck: false,
        value: driveKey,
        onChange: event => {
          const value = event.target.value;
          setDriveKey(value);
        }
      }), Dom.element("small", {
        children: "\u06CC\u06A9 \u0628\u0627\u0631 \u0627\u0633\u06A9\u0631\u06CC\u067E\u062A \u0631\u0627 \u0628\u0627 \u062C\u06CC\u0645\u06CC\u0644 \u0645\u0634\u062A\u0631\u06A9 \u062F\u0631 script.google.com \u0645\u0646\u062A\u0634\u0631 \u06A9\u0646 (\u0631\u0627\u0647\u0646\u0645\u0627: docs/apps-script/README.md) \u0648 \u0647\u0645\u06CC\u0646 \u0622\u062F\u0631\u0633 \u0648 \u06A9\u0644\u06CC\u062F \u0631\u0627 \u0631\u0648\u06CC \u0647\u0631 \u062F\u0648 \u06AF\u0648\u0634\u06CC \u0648\u0627\u0631\u062F \u06A9\u0646."
      })]
    }), Dom.element('label',{className:'auto-upload-toggle',children:[
      Dom.element('input',{type:'checkbox',checked:props.rememberKey,disabled:syncing,onChange:e=>props.setRememberKey(e.target.checked)}),
      tr('ذخیره رمزگذاری‌شده کلید در این دستگاه','Remember encrypted key on this device')
    ]}), Dom.element('button',{type:'button',className:'soft-button',disabled:syncing,onClick:props.forgetCredential,children:tr('حذف کلید ذخیره‌شده','Forget saved key')}),
    Dom.element('button',{type:'button',className:'soft-button',disabled:syncing,onClick:props.reuseOriginalDevice,children:tr('استفاده از شناسه دستگاه نسخه اصلی','Reuse original device ID')}),
    Dom.element("div", {
      className: "drive-status-panel",
      children: [Dom.element("div", {
        className: "drive-status-title",
        children: [Dom.element(icons.Cloud, {
          size: 18
        }), Dom.element("strong", {
          children: tr('وضعیت کامل اتصال به Google Drive', 'Google Drive connection status')
        })]
      }), Dom.element("div", {
        className: "setting-row",
        children: [Dom.element("span", {
          children: tr('اتصال اینترنت', 'Internet connection')
        }), Dom.element("strong", {
          className: online ? 'status-good' : 'status-bad',
          children: online ? '● برقرار' : '● قطع'
        })]
      }), Dom.element("div", {
        className: "setting-row",
        children: [Dom.element("span", {
          children: tr('آدرس و کلید اسکریپت', 'Script URL & key')
        }), Dom.element("strong", {
          className: driveUrl.trim() && driveKey.trim() ? 'status-good' : 'status-bad',
          children: driveUrl.trim() && driveKey.trim() ? '● ثبت شده' : '● وارد نشده'
        })]
      }), Dom.element("div", {
        className: "setting-row",
        children: [Dom.element("span", {
          children: tr('وضعیت ذخیره‌سازی ابری', 'Cloud storage status')
        }), Dom.element("strong", {
          className: lastSynced ? 'status-good' : 'status-wait',
          children: lastSynced ? '● ارتباط موفق تأیید شده' : '● هنوز متصل نشده'
        })]
      }), Dom.element("div", {
        className: "setting-row",
        children: [Dom.element("span", {
          children: tr('آخرین نتیجه', 'Last result')
        }), Dom.element("strong", {
          children: driveStatus
        })]
      }), Dom.element("div", {
        className: "setting-row",
        children: [Dom.element("span", {
          children: tr('آخرین همگام‌سازی موفق', 'Last successful sync')
        }), Dom.element("strong", {
          children: _helpers.formatSyncStamp(lastSynced)
        })]
      })]
    }), Dom.element("p", {
      className: "muted",
      children: "\u0646\u06CC\u0627\u0632\u06CC \u0628\u0647 \u0648\u0631\u0648\u062F \u0628\u0647 \u06AF\u0648\u06AF\u0644 \u0631\u0648\u06CC \u06AF\u0648\u0634\u06CC \u0646\u06CC\u0633\u062A\u061B \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062F\u0631 Drive \u0647\u0645\u0627\u0646 \u062C\u06CC\u0645\u06CC\u0644\u06CC \u0630\u062E\u06CC\u0631\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u06A9\u0647 \u0627\u0633\u06A9\u0631\u06CC\u067E\u062A \u0631\u0627 \u0645\u0646\u062A\u0634\u0631 \u06A9\u0631\u062F\u0647 \u0627\u0633\u062A."
    }), driveError && Dom.element("p", {
      className: "error-text",
      children: driveError
    }), Dom.element("button", {
      className: "primary-button",
      disabled: syncing||!driveUrl.trim()||!driveKey.trim(),
      onClick: () => void syncWithDrive(true,'download'),
      children: [syncing ? 'در حال همگام‌سازی…' : driveSession ? 'دریافت اطلاعات جدید' : 'اتصال و دریافت اطلاعات', " ", Dom.element(icons.Cloud, {
        size: 16
      })]
    }), Dom.element("button",{
      type:"button",className:"soft-button",disabled:syncing||!driveSession,onClick:()=>void syncWithDrive(true,'upload'),children:tr('آپلود و همگام‌سازی','Upload & sync')
    }), Dom.element('label',{className:'auto-upload-toggle',children:[
      Dom.element('input',{type:'checkbox',checked:props.autoUpload,disabled:syncing||!driveSession,onChange:e=>props.setAutoUpload(e.target.checked)}),
      tr('آپلود خودکار هر ۷ دقیقه (دریافت هر ۵ دقیقه)','Automatic upload every 7 min (download every 5 min)')
    ]})]
  });
}

})
