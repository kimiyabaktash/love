import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
function load(p,name){
 const window={}
 runInNewContext(read(p),{window,URL,AbortController,setTimeout,clearTimeout,Response,Blob,File,TextEncoder,TextDecoder,Uint8Array,DataView,DecompressionStream,atob,btoa})
 return window[name]
}
const d=load('core/drive.js','KimiaDrive'),z=load('core/backup.js','KimiaBackup')
const config={url:'https://script.google.com/macros/s/test/exec',key:'fixture-only',deviceId:'test-device',profile:'test'}
const state=(title='base')=>({moods:[],dreams:[{id:'a',title}]})
const reply=v=>new Response(JSON.stringify(v))
const merge=(remote,local)=>({...remote,...local})
test('first Drive connection pulls and backs up without uploading',async()=>{
 const actions=[],saved=[]
 const result=await d.sync(config,state(),{backup:async(...v)=>saved.push(v),merge,transport:async(url,opts)=>{
 assert.equal(url,config.url);assert.equal(opts.credentials,'omit');assert.equal(opts.headers['Content-Type'],'text/plain;charset=utf-8')
 const body=JSON.parse(opts.body);actions.push(body.action);return reply({ok:true,rev:'4',data:state()})
 }})
 assert.equal(actions.join(','),'pull');assert.equal(saved.length,1);assert.equal(result.rev,'4')
})
test('missing revision cannot upload',async()=>{
 let n=0
 await assert.rejects(d.sync(config,state(),{upload:true,backup:async()=>{},merge,transport:async()=>{n++;return reply({ok:true,data:state()})}}))
 assert.equal(n,1)
})
test('concurrent record edit is backed up and blocks push',async()=>{
 let n=0,saved=0
 await assert.rejects(d.sync(config,state('local'),{upload:true,baseline:state(),backup:async()=>saved++,merge,transport:async()=>{n++;return reply({ok:true,rev:'2',data:state('remote')})}}))
 assert.equal(n,1);assert.equal(saved,1)
})
test('revision conflict retries against current remote revision',async()=>{
 const actions=[]
 const result=await d.sync(config,state('local'),{upload:true,baseline:state(),backup:async()=>{},merge,transport:async(_,opts)=>{
 const b=JSON.parse(opts.body);actions.push(b.action+(b.baseRev?':'+b.baseRev:''))
 if(b.action==='pull')return reply({ok:true,rev:actions.length===1?'1':'2',data:state()})
 if(b.baseRev==='1')return reply({ok:false,error:'conflict'})
 return reply({ok:true,rev:'3'})
 }})
 assert.equal(actions.join(','),'pull,push:1,pull,push:2');assert.equal(result.rev,'3')
})
test('Drive validates endpoint and rejects duplicate ids and prototype keys',()=>{
 assert.throws(()=>d.endpoint('https://example.com/exec'))
 assert.throws(()=>d.validate({moods:[{id:'x'},{id:'x'}]}))
 assert.throws(()=>d.validate(JSON.parse('{"moods":[],"__proto__":{}}')))
})
test('ZIP backup round trip restores original media bytes and rejects corruption',async()=>{
 const payload={moods:[],picture:'data:image/png;base64,AQIDBA=='}
 const blob=z.create(payload)
 assert.equal(JSON.stringify(await z.read(blob)),JSON.stringify(payload))
 const bytes=new Uint8Array(await blob.arrayBuffer());bytes[40]^=255
 await assert.rejects(z.read(new Blob([bytes])))
})
test('startup and storage are isolated from original application',()=>{
 const html=read('core/build/page.html'),app=read('app.js'),store=read('core/local-store.js')
 assert.match(html,/love-boot-splash/);assert.match(html,/core\/boot\.js/);assert.match(app,/KimiaLocal/)
 assert.match(store,/kimia-native-v1/)
})

