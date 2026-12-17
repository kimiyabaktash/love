import './sync-version.mjs'
import { cpSync, readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs'
import { dirname, join, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const out = join(root, 'dist-netlify')
const read = file => readFileSync(file, 'utf8')
rmSync(out, {recursive:true, force:true})
mkdirSync(out)
function copy(file, name) {
  const target = join(out, name)
  mkdirSync(dirname(target), {recursive:true})
  copyFileSync(file, target)
}

// Only adjacent sheets with the same scope are combined. Moving a group across
// another link would change equal-specificity overrides in the legacy theme.
const groups = []
let html = read(join(root, 'index.html')).replace(/ *<link rel="stylesheet"(?: data-tab="([a-z]+)")? (?:data-)?href="([^"]+)"(?: media="print" data-boot-css onload="[^"]+" onerror="[^"]+")?>/g, (_, tab, href) => {
  const file = resolve(root, href)
  if (relative(root,file).startsWith('..') || !file.endsWith('.css')) throw Error(href)
  if (!groups.length || groups.at(-1).tab !== tab) groups.push({tab, files:[]})
  groups.at(-1).files.push(file)
  return groups.at(-1).files.length === 1 ? '<!--css:'+ (groups.length - 1) +'-->' : ''
})
if (!groups.length) throw Error('Missing styles')
mkdirSync(join(out,'assets'))
groups.forEach(({tab,files}, i) => {
  const url = i === 0 ? 'assets/index.css' : 'assets/'+(tab || 'shared-base')+'-'+i+'.css'
  // Artwork URLs are relative to core/styles in source, but the bundle lives in assets/.
  const css = files.map(file => file === join(root,'core/styles/artwork.css')
    ? read(file).replaceAll('../public/assets/','../core/public/assets/') : read(file).replaceAll('../public/fonts/','../core/public/fonts/')).join('\n')
  writeFileSync(join(out,url),css)
  const attr = tab ? 'data-tab="'+tab+'" data-href' : 'href'
  const boot = tab ? '' : " media=\"print\" data-boot-css onload=\"this.media='all'\" onerror=\"this.dataset.failed='1'\""
  html = html.replace('<!--css:'+i+'-->','  <link rel="stylesheet" '+attr+'="/'+url+'"'+boot+'>')
})
html = html.replace('./core/public/manifest.webmanifest','/manifest.webmanifest')
// The hosted preview only needs the ES module entry. Leave the local BAT untouched.
html = html.replace(/<script>[^]*?<\/script>/, '<script type="module" src="/app.js"></script>')
if (!html.includes('src="/app.js"') || html.includes('/love/')) throw Error('Unexpected entry page')
writeFileSync(join(out, 'index.html'), html)

const seen = new Set()
function addScript(file) {
  if (seen.has(file)) return
  seen.add(file)
  const name = relative(root, file)
  if (name.startsWith('..') || !name.endsWith('.js')) throw Error(name)
  copy(file, name)
  for (const [, path] of read(file).matchAll(/(?:\bfrom\s+|\bimport\s*\(?\s*)['"](\.{1,2}\/[^'"]+\.js)['"]/g)) {
    addScript(resolve(dirname(file), path))
  }
}
for (const [, path] of html.matchAll(/<script[^>]+src="([^"]+)"/g)) addScript(resolve(root, path.replace(/^\//,'')))
copy(join(root,'privacy.html'),'privacy.html')
const assets = join(root, 'core/public')
cpSync(join(assets,'fonts'),join(out,'core/public/fonts'),{recursive:true})
copy(join(assets,'icon-192.png'), 'core/public/icon-192.png')
copy(join(assets, 'infinite-love-exact.webp'), 'core/public/infinite-love-exact.webp')
// Lazy tab scripts are classic scripts for compatibility with file URLs.
for (const dir of readdirSync(join(root,'tabs'))) {
  for (const file of readdirSync(join(root,'tabs',dir))) {
    if (file.endsWith('.js') && dir !== 'sky' && (dir !== 'home' || ['model.js','home.js'].includes(file))) addScript(join(root,'tabs',dir,file))
  }
}
const artwork = join(assets,'assets')
// Keep the same artwork layout as GitHub Pages and local file execution.
for (const name of readdirSync(artwork)) {
  const file = join(artwork,name)
  if (/^(?:header-|home-love-header|season-|food-love-header|cover-|ending-)[a-z0-9-]*\.webp$/.test(name)) {
    copy(file,'core/public/assets/'+name)
  } else if (/^(?:weather|cover|ending)-[a-z0-9-]+\.webp\.b64\.txt$/.test(name)) {
    // Preserve legacy lazy asset paths for other existing consumers.
    copy(file,'core/public/assets/'+name)
  }
}
const manifest = JSON.parse(read(join(assets, 'manifest.webmanifest')))
Object.assign(manifest, {id:'/', scope:'/', start_url:'/'})
for (const icon of manifest.icons) {
  const name = icon.src.replace(/^\.\//,'')
  if (!/^icon-\d+\.png$/.test(name)) throw Error(name)
  copy(join(assets, name), name)
  icon.src = '/' + name
}
writeFileSync(join(out,'manifest.webmanifest'), JSON.stringify(manifest, null, 2))
console.log('Preview built:', groups.length, 'CSS groups and', seen.size, 'scripts')
await import('./precache.mjs')
