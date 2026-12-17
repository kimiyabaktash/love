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
  function script(name) {
    if (name === 'activity') return Promise.resolve()
    if (!pending.has(name)) pending.set(name,new Promise((resolve,reject)=>{
      const el = document.createElement('script')
      el.src = './features/'+name+'.js'
      el.onload = resolve
      el.onerror = () => { pending.delete(name); reject(Error(name)) }
      document.head.append(el)
    }))
    return pending.get(name)
  }
  async function screen(name) {
    const parts = name==='letters' ? ['paper0','paper1','envelope-models','envelope-assets'] : []
    await Promise.all([name,...parts].map(script))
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