const modules={poems:{HAFEZ_FALS:[]}}
const Kimia={define(key,init){init(modules[key]={},id=>modules[id])}}
for(const file of ['core/lib/presence','core/lib/sync-merge','tabs/calendar/care-support','tabs/mood/mood-unified','tabs/mood/mood-options','tabs/home/fal-records','tabs/memories/album-covers','core/lib/sticker-sheets','core/lib/state-normalize']){
 runInNewContext(read(file+'.js'),{Kimia,URL,crypto})
}
const {stampChanges,mergeStates,restoreBackup}=modules['lib/sync-merge']
const {normalizeState}=modules['lib/state-normalize']
const simulated=(remote,extra={})=>({backup:async()=>{},merge:mergeStates,transport:async()=>reply({ok:true,rev:'2',data:remote}),...extra})

test('independent device additions, deletions and recovery across shared collections',async()=>{
 const empty=normalizeState({moods:[]})
 const names=Object.keys(empty).filter(k=>Array.isArray(empty[k])&&!k.startsWith('deleted'))
 assert.ok(names.length>=25)
 for(const key of names){
  const base={moods:[],[key]:[]}
  const add=id=>stampChanges(base,{...base,[key]:[{id}]},10)
  const {state:both}=await d.sync(config,add('a'),simulated(add('b'),{baseline:base}))
  assert.equal(both[key].map(x=>x.id).sort().join(','),'a,b',key)
  const removed=stampChanges(both,{...both,[key]:both[key].filter(x=>x.id!=='a')},20)
  const {state:one}=await d.sync(config,both,simulated(removed,{baseline:both}))
  assert.equal(one[key].map(x=>x.id).join(','),'b',key)
  const restored=restoreBackup(one,await z.read(z.create(both)),30)
  assert.equal(restored[key].map(x=>x.id).sort().join(','),'a,b',key)
 }
})
test('concurrent edit and deletion stop before upload',async()=>{
 const base=state(),local=stampChanges(base,state('changed'),10)
 const remote=stampChanges(base,{...base,dreams:[]},20)
 await assert.rejects(d.sync(config,local,simulated(remote,{upload:true,baseline:base})),/تعارض/)
})
test('missing file, normalization loss, failed snapshot and stale acknowledgement stop sync',async()=>{
 await assert.rejects(d.sync(config,state(),simulated(null)),/پیدا نشد/)
 await assert.rejects(d.sync(config,state(),simulated({...state(),fhsaEntries:[{id:'bad',amount:-1}]},{normalize:normalizeState})),/fhsaEntries/)
 await assert.rejects(d.sync(config,state(),simulated(state(),{upload:true,backup:async()=>{throw Error('quota')}})),/quota/)
 await assert.rejects(d.sync(config,state(),simulated(state(),{upload:true})),/تأیید/)
})
test('private library and message-only images round trip with SHA verification',async()=>{
 const hashBlob=async b=>Buffer.from(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())).toString('hex')
 const make=async n=>{const blob=new Blob([String(n)],{type:'image/png'});return {hash:await hashBlob(blob),mime:blob.type,blob}}
 const a=await make(1),b=await make(2)
 const local={entries:async()=>[['key',{...a,id:'custom-a'}]],read:async k=>k.endsWith(a.hash)?a:b}
 const data={moods:[],stickerSends:[{id:'sent',imageHash:b.hash}]}
 const privateStickers=await z.collectImages(local,data,hashBlob)
 const copy=await z.read(z.create({privateStickers,data,note:'zip-media:hello'}))
 assert.equal(copy.note,'zip-media:hello')
 const items=await z.unpackImages(copy.privateStickers,data,hashBlob)
 assert.equal(items.length,3);assert.equal(items[2].id,'custom-a')
 copy.privateStickers.images[0].src='data:image/png;base64,AA=='
 await assert.rejects(z.unpackImages(copy.privateStickers,data,hashBlob),/checksum/)
})

