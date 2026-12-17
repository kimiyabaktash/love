// The two-step welcome flow uses the reference modal classes.
window.KimiaOnboarding=function Onboarding(p){
  const h=Dom.element,t=p.tr
  if(!p.onboardingStep)return null
  const input=(label,type,value,set,placeholder)=>h('label',{className:'oauth-field',children:[
    h('span',{children:label}),h('input',{type,dir:'ltr',value,placeholder,autoComplete:'off',spellCheck:false,disabled:p.syncing,onChange:e=>set(e.target.value)})
  ]})
  const button=(label,cls,onClick,disabled=false)=>h('button',{type:'button',className:cls,onClick,disabled,children:label})
  const profile=p.onboardingStep==='profile'
  return h('div',{className:'profile-welcome-overlay',children:h('section',{
    className:'profile-welcome-modal'+(profile?'':' onboarding-drive'),role:'dialog','aria-modal':'true','aria-labelledby':'native-onboarding-title',
    children:profile?[
      h('div',{className:'profile-welcome-heart',children:'♥'}),
      h('p',{className:'eyebrow',children:'A LITTLE WORLD FOR KIMIA & RAMIN'}),
      h('h2',{id:'native-onboarding-title',children:t('خوش اومدی! کدوم یکی از ما دوتا هستی؟','Welcome! Which one of us are you?')}),
      h('p',{children:t('خودت رو انتخاب کن تا یادداشت‌ها به اسم خودت ثبت بشه. این انتخاب احراز هویت نیست.','Choose your author label; this is not authentication.')}),
      h('div',{className:'profile-choice-grid',children:[
        h('button',{type:'button',className:'profile-choice kimia-choice',onClick:()=>p.chooseProfile('Kimia'),children:[h('span',{children:'💗'}),h('strong',{children:t('من کیمیا هستم','I’m Kimia')})]}),
        h('button',{type:'button',className:'profile-choice ramin-choice',onClick:()=>p.chooseProfile('Ramin'),children:[h('span',{children:'💙'}),h('strong',{children:t('من رامین هستم','I’m Ramin')})]})
      ]})
    ]:[
      h('div',{className:'profile-welcome-heart',children:'☁'}),
      h('p',{className:'eyebrow',children:t('مرحله ۲ از ۲','STEP 2 OF 2')}),
      h('h2',{id:'native-onboarding-title',children:t('اتصال به Google Drive','Connect Google Drive')}),
      h('p',{children:t('آدرس اسکریپت و کلید مخفی را وارد کن. ابتدا فقط اطلاعات دریافت می‌شود. برای حفظ اتصال می‌توانی ذخیره رمزگذاری‌شده کلید در این دستگاه را انتخاب کنی.','Enter your script URL and secret key. The first sync only downloads. You may choose encrypted storage of the key on this device.')}),
      input(t('آدرس اسکریپت','Script URL'),'url',p.driveUrl,p.setDriveUrl,'https://script.google.com/macros/s/.../exec'),
      input(t('کلید مخفی','Secret key'),'password',p.driveKey,p.setDriveKey),
      h('label',{className:'auto-upload-toggle',children:[h('input',{type:'checkbox',checked:p.rememberKey,disabled:p.syncing,onChange:e=>p.setRememberKey(e.target.checked)}),t('کلید در این دستگاه ذخیره شود','Remember key on this device')]}),
      button(t('استفاده از شناسه دستگاه نسخه اصلی','Reuse original device ID'),'soft-button',p.reuseOriginalDevice,p.syncing),
      p.driveError&&h('p',{className:'error-text',role:'alert',children:p.driveError}),
      h('div',{className:'onboarding-actions',children:[
        button(p.syncing?t('در حال اتصال…','Connecting…'):t('اتصال و ورود','Connect & continue'),'primary-button',async()=>{if(await p.syncWithDrive(true,'download'))p.finishOnboarding()},p.syncing||!p.driveUrl.trim()||!p.driveKey.trim()),
        button(t('رد کردن و ورود به اپ','Skip and open the app'),'soft-button',p.finishOnboarding,p.syncing)
      ]})
    ]
  })})
}
