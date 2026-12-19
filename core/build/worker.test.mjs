import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source = readFileSync(new URL('./worker.txt', import.meta.url), 'utf8')

function loadWorker(fetchImpl) {
  const handlers = {}
  const self = {
    registration: {scope: 'https://example.test/love/'},
    addEventListener: (name, fn) => { handlers[name] = fn },
    skipWaiting() {}, clients: {claim() {}},
  }
  runInNewContext(source, {self, fetch: fetchImpl, Response, caches: {keys: async () => [], delete: async () => {}},
    setTimeout: fn => setTimeout(fn, 0)})
  return handlers
}

function request(mode) {
  const req = {method: 'GET', mode, url: 'https://example.test/love/', clone: () => req}
  return req
}

test('service worker retries a dropped page load instead of showing the offline message', async () => {
  let calls = 0
  const handlers = loadWorker(async () => {
    calls++
    if (calls < 3) throw Error('network down')
    return new Response('ok', {status: 200})
  })
  let result
  handlers.fetch({request: request('navigate'), respondWith: p => { result = p }})
  const response = await result
  assert.equal(response.status, 200)
  assert.equal(calls, 3)
})

test('when the page still cannot load, the fallback page retries by itself', async () => {
  const handlers = loadWorker(async () => { throw Error('network down') })
  let result
  handlers.fetch({request: request('navigate'), respondWith: p => { result = p }})
  const response = await result
  assert.equal(response.status, 503)
  assert.match(await response.text(), /location\.reload/)
})
