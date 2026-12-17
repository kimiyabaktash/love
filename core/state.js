// Each mounted view owns its values, timers and event subscriptions.
window.ViewState = (() => {
  let current
  function enter(owner, run) {
    const parent = current
    current = owner
    owner.index = 0
    try { return run() } finally { current = parent }
  }
  function slot(init) {
    const index = current.index++
    if (!current.values[index]) current.values[index] = init()
    return current.values[index]
  }
  function state(initial) {
    const owner = current
    const field = slot(() => {
      const item = {value: typeof initial === 'function' ? initial() : initial}
      item.write = update => {
        if (owner.closed) return
        const next = typeof update === 'function' ? update(item.value) : update
        if (Object.is(next,item.value)) return
        item.value = next
        owner.refresh()
      }
      return item
    })
    return [field.value,field.write]
  }
  function changed(before,after) {
    return !before || !after || before.length !== after.length || after.some((x,i)=>!Object.is(x,before[i]))
  }
  function memo(make,deps) {
    const item = slot(()=>({}))
    if (changed(item.deps,deps)) {
      item.value = make()
      item.deps = deps
    }
    return item.value
  }
  function watch(run,deps) {
    const owner = current
    const item = slot(()=>({}))
    if (!changed(item.deps,deps)) return
    item.deps = deps
    owner.effects.push(() => {
      if (typeof item.cleanup === 'function') item.cleanup()
      item.cleanup = run()
    })
  }
  function dispose(owner) {
    owner.closed = true
    for (const item of owner.values) if (typeof item.cleanup === 'function') item.cleanup()
  }
  return {enter,dispose,state,memo,watch,ref:value=>slot(()=>({current:value})),callback:(fn,deps)=>memo(()=>fn,deps)}
})()