test('Apps Script handler rejects stale or missing revisions and duplicate files',()=>{
 const props=new Map([['dataRev','1'],['lockedPairV1',JSON.stringify({id:'pair',first:config.deviceId,role:'woman'})]])
 let writes=0,copies=0,files=1
 const file={isTrashed:()=>false,setContent:()=>writes++,makeCopy:()=>copies++}
 const handler=runInNewContext(read('docs/apps-script/Code.gs').replace(/^const SECRET_KEY = .*$/m,"const SECRET_KEY = 'fixture-only'")+'\ndoPost',{
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},
  DriveApp:{getFilesByName(){let n=files;return {hasNext:()=>n>0,next(){n--;return file}}},searchFiles:()=>({hasNext:()=>false})},
  ContentService:{MimeType:{JSON:1},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},
  Session:{getScriptTimeZone:()=> 'UTC'},Utilities:{formatDate:()=> 'test'}
 })
 const push=baseRev=>handler({postData:{contents:JSON.stringify({...config,profile:'Kimia',pairId:'pair',action:'push',baseRev,data:state()})}})
 assert.equal(push().ok,false);assert.equal(push('0').ok,false)
 assert.equal(push('1').rev,'2');assert.equal(push('1').ok,false)
 files=2;assert.equal(push('2').ok,false)
 assert.equal(writes,1);assert.equal(copies,1)
})
test('nested private fields cannot reach shared data',()=>{
 for(const key of ['careLog','periodCycles','driveKey','privateStickers'])assert.throws(()=>d.validate({moods:[],extra:{[key]:'fixture'}}))
})

function pairServer(){
 const store=new Map()
 let token=0,locked=false
 const handler=runInNewContext(read('docs/apps-script/Code.gs').replace(/^const SECRET_KEY = .*$/m,"const SECRET_KEY = 'fixture-only'")+'\ndoPost',{
  LockService:{getScriptLock:()=>({waitLock(){assert.equal(locked,false);locked=true},releaseLock(){locked=false}})},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>store.get(k),setProperty:(k,v)=>{assert.ok(locked);store.set(k,v)},deleteProperty:k=>store.delete(k)})},
  DriveApp:{getFilesByName:()=>({hasNext:()=>false})},
  ContentService:{MimeType:{JSON:1},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},
  Utilities:{getUuid:()=>String(++token)}
 })
 return (deviceId,action,fields={})=>handler({postData:{contents:JSON.stringify({deviceId,key:config.key,action,...fields})}})
}
test('registration requires both fixed slots and final consent in two steps',()=>{
 const call=pairServer(),names={woman:'آوا',man:'سام'},fields={self:'man',names}
 assert.equal(call('one','pull').identity,null)
 for(const invalid of [{woman:'الف'}, {...names,man:' '},{...names,man:'<b>'},{...names,third:'a'}])
  assert.equal(call('one','pairStart',{...fields,names:invalid}).ok,false)
 assert.equal(call('one','pairStart',{...fields,self:'both'}).ok,false)
 const start=call('one','pairStart',fields)
 assert.ok(start.nonce)
 const draft={...fields,nonce:start.nonce}
 assert.equal(call('one','pairCommit',draft).ok,false)
 assert.equal(call('one','pairCommit',{...draft,names:{...names,man:'تغییر'},confirmed:true}).ok,false)
 assert.equal(call('one','pairCommit',{...draft,self:'woman',confirmed:true}).ok,false)
 assert.equal(call('one','pairCommit',{...draft,confirmed:true}).identity.self,'man')
 assert.equal(call('one','pairCommit',{...draft,confirmed:true}).error,'pair_locked')
})
test('two devices race to register, second gets opposite role and cannot replace identity',()=>{
 const call=pairServer()
 function prepare(id,woman){
  const fields={self:'woman',names:{woman,man:'سام'}}
  const first=call(id,'pairStart',fields)
  return {...fields,nonce:first.nonce,confirmed:true}
 }
 const one=prepare('one','آوا'),two=prepare('two','مینا')
 const pair=call('one','pairCommit',one).identity
 assert.equal(pair.self,'woman')
 assert.equal(call('two','pairCommit',two).error,'pair_locked')
 assert.equal(call('two','pairStart',two).error,'pair_locked')
 assert.deepEqual(call('two','pull').identity,{...pair,self:'man'})
 assert.equal(call('three','pull').error,'device_limit')
 assert.equal(call('two','push',{pairId:pair.id,profile:'Kimia',baseRev:'0',data:state()}).error,'pair_required')
 assert.deepEqual(call('one','pull').identity,pair)
})

