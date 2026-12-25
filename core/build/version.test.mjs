import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const root=new URL('../../',import.meta.url)
const read=path=>readFileSync(new URL(path,root),'utf8')
const {appVersion}=JSON.parse(read('package.json'))

test('runtime version is generated from the single authoritative package version',()=>{
  assert.match(appVersion,/^\d+\.\d+\.\d+\.\d+$/)
  const window={}
  runInNewContext(read('core/version.js'),{window})
  assert.equal(window.KimiaAppVersion,appVersion)
  assert.ok(read('README.md').includes('نسخه '+appVersion))
  assert.ok(read('docs/VERSIONING.md').startsWith('## '+appVersion+'\n'))
})
test('header has no app version and settings display the shared runtime value',()=>{
  const html=read('core/build/page.html')
  assert.ok(html.includes('<script defer src="./core/version.js"></script>'))
  for(const path of ['core/ui/shell.js','core/bundle/app.js']) {
    assert.doesNotMatch(read(path),/const APP_VERSION =|Our Infinite Love World/)
  }
  const settings=read('tabs/settings/settings.js')
  assert.ok(settings.includes('children: window.KimiaAppVersion'))
  assert.ok(settings.includes('className: "app-version"'))
  assert.doesNotMatch(settings,/'\d+\.\d+\.\d+\.\d+'/)
})
test('hosted build includes the same runtime version',{skip:!existsSync(new URL('dist-netlify/index.html',root))},()=>{
  assert.ok(read('core/bundle/base.js').includes(read('core/version.js')))
  assert.equal(read('dist-netlify/core/bundle/base.js'),read('core/bundle/base.js'))
})
