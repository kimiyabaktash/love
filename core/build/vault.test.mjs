import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
const ctx=createContext({crypto,Blob,File,TextEncoder,TextDecoder,Uint8Array,DataView,structuredClone,URL,URLSearchParams,atob,btoa,confirm:()=>true})
ctx.window=ctx
for(const name of ['media','vault','backup','drive','cloud','intro-video','onboarding','google','access']){
  runInContext(readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8'),ctx)
}
const {UsVault:v,UsCloud:cloud,UsIntroVideo:intro,KimiaBackup:backup,KimiaDrive:d}=ctx
const pair={woman:'آوا',man:'سام',id:crypto.randomUUID(),self:'woman'}
const secret=v.recovery()
const first=await v.create(secret)
const second=await v.create(secret)
const makeLocal=keys=>({keys,read:async()=>undefined,assertCurrent:async()=>{}})
const state={moods:[],letters:[{id:'a',body:'secret payload'}]}
function fake(){
  const records=[]
  return {records,list:async kind=>records.filter(r=>r.kind===kind),
    download:async id=>records.find(r=>r.id===id).body,
    create:async(kind,body,appProperties)=>{
      const id=crypto.randomUUID();records.push({kind,body,id,appProperties});return id
    }}
}
test('device keys survive browser cloning and reject unrelated keys and tampering',async()=>{
  const keys=structuredClone(first.bundle)
  assert.equal(keys.local.extractable,false)
  assert.deepEqual(Object.keys(first.header).sort(),['check','device'])
  const blob=await v.seal(keys.local,'workspace',new TextEncoder().encode('private'))
  assert.equal(new TextDecoder().decode(await v.open(keys.local,'workspace',blob)),'private')
  await assert.rejects(v.open(second.bundle.local,'workspace',blob))
  await assert.rejects(v.open(keys.local,'other',blob))
  const bytes=new Uint8Array(await blob.arrayBuffer());bytes[14]^=1
  await assert.rejects(v.open(keys.local,'workspace',new Blob([bytes])))
  const recovered=await v.create(secret,first.header.device)
  await v.open(recovered.bundle.local,'workspace',blob)
  const wrong=await v.create(v.recovery(),first.header.device)
  await assert.rejects(v.open(wrong.bundle.local,'check',first.header.check))
})
test('encrypted identity, two different roles, reject third device and changed name',async()=>{
  const api=fake()
  assert.ok(d.equal(await cloud.identity(api,first.bundle,pair,true),pair))
  assert.equal((await cloud.identity(api,second.bundle,null)).self,'man')
  await assert.rejects(cloud.identity(api,{...second.bundle,device:'third'},null))
  await assert.rejects(cloud.identity(api,first.bundle,{...pair,man:'X'}))
  assert.equal(api.records.length,2)
  const replacement=await v.create(secret)
  assert.equal((await cloud.identity(api,replacement.bundle,null,false,'replace')).self,'woman')
  await assert.rejects(cloud.identity(api,first.bundle,pair))
  const answers=[false,true]
  ctx.confirm=()=>answers.shift()
  const partnerReplacement=await v.create(secret)
  assert.equal((await cloud.identity(api,partnerReplacement.bundle,null,false,'replace')).self,'man')
  ctx.confirm=()=>true
  assert.equal((await cloud.identity(api,replacement.bundle,null)).self,'woman')
  await intro.upload(api,replacement.bundle,{...pair,self:'woman'},new File(['fake-video'],'a.mp4',{type:'video/mp4'}))
  const found=await intro.fetchFor(api,partnerReplacement.bundle,{...pair,self:'man'})
  assert.equal(await found.blob.text(),'fake-video')
  assert.equal(await intro.fetchFor(api,replacement.bundle,{...pair,self:'woman'}),null)
  await intro.upload(api,replacement.bundle,{...pair,self:'woman'},new File(['birthday-video'],'b.mp4',{type:'video/mp4'}))
  const queued=await intro.queue(api,{...pair,self:'man'})
  assert.equal(queued.length,2)
  assert.equal(await (await intro.fetchOne(api,partnerReplacement.bundle,queued[1])).blob.text(),'birthday-video')
  const album=await intro.album(api,{...pair,self:'man'})
  assert.equal(album.length,2)
  assert.equal(album[0].from,'woman')
  await intro.remove(api,replacement.bundle,{...pair,self:'woman'})
  assert.equal((await intro.queue(api,{...pair,self:'man'})).length,0)
  assert.equal((await intro.album(api,{...pair,self:'man'})).length,2)
  await intro.upload(api,replacement.bundle,{...pair,self:'woman'},new File(['future'],'c.mp4',{type:'video/mp4'}),{showAt:new Date(Date.now()+86400000).toISOString()})
  assert.equal((await intro.queue(api,{...pair,self:'man'})).length,0)
  assert.equal((await intro.album(api,{...pair,self:'man'})).length,2)
  assert.equal((await intro.album(api,{...pair,self:'woman'})).length,3)
  await cloud.releaseSeat(api,partnerReplacement.bundle,{...pair,self:'man'})
  const nextPartner=await v.create(secret)
  assert.equal((await cloud.identity(api,nextPartner.bundle,null)).self,'man')
  // Exiting again from the old, no-longer-owner device is quiet and
  // does not free the new holder's seat.
  await cloud.releaseSeat(api,partnerReplacement.bundle,{...pair,self:'man'})
  assert.equal((await cloud.identity(api,nextPartner.bundle,null)).self,'man')
})
test('two devices restore verified snapshots, stale writes and missing files fail',async()=>{
  const api=fake(),local=makeLocal(first.bundle)
  const id=await cloud.publish(api,local,pair,state,null)
  assert.ok(!(await api.records[0].body.text()).includes('secret payload'))
  assert.ok(d.equal((await cloud.read(api,second.bundle,pair,null)).data,state))
  await assert.rejects(cloud.publish(api,local,pair,state,null))
  const id2=await cloud.publish(api,local,pair,state,id)
  assert.equal((await cloud.read(api,second.bundle,pair,id)).head,id2)
  assert.equal(api.records.length,2)
  api.records.shift()
  await assert.rejects(cloud.read(api,first.bundle,pair,id))
  api.records[0].body=new Blob(['truncated'])
  await assert.rejects(cloud.read(api,first.bundle,pair,id2))
})
test('concurrent snapshot branches and interruption preserve previous version',async()=>{
  const api=fake(),local=makeLocal(first.bundle)
  const id=await cloud.publish(api,local,pair,state,null)
  await assert.rejects(cloud.publish({...api,create:async()=>{throw Error('offline')}},local,pair,state,id))
  assert.equal(api.records.length,1)
  await cloud.publish(api,local,pair,state,id)
  api.records.push({...api.records[1],id:'sibling'})
  await assert.rejects(cloud.read(api,first.bundle,pair,id))
})
test('shared media includes only sent image hashes and never local library',async()=>{
  const blob=new Blob(['fixture'],{type:'image/png'}),hash=await v.digest(blob)
  const local={keys:first.bundle,read:async k=>k==='sticker:hash:'+hash?{hash,blob,mime:blob.type}:null}
  const packet=await cloud.pack(local,pair,{...state,stickerSends:[{id:'b',imageHash:hash}]},'root')
  const restored=await cloud.unpack(second.bundle,pair,packet)
  assert.equal(restored.images.length,1)
  assert.equal(await restored.images[0].blob.text(),'fixture')
  await assert.rejects(cloud.pack(local,pair,{...state,periodCycles:[]},'root'))
  await assert.rejects(cloud.unpack(second.bundle,{...pair,id:'wrong'},packet))
})
test('independent encrypted backup survives recovery on another device',async()=>{
  const zip=backup.create({data:state,pair,periodCycles:[{id:'cycle'}]})
  const blob=await v.seal(first.bundle.backup,'backup',await zip.arrayBuffer())
  const restored=await ctx.UsAccess.readBackup(blob,second.bundle)
  assert.equal(restored.periodCycles[0].id,'cycle')
  assert.ok(d.equal(restored.data,state))
  await assert.rejects(ctx.UsAccess.readBackup(blob,(await v.create(v.recovery())).bundle))
})

test('Drive HTTP adapter requests only two scopes and commits after verified download',async()=>{
  const calls=[],api=ctx.UsGoogle
  let uploaded,corrupt=false
  Object.assign(ctx,{AbortController,setTimeout,clearTimeout,US_GOOGLE_CLIENT_ID:'fixture.apps.googleusercontent.com',
    google:{accounts:{oauth2:{
      hasGrantedAllScopes:()=>true,initTokenClient(options){
        assert.deepEqual(options.scope.split(' '),['https://www.googleapis.com/auth/drive.file','https://www.googleapis.com/auth/drive.appdata'])
        return {requestAccessToken:()=>options.callback({access_token:'only-in-memory',expires_in:3600})}
      }
    }}},
    fetch:async(url,opts)=>{
      assert.equal(url.origin,'https://www.googleapis.com')
      assert.equal(opts.headers.Authorization,'Bearer only-in-memory')
      assert.equal(opts.credentials,'omit')
      const method=opts.method||'GET';calls.push(method)
      if(url.searchParams.has('q'))return Response.json({files:[{id:'parent'}]})
      if(method==='POST'){
        assert.equal(JSON.parse(opts.body).appProperties.usV2,'pending')
        return new Response(null,{headers:{Location:'https://www.googleapis.com/upload/drive/v3/files?upload_id=test'}})
      }
      if(method==='PUT'){uploaded=opts.body;return Response.json({id:'example_id'})}
      if(method==='PATCH')return Response.json(JSON.parse(opts.body))
      return new Response(corrupt?'bad':uploaded)
    }})
  await api.login()
  await api.create('snapshot',new Blob(['fixture']),{parent:'root'})
  assert.equal(calls.join(','),'GET,POST,PUT,GET,PATCH')
  corrupt=true
  await assert.rejects(api.create('snapshot',new Blob(['fixture']),{parent:'root'}))
  assert.equal(calls.at(-1),'GET')
  api.logout()
  await assert.rejects(api.list('pair'))
  assert.equal(api.active(),false)
})

test('Drive session survives a fresh page; expiry and 401 renew silently, logout opts out',async()=>{
  const prompts=[],hints=[]
  Object.assign(ctx,{AbortController,setTimeout,clearTimeout,US_GOOGLE_CLIENT_ID:'fixture.apps.googleusercontent.com',
    google:{accounts:{oauth2:{hasGrantedAllScopes:()=>true,initTokenClient:options=>({
      requestAccessToken:override=>{prompts.push(override?.prompt);hints.push(override?.login_hint);options.callback({access_token:'fixture',expires_in:3600})}
    })}}}})
  let saved
  const local={async driveSession(value){
    if(value===undefined)return structuredClone(saved)
    saved=structuredClone(value)
  }}
  const reload=async()=>{
    runInContext(readFileSync(new URL('../google.js',import.meta.url),'utf8'),ctx)
    await ctx.UsGoogle.restore(local)
    return ctx.UsGoogle
  }
  const api=await reload()
  await api.login()
  assert.deepEqual(prompts,['']) // no account chooser on ordinary sign-in
  // Remembering learns the account email (login_hint) from Drive about, so
  // later renewals can name the account instead of showing the picker.
  ctx.fetch=async url=>String(url).includes('/drive/v3/about')
    ?Response.json({user:{emailAddress:'couple@example.com'}}):new Response(null,{status:503})
  await api.remember(local)
  assert.equal(saved.hint,'couple@example.com')
  let cookie=''
  ctx.document={baseURI:'https://example.org/love/',get cookie(){return cookie.split(';')[0]},set cookie(value){cookie=value}}
  await api.remember(local)
  assert.ok(cookie.startsWith('us_drive_id='+saved.sessionId+'; Path=/love/;'))
  assert.ok(!cookie.includes('fixture'))
  const original=saved
  ctx.fetch=async()=>new Response(null,{status:503})
  await assert.rejects(api.list('pair'))
  assert.equal(api.active(),true)
  const validCookie=cookie
  cookie='us_drive_id=00000000-0000-4000-8000-000000000000; Path=/love/'
  assert.equal((await reload()).active(),true)
  assert.equal(ctx.document.cookie,validCookie.split(';')[0])
  // Expired grant: dead token dropped, account link kept, silent renewal
  // reconnects with no account chooser.
  saved={...original,expires:Date.now()-1}
  const expired=await reload()
  assert.equal(expired.active(),false)
  assert.equal(expired.linked(),true)
  assert.equal(saved.token,undefined)
  assert.equal(await expired.renew(true),true)
  assert.equal(expired.active(),true)
  assert.equal(prompts.at(-1),'none') // truly silent: no Google screen at all
  assert.equal(hints.at(-1),'couple@example.com')
  assert.equal(saved.linked,true)
  assert.equal(saved.hint,'couple@example.com')
  // A tap-gesture reconnect (popup-blocker fallback) is prompt:'' + hint,
  // still with no account chooser to tap through.
  saved={...original,expires:Date.now()-1}
  const tapped=await reload()
  assert.equal(await tapped.renew(true,true),true)
  assert.equal(prompts.at(-1),'')
  assert.equal(hints.at(-1),'couple@example.com')
  // A 401 renews once and retries; a second 401 keeps the link for the
  // one-tap reconnect instead of forgetting the account.
  saved=original
  let calls=0
  ctx.fetch=async url=>String(url).includes('/drive/v3/about')
    ?Response.json({user:{emailAddress:'couple@example.com'}})
    :(calls++,new Response(null,{status:401}))
  await assert.rejects((await reload()).list('pair'))
  assert.equal(calls,2)
  const after401=await reload()
  assert.equal(after401.active(),false)
  assert.equal(after401.linked(),true)
  // Explicit logout opts out: no silent resurrection on the next entry.
  saved=original
  const next=await reload()
  assert.equal(next.active(),true)
  await next.logout()
  assert.equal(saved.hint,'') // logout forgets the account hint too
  assert.match(cookie,/Max-Age=0;/)
  const loggedOut=await reload()
  assert.equal(loggedOut.active(),false)
  assert.equal(loggedOut.optedOut(),true)
  assert.equal(await loggedOut.renew(true),false)
  // A different OAuth client never inherits the saved grant.
  saved={...original,client:'another'}
  const foreign=await reload()
  assert.equal(foreign.active(),false)
  assert.equal(foreign.optedOut(),true)
  // First registration / new device still gets the account picker.
  await foreign.login({choose:true})
  assert.equal(prompts.at(-1),'select_account')
  assert.equal(hints.at(-1),undefined) // picker stays free to choose
})
