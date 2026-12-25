import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source = readFileSync(new URL('./worker.txt', import.meta.url), 'utf8')

let skips = 0
function loadWorker(fetchImpl, stores = new Map()) {
  const handlers = {}
  const self = {
    registration: {scope: 'https://example.test/love/'},
    addEventListener: (name, fn) => { handlers[name] = fn },
    skipWaiting() { skips++ }, clients: {claim() {}},
  }
  const caches = {
    keys: async () => [...stores.keys()],
    delete: async name => stores.delete(name),
    open: async name => {
      if (!stores.has(name)) stores.set(name, new Map())
      const store = stores.get(name)
      return {
        match: async key => store.get(key)?.clone(),
        put: async (key, response) => { store.set(key, response) },
      }
    },
  }
  runInNewContext(source, {self, fetch: fetchImpl, Response, Request, URL, caches, version: 'testhash',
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

test('versioned cache serves repeat opens without network and drops old caches', async () => {
  let calls = 0
  const stores = new Map([['us-oldhash', new Map()], ['other', new Map()], ['us-assets', new Map()], ['kimia-static-artwork-v1', new Map()]])
  const handlers = loadWorker(async () => { calls++; return new Response('asset', {status: 200}) }, stores)
  const get = async () => {
    let result
    handlers.fetch({request: request('navigate'), respondWith: p => { result = p }})
    return result
  }
  assert.equal(await (await get()).text(), 'asset')
  assert.equal(await (await get()).text(), 'asset')
  assert.equal(calls, 1) // second open came from cache, no network
  let activated
  handlers.activate({waitUntil: p => { activated = p }})
  await activated
  assert.deepEqual([...stores.keys()].sort(), ['kimia-static-artwork-v1', 'us-assets', 'us-testhash']) // old version caches gone, artwork cache kept
})

test('cached page opens offline instead of the retry page', async () => {
  const stores = new Map()
  const online = loadWorker(async () => new Response('app', {status: 200}), stores)
  let first
  online.fetch({request: request('navigate'), respondWith: p => { first = p }})
  await first
  const offline = loadWorker(async () => { throw Error('network down') }, stores)
  let result
  offline.fetch({request: request('navigate'), respondWith: p => { result = p }})
  const response = await result
  assert.equal(response.status, 200)
  assert.equal(await response.text(), 'app')
})

test('artwork files use the stable asset cache across versions', async () => {
  const stores = new Map()
  let calls = 0
  const fetchImpl = async () => { calls++; return new Response('art', {status: 200}) }
  const get = handlers => {
    const req = {method: 'GET', mode: 'cors',
      url: 'https://example.test/love/core/public/assets/envelope-model-47.webp.b64.txt',
      clone: () => req}
    let result
    handlers.fetch({request: req, respondWith: p => { result = p }})
    return result
  }
  assert.equal(await (await get(loadWorker(fetchImpl, stores))).text(), 'art')
  assert.equal(await (await get(loadWorker(fetchImpl, stores))).text(), 'art')
  assert.equal(calls, 1) // second version still served from us-assets
  assert.ok(stores.has('us-assets'))
})

test('a release stores its start-up files, then waits instead of interrupting the open app', async () => {
  const stores = new Map(), urls = []
  skips = 0
  const handlers = loadWorker(async req => { urls.push(req.url); return new Response('new') }, stores)
  let installed
  handlers.install({waitUntil: p => { installed = p }})
  await installed
  assert.equal(skips, 0)
  assert.ok(urls.every(url => url.endsWith('?v=us-testhash')))
  const base = 'https://example.test/love/'
  assert.deepEqual([...stores.get('us-testhash').keys()].sort(),
    [base, base + 'core/bundle/app.js', base + 'core/bundle/base.js', base + 'core/bundle/styles.js'])
  handlers.message({data: 'us-skip-waiting'})
  assert.equal(skips, 1)
})

test('a failed release download leaves the running version in place', async () => {
  const handlers = loadWorker(async () => new Response('missing', {status: 404}))
  let installed
  handlers.install({waitUntil: p => { installed = p }})
  await assert.rejects(installed)
})
