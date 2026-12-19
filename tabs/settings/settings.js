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
    tr,
    changeLanguage,
    data,
    setDataRaw,
    online,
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
          children: profile === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
        })]
      }), Dom.element("small", {
        children: tr('نام و جنسیت قفل شده‌اند', 'Name and gender locked')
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
        children: "پشتیبان خصوصی رمزگذاری شده است. آن را جدا از کلید بازیابی نگه دار. هر کسی که فایل و کلید را داشته باشد قادر به خواندن آن است."
      }), Dom.element("button", {
        className: "soft-button",
        onClick: async () => {try{await props.exportData();setBackupNotice("فایل رمزگذاری‌شده ساخته شد.")}catch(error){setBackupNotice(error.message)}},
        children: ["\u062F\u0631\u06CC\u0627\u0641\u062A \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 \u06A9\u0627\u0645\u0644 (.usbackup) ", Dom.element(icons.Send, {
          size: 16
        })]
      }), Dom.element("label", {
        className: "restore-file",
        children: ["\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0627\u0632 \u0641\u0627\u06CC\u0644 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646", Dom.element("input", {
          type: "file",
          accept: ".usbackup,.us,.zip,application/zip,.json,application/json",
          disabled: syncing,
          onChange: async e => {const input=e.target;try{if(await props.restoreData(input.files?.[0]))setBackupNotice("رکوردهای جدید اضافه شدند. برای نمایش اطلاعات خصوصی، صفحه را دوباره باز کن.")}catch(error){setBackupNotice(error.message)}finally{input.value=""}}
        })]
      }), Dom.element("button",{type:"button",className:"soft-button",onClick:()=>props.exportHourly().catch(e=>setBackupNotice(e.message)),children:tr('مرور نسخه‌های خودکار محلی','Browse automatic local copies')}),
      Dom.element("button",{type:"button",className:"soft-button",onClick:async()=>{try{await props.exportPreSync();setBackupNotice("پشتیبان پیش از همگام‌سازی ذخیره شد.")}catch(error){setBackupNotice(error.message)}},children:tr("دریافت پشتیبان پیش از همگام‌سازی","Export pre-sync backup")}), backupNotice && Dom.element("p", {
        className: "muted",
        role: "status",
        children: backupNotice
      })]
    }), Dom.element("div",{className:"backup-tools",children:[
      Dom.element("h4",{children:tr('ویدیوی ورود شریکم','Partner intro video')}),
      Dom.element("p",{className:"muted",children:tr('هر فیلمی بگذاری قبل از نمایش تب‌ها برای شریکت خودکار و بدون رد کردن پخش می‌شود و با تاریخ در آلبوم فیلم‌های ورود ما می‌ماند؛ فیلم تازه‌ی تولد یا سال دیگر هم به همان آلبوم اضافه می‌شود.','Set a video your partner watches automatically, with no skip, on next entry. Stored encrypted in Drive.')}),
      Dom.element("label",{className:"restore-file",children:[tr('گذاشتن فیلم تازه','Set or replace video'),
        Dom.element("input",{type:"file",accept:"video/*",disabled:syncing,onChange:async e=>{const input=e.target;await props.uploadIntroVideo(input.files?.[0]);input.value=""}})]}),
      Dom.element("button",{type:"button",className:"soft-button",disabled:syncing,onClick:()=>void props.removeIntroVideo(),children:tr('لغو فیلم‌های دیده‌نشده‌ی من','Remove my intro video')}),
      props.videoNotice&&Dom.element("p",{className:"muted",role:"status",children:props.videoNotice})
    ]}), Dom.element("div",{className:"drive-status-panel",children:[
      Dom.element("h3",{children:"Google Drive"}),
      Dom.element("p",{children:props.cacheStatus}),
      Dom.element("p",{role:"status",children:driveStatus}),
      Dom.element("p",{children:tr('کلید بازیابی را فقط به شریکت بده. نسخه‌های مشترک در حساب اختصاصی زوج ذخیره می‌شوند. گزارش مراقبت و چرخه‌ها در پشتیبان خصوصی باقی می‌مانند.','Only share the recovery key with your partner. Use a dedicated account. Care logs and cycles remain in private backups.')}),
      !window.US_GOOGLE_CLIENT_ID&&Dom.element("p",{role:"status",children:tr('مدیر سایت هنوز شناسه گوگل را تنظیم نکرده است. ذخیره آفلاین و پشتیبان محلی فعال‌اند.','Google login is not configured yet. Offline storage and local backup are available.')}),
      !driveSession&&Dom.element("button",{type:"button",className:"primary-button",disabled:syncing||!online||!window.US_GOOGLE_CLIENT_ID,onClick:props.loginGoogle,children:props.googleReady?tr('ورود با گوگل','Sign in with Google'):tr('آماده‌سازی ورود گوگل','Prepare Google sign-in')}),
      driveSession&&Dom.element("button",{type:"button",className:"soft-button",disabled:syncing,onClick:props.disconnect,children:tr('پایان نشست گوگل','End Google session')}),
      Dom.element("button",{type:"button",className:"soft-button",disabled:syncing,onClick:()=>void props.exitDevice(),children:tr('خروج از این دستگاه','Exit this device')}),
    ]
    }), driveError && Dom.element("p", {
      className: "error-text",
      children: driveError
    }), Dom.element("button", {
      className: "primary-button",
      disabled: syncing||!driveSession,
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
