import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source = readFileSync(new URL('./runtime.js', import.meta.url), 'utf8')

function loadRuntime(failuresBeforeSuccess) {
  const attempts = new Map()
  const window = {}
  const document = {
    createElement: () => ({dataset: {}, remove() {}}),
    head: {append(el) {
      const name = el.src.split('?')[0]
      const count = (attempts.get(name) || 0) + 1
      attempts.set(name, count)
      queueMicrotask(() => count <= failuresBeforeSuccess ? el.onerror() : el.onload())
    }},
  }
  runInNewContext(source, {window, document, setTimeout: fn => setTimeout(fn, 0)})
  window.Kimia.define('tabs/home/screen', out => { out.default = () => null })
  return {Kimia: window.Kimia, attempts}
}

test('a tab chunk that fails on a flaky connection is retried until it loads', async () => {
  const {Kimia, attempts} = loadRuntime(2)
  const screen = await Kimia.screen('home')
  assert.equal(typeof screen.default, 'function')
  assert.equal(attempts.get('./tabs/home/model.js'), 3)
})

test('a tab chunk that keeps failing eventually rejects with its name', async () => {
  const {Kimia, attempts} = loadRuntime(Infinity)
  await assert.rejects(Kimia.screen('home'), /(tabs\/home\/(model|home)|core\/components\/(lantern-assets|LanternCard))\.js/)
  assert.ok(attempts.get('./tabs/home/model.js') >= 5)
})
