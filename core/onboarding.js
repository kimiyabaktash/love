window.KimiaOnboarding=function Onboarding(p){
  const h=Dom.element,t=p.tr
  if(!p.onboardingStep)return null
  const input=(label,type,value,set,placeholder)=>h('label',{className:'oauth-field',children:[
    h('span',{children:label}),h('input',{type,dir:'ltr',value,placeholder,autoComplete:'off',spellCheck:false,disabled:p.syncing,onChange:e=>set(e.target.value)})
  ]})
  const button=(label,cls,onClick,disabled=false)=>h('button',{type:'button',className:cls,onClick,disabled,children:label})
  if(p.onboardingStep==='names')return h(PairForm,{p})
  return h('div',{className:'profile-welcome-overlay',children:h('section',{
    className:'profile-welcome-modal onboarding-drive',role:'dialog','aria-modal':'true','aria-labelledby':'native-onboarding-title',
    children:[
      h('div',{className:'profile-welcome-heart',children:'☁'}),
      h('p',{className:'eyebrow',children:t('راه‌اندازی فضای دونفره','SET UP YOUR SHARED SPACE')}),
      h('h2',{id:'native-onboarding-title',children:t('اتصال به Google Drive','Connect Google Drive')}),
      h('p',{children:t('آدرس اسکریپت و کلید مخفی را وارد کن. ابتدا فقط اطلاعات دریافت می‌شود. برای حفظ اتصال می‌توانی ذخیره رمزگذاری‌شده کلید در این دستگاه را انتخاب کنی.','Enter your script URL and secret key. The first sync only downloads. You may choose encrypted storage of the key on this device.')}),
      input(t('آدرس اسکریپت','Script URL'),'url',p.driveUrl,p.setDriveUrl,'https://script.google.com/macros/s/.../exec'),
      input(t('کلید مخفی','Secret key'),'password',p.driveKey,p.setDriveKey),
      h('label',{className:'auto-upload-toggle',children:[h('input',{type:'checkbox',checked:p.rememberKey,disabled:p.syncing,onChange:e=>p.setRememberKey(e.target.checked)}),t('کلید در این دستگاه ذخیره شود','Remember key on this device')]}),
      button(t('استفاده از شناسه دستگاه نسخه اصلی','Reuse original device ID'),'soft-button',p.reuseOriginalDevice,p.syncing),
      p.driveError&&h('p',{className:'error-text',role:'alert',children:p.driveError}),
      h('div',{className:'onboarding-actions',children:[
        button(p.syncing?t('در حال اتصال…','Connecting…'):t('اتصال و ورود','Connect & continue'),'primary-button',()=>p.syncWithDrive(true,'download'),p.syncing||!p.driveUrl.trim()||!p.driveKey.trim()),
      ]})
    ]
  })})
}

