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
  function has(id) { return factories.has(id) }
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
  // A slow or flaky connection must not kill the whole app because one tab
  // chunk failed once: retry the same file with backoff before giving up.
  function script(name) {
    if (!pending.has(name)) pending.set(name,new Promise((resolve,reject)=>{
      const attempt = tries => {
        const el = document.createElement('script')
        el.dataset.retryable = '1'
        el.src = './'+name+'?v='+(window.KimiaBuild || 'dev')+(tries ? '&retry='+tries : '')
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
    if (!has('tabs/'+name+'/screen')) await script('core/bundle/tab-'+name+'.js')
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
  return {define,get,screen,script,session}
})()
