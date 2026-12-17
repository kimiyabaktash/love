// Apply attributes and listeners directly to the live HTML and SVG nodes.
window.Dom = (() => {
  const svg = 'http://www.w3.org/2000/svg'
  const group = Symbol('group')
  const unitless = new Set(['opacity','zIndex','lineHeight','fontWeight','flex','flexGrow','flexShrink','order','strokeWidth','scale','aspectRatio','gridColumn','gridRow','zoom'])
  const boolean = new Set(['checked','disabled','hidden','multiple','required','readOnly','controls','loop','muted','autoPlay','playsInline','open','selected','noValidate'])
  function style(el,old={},next={}) {
    for (const key of new Set([...Object.keys(old),...Object.keys(next)])) {
      if (old[key] === next[key]) continue
      let value = next[key] == null ? '' : next[key]
      if (key.startsWith('--')) el.style.setProperty(key,value)
      else {
        if (typeof value === 'number' && value && !unitless.has(key)) value += 'px'
        el.style[key] = value
      }
    }
  }
  function bind(el,old,next,effects) {
    for (const key of new Set([...Object.keys(old),...Object.keys(next)])) {
      const value = next[key]
      if (key === 'children' || key === 'key' || key === 'value' || old[key] === value) continue
      if (key === 'style') { style(el,old.style || {},value || {}); continue }
      if (key === 'ref') {
        assign(old.ref,null)
        assign(value,el)
        continue
      }
      if (key === 'autoFocus') { if (value) effects.push(()=>el.focus()); continue }
      if (/^on[A-Z]/.test(key)) {
        const capture = key.endsWith('Capture')
        let event = key.slice(2).replace(/Capture$/,'').toLowerCase()
        if (event === 'change' && (el.localName === 'textarea' || (el.localName === 'input' && !['file','radio','checkbox'].includes(next.type)))) event = 'input'
        if (old[key]) el.removeEventListener(event,old[key],capture)
        if (value) el.addEventListener(event,value,capture)
        continue
      }
      if (boolean.has(key)) { el[key] = !!value; continue }
      let attr = key === 'className' ? 'class' : key === 'htmlFor' ? 'for' : key
      if (el.namespaceURI === svg && /^(stroke|fill|clip|stop|font|text|dominant|color|vector|pointer|paint)[A-Z]/.test(attr)) attr = attr.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())
      if (value == null) el.removeAttribute(attr)
      else el.setAttribute(attr,String(value))
    }
  }
  function assign(ref,node) {
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }
  // A view returns a writer. Only changed text, attributes and positions touch the DOM.
  function element(tag,props={},key) {
    const write = (target,path) => target.build(tag,props,path)
    write.id = key == null ? props.key : key
    return write
  }
  function mount(root,view) {
    let owners = new Map(), nodes = new Map(), pending = false
    function refresh() {
      if (pending) return
      pending = true
      queueMicrotask(draw)
    }
    function draw() {
      pending = false
      const effects = [], live = new Map(), used = new Map()
      function container(parent) {
        let cursor = parent.firstChild
        function insert(node) {
          if (cursor !== node) parent.insertBefore(node,cursor)
          cursor = node.nextSibling
        }
        function visit(value,path) {
          if (value == null || typeof value === 'boolean' || value === '') return
          if (Array.isArray(value)) {
            value.forEach((part,i)=>visit(part,path+'/'+(part && part.id != null ? 'k'+encodeURIComponent(part.id) : i)))
          } else if (typeof value === 'function') value({build},path)
          else {
            const text = String(value)
            const node = nodes.get(path+"#text")?.el
            const el = node?.nodeType === 3 ? node : document.createTextNode(text)
            if (el.data !== text) el.data = text
            used.set(path+"#text",{el})
            insert(el)
          }
        }
        function build(tag,props,path) {
          if (tag === group) return visit(props.children,path+'/group')
          if (typeof tag === 'function') {
            const id = path+':'+tag.name+':'+(props.key ?? '')
            let owner = owners.get(id)
            if (owner?.tag !== tag) owner = {tag,values:[],refresh}
            owner.effects = effects
            live.set(id,owner)
            visit(ViewState.enter(owner,()=>tag(props)),id+'/body')
            return
          }
          const id = path+':'+tag
          const prev = nodes.get(id)
          const el = prev?.el || (tag === 'svg' || parent.namespaceURI === svg ? document.createElementNS(svg,tag) : document.createElement(tag))
          bind(el,prev?.props || {},props,effects)
          used.set(id,{el,props})
          insert(el)
          if (tag !== 'textarea') container(el)(props.children,id)
          if (props.value != null) {
            if (el.value !== String(props.value)) el.value = props.value
            if (tag === "input" || tag === "option") el.setAttribute("value",props.value)
          }
        }
        return (value,path) => {
          visit(value,path)
          while (cursor) {
            const extra = cursor
            cursor = cursor.nextSibling
            extra.remove()
          }
        }
      }
      container(root)(element(view),'root')
      for (const [id,owner] of owners) if (live.get(id)!==owner) ViewState.dispose(owner)
      for (const [id,item] of nodes) if (!used.has(id) && item.props?.ref?.current === item.el) assign(item.props.ref,null)
      nodes = used
      owners = live
      for (const effect of effects) effect()
    }
    draw()
    return refresh
  }
  return {element,group,mount}
})()
