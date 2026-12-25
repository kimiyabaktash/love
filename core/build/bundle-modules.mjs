// Named imports, named function/const exports and literal lazy imports only.
// Turns the ES modules into one classic script that also runs from file:.
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'
const base = new URL('../../', import.meta.url)
export function bundleModules(entry) {
const modules = new Map()
function collect(id) {
  if (modules.has(id)) return
  modules.set(id, '')
  const names = []
  function dependency(path) {
    const target = posix.join(posix.dirname(id), path)
    if (!target.endsWith('.js') || target.startsWith('../')) throw Error(target)
    collect(target)
    return JSON.stringify(target)
  }
  const code = readFileSync(new URL(id, base), 'utf8')
    .replace(/^import\s+({[^}]+})\s+from\s+['"](.+?)['"]/gm,
      (_, bindings, path) => 'const ' + bindings + ' = resolveModule(' + dependency(path) + ')')
    .replace(/\bimport\(['"]([^'"]+)['"]\)/g,
      (_, path) => 'Promise.resolve().then(() => resolveModule(' + dependency(path) + '))')
    .replace(/^export ((?:async )?(?:function|const) (\w+))/gm,
      (_, declaration, name) => { names.push(name); return declaration })
    .replaceAll('import.meta.url', 'new URL(' + JSON.stringify(id) + ',document.baseURI)')
  modules.set(id, JSON.stringify(id) + ': function(resolveModule){\n' + code +
    '\nreturn {' + names.join(',') + '}\n}')
}
collect(entry)
return '(() => {\n"use strict"\nconst modules = {\n' + [...modules.values()].join(',\n') +
  '\n}\nconst cache = new Map()\nfunction resolveModule(id) {\n' +
  '  if (!cache.has(id)) cache.set(id, modules[id](resolveModule))\n  return cache.get(id)\n}\n' +
  'resolveModule(' + JSON.stringify(entry) + ')\n})()\n'
}
