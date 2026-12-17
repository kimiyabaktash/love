// The random recovery secret never goes to Drive. Separate keys per purpose.
window.UsVault=(()=>{
  const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true})
  const bytes=n=>crypto.getRandomValues(new Uint8Array(n))
  const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')
  const digest=async blob=>hex(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))
  const recovery=()=>hex(bytes(32))
  const aes={name:'AES-GCM',length:256}
  async function passwordKey(password,salt){
    if(typeof password!=='string'||password.trim().length<12)throw Error('رمز دستگاه باید حداقل ۱۲ نویسه باشد.')
    const raw=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey'])
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},raw,aes,false,['encrypt','decrypt'])
  }
  async function seal(key,label,plain){
    const iv=bytes(12)
    const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('us-v2/'+label)},key,plain)
    return new Blob([iv,body],{type:'application/octet-stream'})
  }
  async function open(key,label,blob){
    const iv=await blob.slice(0,12).arrayBuffer()
    try{return await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:enc.encode('us-v2/'+label)},key,await blob.slice(12).arrayBuffer())}
    catch{throw Error('رمز یا کلید نادرست است یا فایل تغییر کرده است.')}
  }
  async function keys(code,device){
    if(!/^[a-f0-9]{64}$/.test(code))throw Error('کلید بازیابی باید ۶۴ رقم هگز باشد.')
    const raw=Uint8Array.from(code.match(/../g),x=>parseInt(x,16))
    const root=await crypto.subtle.importKey('raw',raw,'HKDF',false,['deriveKey'])
    const derive=purpose=>crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode('us-v2'),info:enc.encode(purpose)},root,aes,false,['encrypt','decrypt'])
    return {device,local:await derive('local/'+device),shared:await derive('shared'),identity:await derive('identity'),backup:await derive('backup')}
  }
  async function create(code,password,device=crypto.randomUUID()){
    const salt=bytes(16),bundle=await keys(code,device)
    const wrap=await seal(await passwordKey(password,salt),device,enc.encode(code))
    const check=await seal(bundle.local,'check',enc.encode(device))
    return {header:{salt,wrap,device,check},bundle}
  }
  async function unlock(header,password){
    const key=await passwordKey(password,header.salt)
    const bundle=await keys(dec.decode(await open(key,header.device,header.wrap)),header.device)
    await open(bundle.local,'check',header.check)
    return bundle
  }
  async function reset(header,code,password){
    const result=await create(code,password,header.device)
    await open(result.bundle.local,'check',header.check)
    return result
  }
  return {recovery,create,unlock,reset,seal,open,digest}
})()
