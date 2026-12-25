import {appCss} from './css-text.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const artwork = join(root,'core/public/assets')
const cssPath = join(root,'core/styles/artwork.css')
const css = readFileSync(cssPath,'utf8')
const names = readdirSync(artwork).filter(n => /^(?:header-|home-love-header|season-|food-love-header|cover-|ending-)[a-z0-9-]*\.webp$/.test(n))
const declarations = [...css.matchAll(/(--[\w-]+):url\("([^"]+)"\);/g)]
const variables = new Map(declarations.map(([,name,path])=>[name,path]))

test('all 107 header, season and cover images are valid WebP files used by artwork.css',()=>{
  assert.equal(names.length,107)
  assert.equal(declarations.length,names.length)
  for (const name of names) {
    const data = readFileSync(join(artwork,name))
    assert.equal(data.toString('ascii',0,4),'RIFF',name)
    assert.equal(data.toString('ascii',8,12),'WEBP',name)
    assert.equal(data.readUInt32LE(4)+8,data.length,name)
    const key = name.replace('.webp','')
    const variable = /^(cover|ending)-/.test(key) ? '--'+key : '--hdr-'+key
    assert.equal(resolve(dirname(cssPath),variables.get(variable)),join(artwork,name))
  }
})

test('images live in files, never as base64 inside the code',()=>{
  const walk = dir => readdirSync(join(root,dir),{withFileTypes:true}).flatMap(e=>
    e.isDirectory() ? (e.name==='build'?[]:walk(dir+'/'+e.name)) : [dir+'/'+e.name])
  for (const path of [...walk('core'),...walk('tabs')]) {
    assert.ok(!path.endsWith('.b64.txt'),path)
    if (!/\.(?:css|js)$/.test(path)) continue
    assert.doesNotMatch(readFileSync(join(root,path),'utf8'),/data:(?:image|font)\/[a-z0-9+-]+;base64,[A-Za-z0-9+/]{200}/,path)
  }
})

test('stylesheets only use artwork variables that exist',()=>{
  for (const [, , path] of declarations) {
    const url = new URL(path,'https://example.invalid/love/core/styles/artwork.css')
    assert.ok(url.pathname.startsWith('/love/core/public/assets/'))
  }
  for (const [,name] of appCss().matchAll(/var\((--(?:hdr|cover|ending)-[\w-]+)/g)) assert.ok(variables.has(name),name)
})

test('Netlify build preserves the same WebP files and valid bundled stylesheet URLs',{skip:!existsSync(join(root,'dist-netlify/index.html'))},()=>{
  const out=join(root,'dist-netlify')
  const styles=readFileSync(join(out,'core/bundle/styles.js'),'utf8')
  for (const name of names) {
    assert.deepEqual(readFileSync(join(out,'core/public/assets',name)),readFileSync(join(artwork,name)))
    // <style> URLs resolve against the page, which sits at the root.
    assert.ok(styles.includes('url(\\"./core/public/assets/'+name+'\\")'),name)
  }
})
