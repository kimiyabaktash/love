// A single registry supports classic file: scripts and on-demand web chunks.
window.Kimia = (() => {
  const factories = new Map(), loaded = new Map(), pending = new Map(), values = new Map()
  const session = {
    setItem: (key,value) => values.set(key,String(value)),
    getItem: key => values.get(key) ?? null,
    removeItem: key => values.delete(key)
  }
  const jsx = (type, props, key) => React.createElement(type,key == null ? props : {...props,key})
  loaded.set('react',React)
  loaded.set('jsx',{jsx,jsxs:jsx,Fragment:React.Fragment})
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
      "tabs/calendar/screen.js",
      "tabs/calendar/work-recurrence.js"
    ],
    "dreams": [
      "tabs/dreams/model.js",
      "tabs/dreams/screen.js"
    ],
    "letters": [
      "tabs/letters/envelope-assets.js",
      "tabs/letters/envelope-models.js",
      "tabs/letters/letter-sheet-ornaments.js",
      "tabs/letters/letters-filter.js",
      "tabs/letters/model.js",
      "tabs/letters/screen.js",
      "tabs/letters/paper0.js",
      "tabs/letters/paper1.js"
    ],
    "fun": [
      "tabs/fun/model.js",
      "tabs/fun/screen.js"
    ],
    "loveCards": [
      "tabs/loveCards/love-cards.js",
      "tabs/loveCards/model.js",
      "tabs/loveCards/screen.js",
      "tabs/loveCards/sticker-card-art.js",
      "tabs/loveCards/sticker-text.js"
    ],
    "memories": [
      "tabs/memories/model.js",
      "tabs/memories/screen.js"
    ],
    "money": [
      "tabs/money/model.js",
      "tabs/money/screen.js"
    ],
    "mood": [
      "tabs/mood/model.js",
      "tabs/mood/screen.js"
    ],
    "music": [
      "tabs/music/model.js",
      "tabs/music/music-lyrics.js",
      "tabs/music/screen.js"
    ],
    "settings": [
      "tabs/settings/model.js",
      "tabs/settings/screen.js"
    ]
  }
  function script(name) {
    if (!pending.has(name)) pending.set(name,new Promise((resolve,reject)=>{
      const el = document.createElement('script')
      el.src = './'+name
      el.onload = resolve
      el.onerror = () => { pending.delete(name); reject(Error(name)) }
      document.head.append(el)
    }))
    return pending.get(name)
  }
  async function screen(name) {
    if (name !== 'activity') await Promise.all(chunks[name].map(script))
    const View = get('tabs/'+name+'/screen').default
    return {default: function Feature(props) {
      React.useEffect(() => {
        const jump = JSON.parse(session.getItem('jump') || '{}')
        session.removeItem('jump')
        if (jump.id) document.getElementById(jump.id)?.scrollIntoView({block:'center'})
      }, [])
      return React.createElement(View,props)
    }}
  }
  return {define,get,screen,session}
})()
