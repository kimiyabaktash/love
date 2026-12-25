// The Netlify preview serves the same generated page and bundles as GitHub
// Pages, from the domain root instead of /love/.
import './build-bundle.mjs'
import { cpSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const out = join(root, 'dist-netlify')
rmSync(out, {recursive: true, force: true})
mkdirSync(out)
for (const path of ['index.html', 'privacy.html', 'core/bundle', 'core/public', 'core/styles'])
  cpSync(join(root, path), join(out, path), {recursive: true})
const page = readFileSync(join(root, 'index.html'), 'utf8')
if (!page.includes('./core/public/manifest.webmanifest') || page.includes('"/love/')) throw Error('Unexpected entry page')
writeFileSync(join(out, 'index.html'), page.replace('./core/public/manifest.webmanifest', '/manifest.webmanifest'))
const manifest = JSON.parse(readFileSync(join(root, 'core/public/manifest.webmanifest'), 'utf8'))
Object.assign(manifest, {id: '/', scope: '/', start_url: '/'})
for (const icon of manifest.icons) {
  const name = icon.src.replace(/^\.\//, '')
  if (!/^icon-\d+\.png$/.test(name)) throw Error(name)
  cpSync(join(root, 'core/public', name), join(out, name))
  icon.src = '/' + name
}
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2))
await import('./precache.mjs')
