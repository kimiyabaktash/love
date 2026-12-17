import test from 'node:test'
import assert from 'node:assert/strict'
import { readPreview, sample } from './previews.js'
import { mountCards } from './cards.js'
import { checkedSource, previewSource } from '../../core/data.js'

test('all five contracts accept samples and empty states but reject invalid fields', async () => {
  const source = checkedSource(previewSource())
  for (const [key, bad] of Object.entries({
    sky: [{city:'test', zone:'invalid'}, null],
    mood: [null, {label:'test', week:[1,2,3,4,5,6,1]}],
    activity: [{person:2, title:'test'}],
    memories: [{title:'test',url:'https://example.org/photo'}],
    love: [{symbol:'', message:'test'},null]
  })) {
    assert.deepEqual(await readPreview(source,key), sample(key))
    await assert.rejects(readPreview({readPreview:()=>bad}, key))
    const empty = ['memories','activity'].includes(key) ? [] : [null,null]
    assert.deepEqual(await readPreview({readPreview:()=>empty},key),empty)
  }
})

test('a failed card retries independently while the other cards stay mounted', async t => {
  const make = tag => ({
    tag, children: [], style: {}, setAttribute() {},
    append(...nodes) { this.children.push(...nodes) },
    replaceChildren(...nodes) { this.children = nodes }
  })
  globalThis.document = {createElement:make}
  const controller = new AbortController()
  t.after(() => {controller.abort(); delete globalThis.document})
  const root = make('section')
  let fail = true
  const source = {readPreview(key) {
    if (key === 'activity' && fail) throw Error('offline')
    return sample(key)
  }}
  mountCards(root, source, ['a','b'], controller.signal)
  await new Promise(resolve => setImmediate(resolve))
  const bodies = root.children.map(card => card.children[1])
  assert.deepEqual(bodies.map(body=>body.children.length), [2,2,2,2,4])
  assert.equal(bodies[2].children[1].tag,'button')
  fail = false
  await bodies[2].children[1].onclick()
  assert.equal(bodies[2].children[1].tag,'p')
  assert.equal(bodies[3].children[0].children.at(-1).children.length,7)
})
