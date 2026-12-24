// A single registry supports classic file: scripts and on-demand web chunks.
window.Kimia = (() => {
  const factories = new Map(), loaded = new Map(), pending = new Map(), values = new Map()
  const session = {
    setItem(key,value) {
      values.set(key,String(value))
      if(key!=='jump'&&!/drive|token|secret|password/i.test(key))window.KimiaLocal?.setPref('session:'+key,value)
    },
    getItem(key) {
      if(values.has(key))return values.get(key)
      return key==='jump'||/drive|token|secret|password/i.test(key)?null:window.KimiaLocal?.pref('session:'+key)??null
    },
    removeItem(key){values.delete(key);if(key!=='jump')window.KimiaLocal?.delPref('session:'+key)}
  }
  function define(id, factory) { factories.set(id, factory) }
  function get(id) {
    if (!loaded.has(id)) {
      const build = factories.get(id)
      if (!build) throw Error('Missing module '+id)
      const result = {}
      build(result,get,session)
      loaded.set(id,result)
    }
    return loaded.get(id)
  }
  const chunks = {
  "calendar": [
    "tabs/calendar/model.js",
    "tabs/calendar/calendar.js",
    "tabs/calendar/work-recurrence.js",
    "tabs/calendar/ovulation.js"
  ],
  "dreams": [
    "tabs/dreams/model.js",
    "tabs/dreams/dreams.js"
  ],
  "letters": [
    "tabs/letters/envelope-assets.js",
    "tabs/letters/envelope-models.js",
    "tabs/letters/letter-sheet-ornaments.js",
    "tabs/letters/letters-filter.js",
    "tabs/letters/mailbox-assets.js",
    "tabs/letters/model.js",
    "tabs/letters/letters.js",
    "tabs/letters/paper3.js",
    "tabs/letters/sheet-models.js",
    "tabs/letters/paper2.js",
    "tabs/letters/together.js"
  ],
  "fun": [
    "tabs/fun/model.js",
    "tabs/fun/fun.js"
  ],
  "loveCards": [
    "core/components/lantern-assets.js",
    "core/components/LanternCard.js",
    "tabs/loveCards/model.js",
    "tabs/loveCards/loveCards.js"
  ],
  "memories": [
    "tabs/memories/model.js",
    "tabs/memories/memories.js"
  ],
  "money": [
    "tabs/money/model.js",
    "tabs/money/money.js"
  ],
  "mood": [
    "tabs/mood/model.js",
    "tabs/mood/mood.js"
  ],
  "music": [
    "tabs/music/model.js",
    "tabs/music/music-lyrics.js",
    "tabs/music/music.js"
  ],
  "settings": [
    "tabs/settings/model.js",
    "tabs/settings/sticker-settings.js",
    "tabs/settings/settings.js"
  ],
  "home": [
    "core/components/lantern-assets.js",
    "core/components/LanternCard.js",
    "tabs/home/model.js",
    "tabs/home/home-letter.js",
    "tabs/home/home.js"
  ]
}
  // A slow or flaky connection must not kill the whole app because one tab
  // chunk failed once: retry the same file with backoff before giving up.
  function script(name) {
    if (!pending.has(name)) pending.set(name,new Promise((resolve,reject)=>{
      const attempt = tries => {
        const el = document.createElement('script')
        el.dataset.retryable = '1'
        el.src = './'+name+(tries ? '?retry='+tries : '')
        el.onload = resolve
        el.onerror = () => {
          el.remove()
          if (tries >= 5) { pending.delete(name); reject(Error(name)) }
          else setTimeout(() => attempt(tries+1), 500*2**tries)
        }
        document.head.append(el)
      }
      attempt(0)
    }))
    return pending.get(name)
  }
  async function screen(name) {
    if (name !== 'activity') await Promise.all(chunks[name].map(script))
    const View = get('tabs/'+name+'/screen').default
    return {default: function Feature(props) {
      ViewState.watch(() => {
        const jump = JSON.parse(session.getItem('jump') || '{}')
        session.removeItem('jump')
        if (jump.id) document.getElementById(jump.id)?.scrollIntoView({block:'center'})
      }, [])
      return Dom.element(View,props)
    }}
  }
  return {define,get,screen,session}
})()
