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
 const html=read('index.html'),app=read('app.js'),store=read('core/local-store.js')
 assert.match(html,/love-boot-splash/);assert.match(html,/core\/boot\.js/);assert.match(app,/KimiaLocal/)
 assert.match(store,/kimia-native-v1/)
})
