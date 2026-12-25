// Photos are data URLs inside the shared state. Records on disk and on Drive
// keep only {usMedia: hash} in their place, so each photo is written once
// instead of again with every small edit.
window.UsMedia=(()=>{
  const LARGE=2048
  const plain=value=>{
    if(value===null||typeof value!=='object')return false
    const proto=Object.getPrototypeOf(value)
    return proto===null||Object.getPrototypeOf(proto)===null
  }
  const isRef=value=>plain(value)&&typeof value.usMedia==='string'&&
    /^[a-f0-9]{64}$/.test(value.usMedia)&&Object.keys(value).length===1
  // Synchronous copy, so later edits never leak into a queued save.
  // refs holds one placeholder object per distinct photo text; its hash is
  // filled in by resolve(). kept lists hashes that were already references.
  function split(source){
    const refs=new Map(),kept=new Set()
    function copy(value){
      if(typeof value==='string'&&value.length>=LARGE&&value.startsWith('data:')){
        if(!refs.has(value))refs.set(value,{usMedia:''})
        return refs.get(value)
      }
      if(Array.isArray(value))return value.map(copy)
      if(!plain(value))return value
      if(isRef(value))kept.add(value.usMedia)
      return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,copy(item)]))
    }
    return {slim:copy(source),refs,kept}
  }
  async function resolve(parts,hash){
    for(const [text,ref] of parts.refs)ref.usMedia=await hash(text)
    return parts
  }
  function hashes(value,out=new Set()){
    if(isRef(value))out.add(value.usMedia)
    else if(Array.isArray(value))for(const item of value)hashes(item,out)
    else if(plain(value))for(const item of Object.values(value))hashes(item,out)
    return out
  }
  function join(value,texts){
    if(isRef(value)){
      const text=texts.get(value.usMedia)
      if(typeof text!=='string')throw Error('فایل یک عکس پیدا نشد. اطلاعات دست‌نخورده ماند؛ دوباره باز کن.')
      return text
    }
    if(Array.isArray(value))return value.map(item=>join(item,texts))
    if(!plain(value))return value
    return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,join(item,texts)]))
  }
  async function pool(items,limit,run){
    const queue=[...items]
    await Promise.all(Array.from({length:Math.min(limit,queue.length)},async()=>{
      while(queue.length)await run(queue.shift())
    }))
  }
  return {split,resolve,hashes,join,pool}
})()
