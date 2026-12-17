import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'

const source=readFileSync(new URL('./artwork.js',import.meta.url),'utf8')
const sample=readFileSync(new URL('./public/assets/header-mood.webp',import.meta.url))
function browser({base='https://example.invalid/love/',storage=new Map(),offline=false,disabled=false}={}) {
  const css=new Map(), requests=[], decoded=[], objects=new Map()
  let sequence=0
  class LocalURL extends URL {
    static createObjectURL(blob) { const url='blob:mock/'+(++sequence); objects.set(url,blob); return url }
    static revokeObjectURL(url) { objects.delete(url) }
  }
  class Image {
    set src(url) {
      this.url=url
      queueMicrotask(()=>this.onload?.())
    }
    async decode() { decoded.push(this.url) }
  }
  const window={caches:disabled?undefined:{open:async()=>({
    match:async key=>storage.get(key)?.clone(),
    put:async (key,response)=>storage.set(key,response.clone()),
    delete:async key=>storage.delete(key)
  })}}
  const document={baseURI:base,documentElement:{style:{setProperty:(key,value)=>css.set(key,value)}}}
  const fetch=async url=>{
    requests.push(url)
    if(offline) throw Error('Network disabled')
    return new Response(sample,{headers:{'Content-Type':'image/webp'}})
  }
  runInNewContext(source,{window,document,URL:LocalURL,Image,fetch,Blob,Uint8Array,AbortController,setTimeout,clearTimeout})
  return {art:window.KimiaArtwork,css,requests,decoded,storage}
}
test('a tab waits for decoded artwork, concurrent calls share one request',async()=>{
  const b=browser()
  assert.equal(b.css.get('--hdr-header-mood'),'initial')
  await Promise.all([b.art.prepare('mood'),b.art.prepare('mood')])
  assert.equal(b.requests.length,1)
  assert.equal(b.decoded.length,1)
  assert.match(b.requests[0],/^https:\/\/example\.invalid\/love\/core\/public\/assets\/header-mood\.webp\?v=[a-f0-9]{12}$/)
  assert.match(b.css.get('--hdr-header-mood'),/^url\("blob:mock\//)
  await b.art.prepare('mood')
  assert.equal(b.requests.length,1)
})
test('a fresh page can render previously cached artwork without a network',async()=>{
  const first=browser()
  await first.art.prepare('mood')
  const second=browser({storage:first.storage,offline:true})
  await second.art.prepare('mood')
  assert.equal(second.requests.length,0)
  assert.equal(second.decoded.length,1)
  assert.match(second.css.get('--hdr-header-mood'),/^url\("blob:mock\//)
})
test('all 47 static files warm once and reuse their versioned cache keys',async()=>{
  const first=browser()
  await Promise.all([first.art.warm(),first.art.prepare('memories'),first.art.prepare('fun')])
  assert.equal(first.requests.length,47)
  assert.equal(new Set(first.requests).size,47)
  assert.equal(first.storage.size,47)
  for(const url of first.requests) {
    const path=new URL(url), name=path.pathname.split('/').pop()
    const file=readFileSync(new URL('./public/assets/'+name,import.meta.url))
    const hash=createHash('sha1').update('blob '+file.length+'\0').update(file).digest('hex').slice(0,12)
    assert.equal(path.searchParams.get('v'),hash,name)
  }
  const second=browser({storage:first.storage,offline:true})
  await second.art.warm()
  assert.equal(second.requests.length,0)
  assert.equal(second.decoded.length,47)
})
test('file URLs and denied Cache Storage use absolute browser image URLs',async()=>{
  const local=browser({base:'file:///tmp/love/index.html'})
  await local.art.prepare('home')
  assert.equal(local.requests.length,0)
  assert.equal(local.css.get('--hdr-home-love-header'),'url("file:///tmp/love/core/public/assets/home-love-header.webp")')
  const denied=browser({disabled:true})
  await denied.art.prepare('home')
  assert.equal(denied.requests.length,0)
  assert.match(denied.css.get('--hdr-home-love-header'),/^url\("https:\/\/example\.invalid\/love\/core\/public\/assets\//)
})
test('a failed network does not deadlock navigation or permanently mark an image ready',async()=>{
  const b=browser({offline:true})
  await b.art.prepare('mood')
  await b.art.prepare('mood')
  assert.equal(b.requests.length,2)
  assert.match(b.css.get('--hdr-header-mood'),/^url\("https:/)
})
