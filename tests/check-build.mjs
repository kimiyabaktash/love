// Static checks: version is in sync, every route module and asset reference exists, no forbidden languages.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const fail = msg => { console.error('✗ ' + msg); process.exitCode = 1 }
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
if (!/^\d+\.\d+\.\d+\.\d+$/.test(pkg.appVersion)) fail('appVersion must have four parts')
if (!readFileSync(join(root, 'core/version.js'), 'utf8').includes(`'${pkg.appVersion}'`)) fail('core/version.js out of sync')
if (!readFileSync(join(root, 'README.md'), 'utf8').includes(pkg.appVersion)) fail('README version out of sync')

function walk(dir) {
  return readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? (n === 'public' || n === '.git' || n === 'screenshots' ? [] : walk(p)) : [p] })
}
for (const file of walk(root)) {
  if (/\.(ts|tsx|jsx|scss|sass|less|vue|svelte)$/.test(file)) fail('forbidden file type ' + file)
  if (!/\.(js|css|html)$/.test(file)) continue
  const text = readFileSync(file, 'utf8')
  for (const [, name] of text.matchAll(/['"(]([\w-]+\.webp)['")]/g)) if (!existsSync(join(root, 'public/assets', name)) && !name.includes('${')) fail(`missing asset ${name} in ${file}`)
}
for (const [, path] of readFileSync(join(root, 'core/routes.js'), 'utf8').matchAll(/import\('\.\.\/(tabs\/[^']+)'\)/g)) {
  if (!existsSync(join(root, path))) fail('missing route module ' + path)
  const css = path.replace(/\.js$/, '.css')
  if (!existsSync(join(root, css))) fail('missing tab css ' + css)
}
if (!process.exitCode) console.log('✓ build checks passed')
