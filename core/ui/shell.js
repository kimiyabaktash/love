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
export function Shell({
  section,
  setSection,
  setSharedTab,
  children,
  syncNotice,
  unreadActivityCount,
  profile,
  tr,
  language,
  syncKind,driveSession,nextUploadAt,clock,online,syncing,driveError,needsSync,autoUpload,syncWithDrive,loginGoogle,googleReady,introVideo,finishIntroVideo,replayVideo,finishReplayVideo,videoSetup,uploadIntroVideo,dismissVideoSetup,videoNotice,setShowSyncLog,showSyncLog,syncLogs,driveStatus,lastSynced,setAutoUpload,storageError,onboardingStep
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

  const toFaDigits = n => n.toLocaleString('fa');
  function goSection(id) {
    if (id === 'shared') setSharedTab('letters')
    setNavDrawer(false);
    setSection(id);
  }
  return Dom.element("main", {
    className: 'app-shell ' + (section === 'home' ? 'home-view' : ''),
    inert: onboardingStep ? '' : undefined,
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
          className: 'sync-pill sync-action ' + (!driveSession || !online ? 'sync-offline' : syncing ? 'sync-busy' : driveError ? 'sync-offline' : needsSync ? 'sync-pending' : 'sync-ok'),
          onClick: () => setShowSyncLog(true),
          title: !online ? tr('آفلاین؛ اطلاعات دریافت نشده است', 'Offline; updates not received') : syncing ? syncKind === 'download' ? tr('در حال دریافت اطلاعات…', 'Receiving updates…') : tr('در حال آپلود اطلاعات…', 'Uploading updates…') : driveError ? tr('همگام‌سازی انجام نشد؛ برای دیدن علت بزن', 'Sync failed; tap for details') : needsSync ? tr('تغییرات هنوز همگام نشده‌اند', 'Changes not synced yet') : tr('همه‌چیز دریافت و همگام شده است', 'Everything is received and synced'),
          "aria-label": !online ? tr('آفلاین؛ اطلاعات دریافت نشده است', 'Offline; updates not received') : syncing ? syncKind === 'download' ? tr('در حال دریافت اطلاعات', 'Receiving updates') : tr('در حال آپلود اطلاعات', 'Uploading updates') : driveError ? tr('همگام‌سازی انجام نشد', 'Sync failed') : needsSync ? tr('تغییرات هنوز همگام نشده‌اند', 'Changes not synced yet') : tr('همه‌چیز دریافت و همگام شده است', 'Everything is received and synced'),
          children: [Dom.element(SyncArrowsIcon, {
            busy: syncing,
            state: !driveSession || !online || driveError ? 'error' : syncing ? syncKind === 'download' ? 'download' : 'upload' : needsSync ? 'pending' : 'done'
          }), Dom.element("span", {
            className: "sync-label",
            children: !driveSession ? tr('وصل نیست', 'Not connected') : !online ? tr('آفلاین', 'Offline') : syncing ? syncKind === 'download' ? tr('دریافت…', 'Updating…') : tr('آپلود…', 'Uploading…') : driveError ? tr('خطا', 'Error') : needsSync ? tr('ذخیره‌نشده', 'Unsaved') : tr('به‌روز', 'Up to date')
          })]
        }), Dom.element("button", {
          type: "button",
          className: "sync-pill upload-now",
          disabled: syncing||!driveSession,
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
          }), " ", profile === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))]
        })]
      })]
    }), storageError && Dom.element('p',{className:'error-text',role:'alert',children:storageError}), syncNotice && Dom.element("div",{className:"sync-notice",role:"status",children:syncNotice}), children, navOpen && Dom.element("button", {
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
    }), introVideo && Dom.element('div',{className:'intro-video-overlay',role:'dialog','aria-modal':'true','aria-label':tr('ویدیوی ورود','Intro video'),children:[
        Dom.element('video',{key:introVideo.id,className:'intro-video-player',src:introVideo.url,autoPlay:true,playsInline:true,controls:false,
          ref:node=>{if(node&&node.dataset.started!=='1'){node.dataset.started='1';node.play().catch(()=>{node.muted=true;node.play().catch(()=>{})})}},
          onEnded:finishIntroVideo,onError:finishIntroVideo}),
        Dom.element('button',{type:'button',className:'intro-video-sound',onClick:()=>{const v=document.querySelector('.intro-video-player');if(v){v.muted=false;v.play().catch(()=>{})}},children:tr('صدا','Sound')})
      ]}), replayVideo && Dom.element('div',{className:'intro-video-overlay',role:'dialog','aria-modal':'true','aria-label':tr('فیلم آلبوم','Album video'),children:[
        Dom.element('video',{key:replayVideo.id,className:'intro-video-player',src:replayVideo.url,autoPlay:true,playsInline:true,controls:true,
          ref:node=>{if(node&&node.dataset.started!=='1'){node.dataset.started='1';node.play().catch(()=>{node.muted=true;node.play().catch(()=>{})})}}}),
        Dom.element('button',{type:'button',className:'intro-video-sound',onClick:finishReplayVideo,children:tr('بستن','Close')})
      ]}), videoSetup && !introVideo && Dom.element('div',{className:'profile-welcome-overlay',children:Dom.element('section',{
      className:'profile-welcome-modal',role:'dialog','aria-modal':'true','aria-label':tr('ویدیوی ورود شریکم','Partner intro video'),
      children:[
        Dom.element('h2',{children:tr('ویدیوی ورود شریکم','Partner intro video')}),
        Dom.element('p',{children:tr('یک ویدیو بگذار تا شریکت وقتی وارد اپ شد خودکار ببیندش. هر وقت خواستی از تنظیمات عوضش کن.','Set a video your partner sees automatically on entry. Change it anytime in settings.')}),
        videoNotice&&Dom.element('p',{role:'status',children:videoNotice}),
        Dom.element('label',{className:'restore-file',children:[tr('انتخاب ویدیو','Choose video'),
          Dom.element('input',{type:'file',accept:'video/*',onChange:async e=>{const input=e.target;if(await uploadIntroVideo(input.files?.[0]))dismissVideoSetup();input.value=''}})]}),
        Dom.element('button',{type:'button',className:'soft-button',onClick:dismissVideoSetup,children:tr('بعداً از تنظیمات','Later in settings')})
      ]
    })}), showSyncLog && Dom.element('div',{className:'profile-welcome-overlay',children:Dom.element('section',{
      className:'profile-welcome-modal sync-log-modal',role:'dialog','aria-modal':'true','aria-label':tr('همگام‌سازی','Sync'),
      children:[
        Dom.element('h2',{children:tr('همگام‌سازی با Google Drive','Google Drive sync')}),
        Dom.element('p',{children:driveStatus}),
        lastSynced&&Dom.element('p',{children:tr('آخرین همگام‌سازی موفق','Last success')+' · '+new Date(lastSynced).toLocaleString(language==='fa'?'fa-IR':'en-CA')}),
        driveError&&Dom.element('p',{className:'error-text',role:'alert',children:driveError}),
        !driveSession&&Dom.element('button',{type:'button',className:'primary-button',disabled:syncing||!online,onClick:()=>{setShowSyncLog(false);void loginGoogle()},children:googleReady?tr('ورود با گوگل','Sign in with Google'):tr('آماده‌سازی ورود گوگل','Prepare Google sign-in')}),
        Dom.element('label',{className:'auto-upload-toggle',children:[Dom.element('input',{type:'checkbox',checked:autoUpload,disabled:!driveSession||syncing,onChange:e=>setAutoUpload(e.target.checked)}),tr('آپلود خودکار هر ۷ دقیقه','Auto upload every 7 min')]}),
        Dom.element('div',{className:'onboarding-actions',children:[
          Dom.element('button',{type:'button',className:'primary-button',disabled:syncing||!driveSession,onClick:()=>void syncWithDrive(true,'upload'),children:tr('آپلود همین الان','Upload now')}),
          Dom.element('button',{type:'button',className:'soft-button',disabled:syncing,onClick:()=>void syncWithDrive(true,'download'),children:tr('دریافت اطلاعات جدید','Download updates')})
        ]}),
        Dom.element('ul',{className:'sync-log-list',children:syncLogs.map(log=>Dom.element('li',{className:log.ok?'ok':'fail',children:log.message},log.at))}),
        Dom.element('button',{type:'button',className:'soft-button',onClick:()=>setShowSyncLog(false),children:tr('بستن','Close')})
      ]
    })})]
  });
}
