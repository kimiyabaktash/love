import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const artwork = join(root,'core/public/assets')
const cssPath = join(root,'core/styles/artwork.css')
const css = readFileSync(cssPath,'utf8')
const names = readdirSync(artwork).filter(n => /^(?:header-|home-love-header|season-|food-love-header|cover-|ending-)[a-z0-9-]*\.webp\.b64\.txt$/.test(n)).map(n=>n.replace('.b64.txt',''))
const declarations = [...css.matchAll(/(--[\w-]+):url\("([^"]+)"\);/g)]
const variables = new Map(declarations.map(([,name,path])=>[name,path]))

test('all 107 approved WebP assets are byte-identical to the previous base64 files',()=>{
  assert.equal(names.length,107)
  assert.equal(declarations.length,names.length)
  for (const name of names) {
    const data = readFileSync(join(artwork,name))
    const original = Buffer.from(readFileSync(join(artwork,name+'.b64.txt'),'utf8').trim(),'base64')
    assert.deepEqual(data,original,name)
    assert.equal(data.toString('ascii',0,4),'RIFF',name)
    assert.equal(data.toString('ascii',8,12),'WEBP',name)
    assert.equal(data.readUInt32LE(4)+8,data.length,name)
    const key = name.replace('.webp','')
    const variable = /^(cover|ending)-/.test(key) ? '--'+key : '--hdr-'+key
    assert.equal(resolve(dirname(cssPath),variables.get(variable)),join(artwork,name))
  }
})

test('hosting skips the base64 scene defaults; file execution still loads them before artwork',()=>{
  const html = readFileSync(join(root,'index.html'),'utf8')
  assert.ok(html.indexOf('./core/styles/artwork.css')>html.indexOf('./core/styles/scenes-4.css'))
  assert.ok(html.includes('href="./core/styles/artwork.css"'))
  // On http(s) artwork.css/artwork.js override the scene variables, so the
  // ~730KB base64 sheets must not be boot CSS the phone parses every entry.
  for (let i=0;i<5;i++) assert.ok(html.includes('data-file-css data-href="./core/styles/scenes-'+i+'.css"'))
  assert.ok(!html.includes('rel="stylesheet" href="./core/styles/scenes-'))
  assert.ok(html.includes("location.protocol === 'file:'"))
  for (const [, , path] of declarations) {
    const url = new URL(path,'https://example.invalid/love/core/styles/artwork.css')
    assert.ok(url.pathname.startsWith('/love/core/public/assets/'))
  }
  for (const path of ['core/styles/section-headers-photo.css','tabs/home/home-header-photo.css','tabs/memories/season-photos.css','tabs/memories/album-header-photo.css','tabs/sky/sky.css','core/styles/headers-compact.css']) {
    const content = readFileSync(join(root,path),'utf8')
    for (const [,name] of content.matchAll(/var\((--(?:hdr|cover|ending)-[\w-]+)/g)) assert.ok(variables.has(name),path+': '+name)
  }
})

test('Netlify build preserves the same WebP files and valid bundled stylesheet URLs',{skip:!existsSync(join(root,'dist-netlify/index.html'))},()=>{
  const out=join(root,'dist-netlify')
  const sheets=readdirSync(join(out,'assets')).filter(n=>n.endsWith('.css'))
  const bundled=sheets.map(n=>[n,readFileSync(join(out,'assets',n),'utf8')]).filter(([,s])=>s.includes('Shared artwork URLs'))
  assert.equal(bundled.length,1)
  const [sheet,content]=bundled[0]
  for (const name of names) {
    assert.deepEqual(readFileSync(join(out,'core/public/assets',name)),readFileSync(join(artwork,name)))
    const path='../core/public/assets/'+name
    assert.ok(content.includes('url("'+path+'")'),name)
    assert.equal(resolve(out,'assets',dirname(sheet),path),join(out,'core/public/assets',name))
  }
})