test('Drive fork merges both tips, keeps letter and presence, then publishes single-tip',async()=>{
 const window={}
 const UsVault={seal:async(key,purpose,bytes)=>new Blob([bytes]),open:async(key,purpose,blob)=>blob.arrayBuffer(),digest:async()=>'hash'}
 const KimiaBackup={collectImages:async()=>({images:[],library:[]}),create:value=>new Blob([JSON.stringify(value)]),read:async blob=>JSON.parse(await blob.text()),unpackImages:async()=>[]}
 const UsMedia={split:data=>({slim:data,refs:new Map()}),resolve:async parts=>parts,hashes:()=>[],join:data=>data,pool:async()=>{}}
 runInNewContext(read('core/cloud.js'),{window,UsVault,KimiaBackup,KimiaDrive:d,UsMedia,TextEncoder,TextDecoder,Blob})
 const cloud=window.UsCloud,pair={id:'pair1'}
 const local={keys:{shared:'k'},read:async()=>undefined,write:async()=>{},assertCurrent:async()=>{}}
 const files=new Map();let seq=0
 const api={
  list:async kind=>kind==='snapshot'?[...files.values()].map(({id,appProperties})=>({id,appProperties})):[],
  download:async id=>files.get(id).blob,
  create:async(kind,blob,appProperties)=>{const id='snap'+(++seq);files.set(id,{id,appProperties,blob});return id}
 }
 const seed=async(data,parent)=>{const id='snap'+(++seq);files.set(id,{id,appProperties:{parent},blob:await cloud.pack(local,pair,data,parent)});return id}
 const base={moods:[],letters:[],memories:[],presence:{Kimia:'2026-12-27T07:00:00.000Z'}}
 const root=await seed(base,'root')
 const branchA=await seed({...base,letters:[{id:'letter-ramin',author:'Ramin',title:'نامه'}],presence:{...base.presence,Ramin:'2026-12-27T08:00:00.000Z'}},root)
 const branchB=await seed({...base,memories:[{id:'memory-kimia',title:'خاطره'}],presence:{Kimia:'2026-12-27T08:30:00.000Z'}},root)
 assert.equal(cloud.tips(await api.list('snapshot')).length,2)
 let backedUp=null
 const remote=await cloud.read(api,local.keys,pair,root,local,async branches=>{
  backedUp=branches
  return branches.reduce((merged,branch)=>d.combine(merged,branch,base,mergeStates))
 })
 assert.equal(remote.fork,true);assert.equal(backedUp.length,2)
 assert.equal(remote.data.letters.map(x=>x.id).join(','),'letter-ramin')
 assert.equal(remote.data.memories.map(x=>x.id).join(','),'memory-kimia')
 assert.equal(remote.data.presence.Ramin,'2026-12-27T08:00:00.000Z')
 assert.equal(remote.data.presence.Kimia,'2026-12-27T08:30:00.000Z')
 const head=await cloud.publish(api,local,pair,remote.data,remote.head)
 assert.equal(cloud.tips(await api.list('snapshot')).length,1)
 assert.equal(files.get(head).appProperties.parent,[branchA,branchB].sort().join(','))
 const again=await cloud.read(api,local.keys,pair,head,local)
 assert.equal(again.fork,undefined);assert.equal(again.data.letters.map(x=>x.id).join(','),'letter-ramin')
 // Same record edited on both branches still stops; both branches stay in Drive.
 const clashA=await seed({...base,letters:[{id:'same',title:'الف'}]},head)
 await seed({...base,letters:[{id:'same',title:'ب'}]},head)
 await assert.rejects(cloud.read(api,local.keys,pair,head,local,async branches=>
  branches.reduce((merged,branch)=>d.combine(merged,branch,base,mergeStates))),/تعارض/)
 assert.equal(cloud.tips(await api.list('snapshot')).length,2)
 assert.ok(files.has(clashA))
})
