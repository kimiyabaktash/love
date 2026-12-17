// The app UI is split across src/App.tsx, src/app/* and src/tabs/**. Tests that inspect
// the app source read all of it through this helper.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../src/', import.meta.url).pathname
const walk = (dir) => readdirSync(dir).flatMap((name) => { const p = join(dir, name); return statSync(p).isDirectory() ? walk(p) : /\.tsx$/.test(name) ? [p] : [] })

export function readAppSource() {
  const files = [join(root, 'App.tsx'), ...walk(join(root, 'app')), ...walk(join(root, 'tabs'))]
  return files.map((file) => readFileSync(file, 'utf8')).join('\n')
}
