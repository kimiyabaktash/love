Kimia.define("tabs/activity/model", (exports, get, session) => {
"use strict";

exports.useModel = useModel;
var _helpers = get("app/helpers");
var _loveCards = get("lib/love-cards");
function useModel(props) {
  const {
    setSection,
    profile,
    language,
    tr,
    data,
    setSharedTab,
    setCalendarTab
  } = props;
  const prefKey=(name,who)=>'us-activity-'+name+'-'+who.toLowerCase()
  const list=(name,who)=>{try{const v=JSON.parse(session.getItem(prefKey(name,who))||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return []}}
  const [readByProfile,setReadByProfile]=ViewState.state(()=>Object.fromEntries(['Kimia','Ramin'].map(who=>[who,list('read',who)])))
  const activityReadIds=readByProfile[profile]||[]
  const setActivityReadIds=write=>setReadByProfile(previous=>{
    const old=previous[profile]||[],next=typeof write==='function'?write(old):write
    if(JSON.stringify(old)===JSON.stringify(next))return previous
    session.setItem(prefKey('read',profile),JSON.stringify(next))
    return {...previous,[profile]:next}
  })
  const activityDismissedIds=ViewState.memo(()=>list('dismissed',profile),[profile])
  const activityLastVisit=session.getItem(prefKey('last-visit',profile))||''
  const [activityTarget,setActivityTarget]=ViewState.state(null)
  const [activeAlbumId, setActiveAlbumId] = ViewState.state('all');
  const [funTab, setFunTab] = ViewState.state('quiz');
  const allActivities = ViewState.memo(() => {
    var _data$dreams, _data$memories, _data$letters, _data$stickerSends, _data$events, _data$music, _data$sharedMedia, _data$disputes, _data$accountExpenses, _data$shoppingItems, _data$trips;
    const items = [...((_data$dreams = data.dreams) !== null && _data$dreams !== void 0 ? _data$dreams : []).filter(item => item.author).map(item => ({
      id: 'dream:' + item.id,
      recordId: item.id,
      section: 'dreams',
      kind: 'dream',
      title: item.title,
      author: item.author,
      createdAt: item.createdAt,
      destination: tr('رؤیاهای ما', 'Our dreams'),
      targetId: 'activity-dream-' + item.id
    })), ...((_data$memories = data.memories) !== null && _data$memories !== void 0 ? _data$memories : []).filter(item => item.author).map(item => ({
      id: 'memory:' + item.id,
      recordId: item.id,
      section: 'memories',
      kind: 'memory',
      title: item.title,
      author: item.author,
      createdAt: item.createdAt,
      destination: tr('خاطرات ما', 'Our memories'),
      targetId: 'activity-memory-' + item.id,
      albumId: item.albumId
    })), ...((_data$letters = data.letters) !== null && _data$letters !== void 0 ? _data$letters : []).map(item => ({
      id: 'letter:' + item.id,
      recordId: item.id,
      section: 'shared',
      kind: 'letter',
      title: _helpers.letterIsLocked(item) ? tr('نامه‌ای تازه', 'A new letter') : item.title,
      author: item.author,
      createdAt: item.createdAt,
      destination: tr('نامه و دلنوشته', 'Letters & Notes'),
      targetId: 'activity-letter-' + item.id,
      unlockDate: item.unlockDate,
      unlockAt: item.unlockAt
    })), ...((_data$stickerSends = data.stickerSends) !== null && _data$stickerSends !== void 0 ? _data$stickerSends : []).map(item => {
      return {
        id: 'sticker:' + item.id,
        recordId: item.id,
        section: 'love',
        kind: item.gift ? 'gift' : 'sticker',
        // 1.1.0.51: a sealed lantern card must not leak its sentence
        // in the activity feed before the recipient opens it.
        title: item.lantern && item.hidden && !item.seenAt && item.author !== profile
          ? tr('فانوس دلتنگی پنهان', 'A hidden longing lantern')
          : _loveCards.cleanCardCaption(item, language)
            || (item.stickerDef ? _loveCards.giftOptionText(item.stickerDef, language).caption : '')
            || tr('کارت عشق ما', 'Our love card'),
        author: item.author,
        createdAt: item.createdAt,
        destination: tr('هدیه‌های عاشقانه', 'Love gifts'),
        targetId: 'love-sticker-studio'
      };
    }), ...((_data$events = data.events) !== null && _data$events !== void 0 ? _data$events : []).map(item => ({
      id: 'event:' + item.id,
      recordId: item.id,
      section: 'dates',
      kind: 'event',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('تقویم ما', 'Our calendar'),
      targetId: ''
    })), ...((_data$music = data.music) !== null && _data$music !== void 0 ? _data$music : []).map(item => ({
      id: 'music:' + item.id,
      recordId: item.id,
      section: 'music',
      kind: 'music',
      title: item.title + (item.artist ? ' · ' + item.artist : ''),
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('کتابخانه‌ی عشق', 'Love library'),
      targetId: ''
    })), ...((_data$sharedMedia = data.sharedMedia) !== null && _data$sharedMedia !== void 0 ? _data$sharedMedia : []).map(item => ({
      id: 'media:' + item.id,
      recordId: item.id,
      section: 'music',
      kind: 'media',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('کتابخانه‌ی عشق', 'Love library'),
      targetId: ''
    })), ...((_data$disputes = data.disputes) !== null && _data$disputes !== void 0 ? _data$disputes : []).map(item => ({
      id: 'dispute:' + item.id,
      recordId: item.id,
      section: 'fun',
      kind: 'dispute',
      title: item.topic,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('آشتی و گفت‌وگو', 'Peace & Talk'),
      targetId: ''
    })), ...((_data$accountExpenses = data.accountExpenses) !== null && _data$accountExpenses !== void 0 ? _data$accountExpenses : []).map(item => ({
      id: 'expense:' + item.id,
      recordId: item.id,
      section: 'money',
      kind: 'expense',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('حساب مشترک ما', 'Our shared account'),
      targetId: ''
    })), ...((_data$shoppingItems = data.shoppingItems) !== null && _data$shoppingItems !== void 0 ? _data$shoppingItems : []).map(item => ({
      id: 'shopping:' + item.id,
      recordId: item.id,
      section: 'money',
      kind: 'shopping',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('سبد ما', 'Our shopping list'),
      targetId: ''
    })), ...((_data$trips = data.trips) !== null && _data$trips !== void 0 ? _data$trips : []).map(item => ({
      id: 'trip:' + item.id,
      recordId: item.id,
      section: 'money',
      kind: 'trip',
      title: item.title,
      author: 'shared',
      createdAt: item.createdAt,
      destination: tr('سفرهای ما', 'Our trips'),
      targetId: ''
    }))];
    return items.filter(item => item.createdAt && !activityDismissedIds.includes(item.id)).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.dreams, data.memories, data.letters, data.stickerSends, data.events, data.music, data.sharedMedia, data.disputes, data.accountExpenses, data.shoppingItems, data.trips, language, activityDismissedIds]);
  const otherProfile = profile === 'Kimia' ? 'Ramin' : 'Kimia';
  const isUnreadActivity = item => item.author === otherProfile && !activityReadIds.includes(item.id) && (!activityLastVisit || new Date(item.createdAt).getTime() > new Date(activityLastVisit).getTime());
  ViewState.watch(()=>{
    if (props.section !== 'activity') return
    const read = allActivities.filter(item=>item.author===otherProfile).map(item=>item.id)
    setActivityReadIds(old=>Array.from(new Set([...old,...read])))
  },[props.section,profile,allActivities])
  const unreadActivityCount = allActivities.filter(isUnreadActivity).length;
  const activityKindLabel = kind => kind === 'dream' ? tr('رؤیا', 'Dream') : kind === 'memory' ? tr('خاطره', 'Memory') : kind === 'letter' ? tr('نامه', 'Letter') : kind === 'sticker' ? tr('کارت عشق', 'Love card') : kind === 'gift' ? tr('هدیه', 'Gift') : kind === 'event' ? tr('رویداد تقویم', 'Calendar event') : kind === 'music' ? tr('آهنگ', 'Song') : kind === 'media' ? tr('کتابخانه', 'Library') : kind === 'dispute' ? tr('آشتی و گفت‌وگو', 'Peace & Talk') : kind === 'expense' ? tr('هزینه‌ی مشترک', 'Shared expense') : kind === 'shopping' ? tr('سبد خرید', 'Shopping') : kind === 'trip' ? tr('سفر', 'Trip') : tr('فعالیت', 'Activity');
  const activityKindIcon = kind => kind === 'dream' ? '✨' : kind === 'memory' ? '📷' : kind === 'letter' ? '💌' : kind === 'gift' ? '🎁' : kind === 'sticker' ? '💗' : kind === 'event' ? '📅' : kind === 'music' ? '🎵' : kind === 'media' ? '🎬' : kind === 'dispute' ? '🕊️' : kind === 'expense' ? '🧾' : kind === 'shopping' ? '🛍️' : kind === 'trip' ? '🧳' : '🔔';
  const openActivity = item => {
    session.setItem('jump',JSON.stringify({kind:item.kind, id:item.targetId, album:item.albumId}))
    setActivityReadIds(old => old.includes(item.id) ? old : [...old, item.id]);
    if (item.kind === 'memory') setActiveAlbumId(item.albumId || 'all');
    if (item.kind === 'letter') {
      setSharedTab('letters');
      const letter=(data.letters||[]).find(x=>x.id===item.recordId);
      props.setOpenMailbox(letter&&_helpers.letterIsLocked(letter) ? 'future' : item.author === 'Ramin' ? 'ramin' : 'kimia');
    }
    if (item.kind === 'event') setCalendarTab('events');
    if (item.kind === 'dispute') setFunTab('dispute');
    if (item.kind === 'shopping') {
      setSharedTab('shopping');
      setSection('shared');
      return;
    }
    if (item.kind === 'trip') {
      setSharedTab('trips');
      setSection('shared');
      return;
    }
    if (item.targetId) setActivityTarget(item.targetId);
    setSection(item.section);
  };
  return {
    language,
    tr,
    allActivities,
    isUnreadActivity,
    unreadActivityCount,
    activityKindLabel,
    activityKindIcon,
    openActivity
  };
}

})
