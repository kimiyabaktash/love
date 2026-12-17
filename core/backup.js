// Minimal, dependency-free ZIP reader/writer for the original backup formats.
// Exports stored ZIP entries; imports stored or deflate-raw entries with CRC checks.
window.KimiaBackup=(()=>{
  if(typeof TextEncoder==='undefined'||typeof TextDecoder==='undefined')return {}
  const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true})
  const max=100*1024*1024
  const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0})
  const crc=bytes=>{let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
  function safeName(name){return typeof name==='string'&&name.length<=512&&!name.startsWith('/')&&!name.includes('\\')&&!name.includes('\0')&&name.split('/').every(p=>p&&p!=='.'&&p!=='..')}
  function zip(files){
    const locals=[],central=[];let offset=0,size=0,count=0
    for(const [name,data] of files){
      if(!safeName(name)||!(data instanceof Uint8Array)||++count>2000||data.length>max-size)throw Error('فایل پشتیبان بیش از حد بزرگ یا نامعتبر است.')
      size+=data.length
      const n=enc.encode(name),sum=crc(data)
      const h=new Uint8Array(30+n.length),v=new DataView(h.buffer)
      v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true)
      v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);h.set(n,30)
      const c=new Uint8Array(46+n.length),w=new DataView(c.buffer)
      w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true)
      w.setUint32(16,sum,true);w.setUint32(20,data.length,true);w.setUint32(24,data.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);c.set(n,46)
      locals.push(h,data);central.push(c);offset+=h.length+data.length
    }
    const e=new Uint8Array(22),v=new DataView(e.buffer)
    v.setUint32(0,0x06054b50,true);v.setUint16(8,count,true);v.setUint16(10,count,true)
    v.setUint32(12,central.reduce((n,x)=>n+x.length,0),true);v.setUint32(16,offset,true)
    const archive=new Blob([...locals,...central,e],{type:'application/zip'})
    if(archive.size>max)throw Error('حجم فایل از سقف بازیابی بیشتر است.')
    return archive
  }
  async function inflate(bytes,expected){
    if(typeof DecompressionStream==='undefined')throw Error('مرورگر ZIP فشرده را پشتیبانی نمی‌کند.')
    const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
    const chunks=[];let count=0
    try{while(true){const {value,done}=await reader.read();if(done)break;count+=value.length;if(count>expected)throw Error('ZIP size mismatch');chunks.push(value)}}
    finally{await reader.cancel().catch(()=>{})}
    const out=new Uint8Array(count);let pos=0;for(const x of chunks){out.set(x,pos);pos+=x.length}return out
  }
  async function unzip(blob){
    if(blob.size>max)throw Error('ZIP بیش از حد بزرگ است.')
    const bytes=new Uint8Array(await blob.arrayBuffer()),v=new DataView(bytes.buffer)
    if(bytes.length<22)throw Error('ZIP نامعتبر')
    let end=-1
    for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===bytes.length){end=i;break}
    if(end<0||v.getUint16(end+4,true)||v.getUint16(end+6,true))throw Error('ZIP نامعتبر')
    const count=v.getUint16(end+10,true),central=v.getUint32(end+16,true),centralSize=v.getUint32(end+12,true)
    if(count>2000||central+centralSize!==end||v.getUint16(end+8,true)!==count)throw Error('ZIP نامعتبر')
    const out=new Map();let pos=central,total=0
    for(let i=0;i<count;i++){
      if(pos+46>end||v.getUint32(pos,true)!==0x02014b50)throw Error('ZIP directory')
      const flags=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),sum=v.getUint32(pos+16,true)
      const compressed=v.getUint32(pos+20,true),length=v.getUint32(pos+24,true),nl=v.getUint16(pos+28,true),el=v.getUint16(pos+30,true),cl=v.getUint16(pos+32,true),offset=v.getUint32(pos+42,true)
      if(pos+46+nl+el+cl>end||flags&1||![0,8].includes(method)||length>max-total||offset+30>central)throw Error('ZIP entry invalid')
      const name=dec.decode(bytes.subarray(pos+46,pos+46+nl));pos+=46+nl+el+cl
      if(name.endsWith('/'))continue
      if(!safeName(name)||out.has(name)||v.getUint32(offset,true)!==0x04034b50||v.getUint16(offset+8,true)!==method)throw Error('ZIP entry invalid')
      const localName=v.getUint16(offset+26,true),localExtra=v.getUint16(offset+28,true),start=offset+30+localName+localExtra
      if(start+compressed>central||dec.decode(bytes.subarray(offset+30,offset+30+localName))!==name)throw Error('ZIP bounds')
      const raw=bytes.subarray(start,start+compressed),data=method===0?raw:await inflate(raw,length)
      if(data.length!==length||crc(data)!==sum)throw Error('ZIP checksum')
      total+=length;out.set(name,data)
    }
    if(pos!==end)throw Error('ZIP directory size')
    return out
  }
  const MIME={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',mp4:'video/mp4',mpeg:'audio/mpeg'}
  const extension=mime=>Object.keys(MIME).find(k=>MIME[k]===mime)||'bin'
  function binary64(bytes){let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)}
  function from64(text){return Uint8Array.from(atob(text),c=>c.charCodeAt(0))}
  function create(payload){
    const files=new Map();let number=0
    const json=JSON.stringify(payload,(_,value)=>{
      if(typeof value!=='string')return value
      if(value.startsWith('zip-media:')||value.startsWith('zip-text:'))return 'zip-text:'+value
      if(!value.startsWith('data:'))return value
      const match=/^data:([^;,]+);base64,([\s\S]+)$/.exec(value)
      if(!match||!Object.values(MIME).includes(match[1]))return value
      const name='media/'+String(++number).padStart(4,'0')+'.'+extension(match[1])
      files.set(name,from64(match[2]));return 'zip-media:'+name
    })
    files.set('data.json',enc.encode(json));return zip(files)
  }
  async function read(file){
    if(file.size>max)throw Error('فایل بیش از حد بزرگ است.')
    const sig=new Uint8Array(await file.slice(0,2).arrayBuffer())
    if(sig[0]!==80||sig[1]!==75)return JSON.parse(await file.text())
    const files=await unzip(file),json=files.get('data.json')
    if(!json)throw Error('data.json missing')
    return JSON.parse(dec.decode(json),(_,value)=>{
      if(typeof value==='string'&&value.startsWith('zip-text:'))return value.slice(9)
      if(typeof value!=='string'||!value.startsWith('zip-media:'))return value
      const name=value.slice(10),data=files.get(name),mime=MIME[name.split('.').pop()]
      if(!data||!mime)throw Error('فایل رسانه پشتیبان ناقص است.')
      return 'data:'+mime+';base64,'+binary64(data)
    })
  }
  async function exportStickers(items){
    const files=new Map(),stickers=[]
    for(const item of items){
      if(!item?.id||!item.blob)continue
      const name='stickers/'+item.id+'.'+extension(item.mime)
      if(!safeName(name)||files.has(name))throw Error('شناسه تصویر نامعتبر')
      files.set(name,new Uint8Array(await item.blob.arrayBuffer()))
      stickers.push({id:item.id,file:name,owner:item.owner,category:item.category,labelFa:item.labelFa,labelEn:item.labelEn,captionFa:item.captionFa,captionEn:item.captionEn,emoji:item.emoji})
    }
    files.set('manifest.json',enc.encode(JSON.stringify({format:'infinite-love-private-stickers',version:1,stickers})))
    return zip(files)
  }
  async function readStickers(file){
    if(file.size>40*1024*1024)throw Error('پک بیش از حد بزرگ است.')
    const files=await unzip(file),manifest=files.has('manifest.json')?JSON.parse(dec.decode(files.get('manifest.json'))):null
    if(manifest&&(manifest.format!=='infinite-love-private-stickers'||!Array.isArray(manifest.stickers)))throw Error('ساختار پک نامعتبر است.')
    const entries=manifest?manifest.stickers:[...files.keys()].filter(x=>/\.(png|jpe?g|gif|webp)$/i.test(x)&&!x.startsWith('__MACOSX/')).map(file=>({file}))
    if(!entries.length||entries.length>500)throw Error('تعداد تصاویر پک نامعتبر است.')
    return entries.map(item=>{
      const data=files.get(item.file),mime=MIME[item.file?.split('.').pop()?.toLowerCase()]
      if(!data||!mime||!mime.startsWith('image/')||data.length>8*1024*1024||item.id!==undefined&&(!/^[A-Za-z0-9_-]{1,150}$/.test(item.id)))throw Error('تصویر پک نامعتبر است.')
      return {...item,blob:new File([data],item.file.split('/').pop(),{type:mime})}
    })
  }
  async function collectImages(local,state,hashBlob){
    const library=await local.entries('sticker:id:')
    const hashes=new Set(library.map(([,item])=>item.hash))
    for(const send of state.stickerSends||[])if(send.imageHash)hashes.add(send.imageHash)
    const images=[]
    for(const hash of hashes){
      const item=await local.read('sticker:hash:'+hash)
      if(!item?.blob||await hashBlob(item.blob)!==hash)throw Error('تصویر استیکر ناقص است. ابتدا تصاویر را از Drive دریافت کن.')
      images.push({hash,src:'data:'+item.mime+';base64,'+binary64(new Uint8Array(await item.blob.arrayBuffer()))})
    }
    return {images,library:library.map(([,item])=>({id:item.id,hash:item.hash,owner:item.owner,custom:item.custom}))}
  }
  async function unpackImages(pack,state,hashBlob){
    if(pack===undefined)return []
    if(!Array.isArray(pack?.images)||!Array.isArray(pack.library))throw Error('Invalid sticker backup')
    const items=new Map(),ids=new Set()
    for(const {hash,src} of pack.images){
      const match=/^data:(image\/(?:jpeg|png|gif|webp));base64,([A-Za-z0-9+/=]+)$/.exec(src)
      if(!match||items.has(hash))throw Error('Invalid sticker image')
      const blob=new Blob([from64(match[2])],{type:match[1]})
      if(blob.size>8*1024*1024||await hashBlob(blob)!==hash)throw Error('Invalid sticker checksum')
      items.set(hash,{hash,blob,mime:blob.type,size:blob.size})
    }
    for(const send of state.stickerSends||[])if(send.imageHash&&!items.has(send.imageHash))throw Error('Missing sticker image')
    const result=[...items.values()]
    for(const {id,hash,owner,custom} of pack.library){
      if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,150}$/.test(id)||ids.has(id)||!items.has(hash))throw Error('Invalid sticker index')
      ids.add(id)
      const labels={}
      for(const k of ['category','emoji','labelFa','labelEn','captionFa','captionEn'])if(typeof custom?.[k]==='string')labels[k]=custom[k].slice(0,500)
      const meta={id,owner:owner==='Ramin'||owner==='both'?owner:'Kimia',...labels}
      result.push({...items.get(hash),...meta,custom:custom?meta:undefined})
    }
    return result
  }
  return {collectImages,unpackImages,zip,unzip,create,read,exportStickers,readStickers}
})()