function cleanPairName(value){
  if(typeof value!=='string')return ''
  const name=value.normalize('NFC').trim().replace(/ +/g,' ')
  return /^[\p{L}][\p{L}\p{M} \u200c.'’\-]{0,39}$/u.test(name)?name:''
}
window.validatePair=function(value){
  if(!value||!['woman','man'].includes(value.self)||typeof value.id!=='string'||!value.id||
     !cleanPairName(value.woman)||!cleanPairName(value.man))
    throw Error('نسخهٔ جدید Apps Script را منتشر کن و دوباره متصل شو.')
  return Object.freeze({id:value.id,self:value.self,woman:value.woman,man:value.man})
}

function PairForm({p}){
  const h=Dom.element,t=p.tr
  const [step,setStep]=ViewState.state(1)
  const [self,setSelf]=ViewState.state('')
  const [draft,setDraft]=ViewState.state({woman:'',man:''})
  const [again,setAgain]=ViewState.state({woman:'',man:''})
  const [nonce,setNonce]=ViewState.state('')
  const [confirmed,setConfirmed]=ViewState.state(false)
  const [error,setError]=ViewState.state('')
  const names={woman:cleanPairName(draft.woman),man:cleanPairName(draft.man)}
  const roles=['woman','man']
  const gender=role=>role==='woman'?t('زن','Woman'):t('مرد','Man')
  const label=role=>gender(role)+' · '+(role===self?t('من','Me'):t('شریک من','My partner'))
  const valid=self&&names.woman&&names.man
  const match=roles.every(role=>cleanPairName(again[role])===names[role])
  const disabled=p.syncing||!valid||(step===2&&!match)||(step===3&&!confirmed)
  function edit(){
    setStep(1);setNonce('');setAgain({woman:'',man:''});setConfirmed(false);setError('')
  }
  async function next(){
    if(disabled)return
    setError('')
    try{
      const action=['pairStart','pairVerify','pairCommit'][step-1]
      const token=await p.registerPair({action,self,names,nonce,confirmed})
      if(step<3){setNonce(token);setStep(step+1)}
    }catch(e){setError(e.message)}
  }
  function field(role){
    const writing=step===1?draft:again
    const update=step===1?setDraft:setAgain
    return h('label',{className:'pair-field pair-'+role,children:[
      h('span',{children:label(role)}),
      step===3?h('bdi',{children:names[role]}):h('input',{
        type:'text',dir:'auto',autoComplete:'off',maxLength:40,disabled:p.syncing,
        value:writing[role],placeholder:step===1?t('نام','Name'):t('تکرار نام','Repeat name'),
        onChange:e=>update({...writing,[role]:e.target.value})
      })
    ]},role)
  }
  return h('div',{className:'profile-welcome-overlay',children:h('section',{
    className:'profile-welcome-modal pair-form',role:'dialog','aria-modal':'true','aria-labelledby':'pair-title',
    children:[
      h('p',{className:'eyebrow',children:t('ثبت یک‌باره مشخصات','One-time registration')+' · '+step+' / 3'}),
      h('h2',{id:'pair-title',children:[t('جنسیت خودت را انتخاب کن','Choose your gender'),t('هر دو نام را دوباره بنویس','Retype both names'),t('بررسی نهایی نام و جنسیت','Final name and gender check')][step-1]}),
      step===1&&h('div',{className:'profile-choice-grid',children:roles.map(role=>h('button',{
        type:'button',className:'pair-'+role,'aria-pressed':self===role,disabled:p.syncing,
        onClick:()=>{setSelf(role);setError('')},children:gender(role)
      },role))}),
      self&&h('div',{key:step,children:[self,self==='woman'?'man':'woman'].map(field)}),
      step===1&&h('p',{children:t('نام‌ها را با حروف بنویس. دستگاه دوم برای شریک توست. پس از ثبت، نام و جنسیت هر دو نفر قفل می‌شود.','Use letters. The second device is for your partner. Both names and genders will be locked.')}),
      step===2&&again.woman&&again.man&&!match&&h('p',{role:'alert',children:t('نام‌ها با مرحله اول یکسان نیستند.','Names do not match.')}),
      step===3&&h('label',{className:'pair-confirm',children:[
        h('input',{type:'checkbox',disabled:p.syncing,checked:confirmed,onChange:e=>setConfirmed(e.target.checked)}),
        t('هر دو نام، جنسیت و صاحب این دستگاه درست است. می‌دانم که پس از ثبت امکان تغییر ندارم.','I checked both names, genders and this device’s owner. Registration is permanent.')
      ]}),
      error&&h('p',{role:'alert',className:'error-text',children:error}),
      h('div',{className:'onboarding-actions',children:[
        h('button',{type:'button',className:'primary-button',disabled,onClick:next,children:[t('تأیید اول','First confirmation'),t('تأیید دوم','Second confirmation'),t('ثبت و قفل دائمی','Register and lock')][step-1]}),
        step>1&&h('button',{type:'button',className:'soft-button',disabled:p.syncing,onClick:edit,children:t('اصلاح مشخصات','Edit details')}),
        error&&h('button',{type:'button',className:'soft-button',disabled:p.syncing,onClick:()=>location.reload(),children:t('اتصال مجدد','Reconnect')})
      ]})
    ]
  })})
}
