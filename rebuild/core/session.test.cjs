// Exercise real feature actions in a deterministic hook harness with no browser storage.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const vm = require('node:vm')

test('preview records flow between feature actions and the activity feed', () => {
  const context = vm.createContext({crypto:require('node:crypto').webcrypto, URL, setTimeout, clearTimeout})
  context.window = context.self = context
  const run = file => vm.runInContext(readFileSync(join(__dirname,file),'utf8'),context,{filename:file})
  run('../vendor/react-18.3.1.min.js')
  let slots = [], cursor = 0
  context.React = {
    ...context.React,
    useState(initial) {
      const index = cursor++
      if (!(index in slots)) slots[index] = typeof initial === 'function' ? initial() : initial
      return [slots[index], write => {
        slots[index] = typeof write === 'function' ? write(slots[index]) : write
      }]
    },
    useMemo: make => make(), useRef: current => ({current}),
    useEffect(){}, useLayoutEffect(){}, useCallback: fn => fn
  }
  const root = join(__dirname,'..')
  const page = readFileSync(join(root,'index.html'),'utf8')
  for (const [,file] of page.matchAll(/<script defer src="[.][/]([^"]+)"/g)) {
    if (!file.startsWith('vendor/')) run('../'+file)
  }
  for (const file of require('node:fs').readdirSync(join(root,'tabs'),{recursive:true})) {
    if (file.endsWith('.js') && !/^(home|sky|activity)[/\\]/.test(file)) run('../tabs/'+file)
  }
  const props = {
    profile:'Kimia', language:'fa', tr:fa=>fa, periodCycles:[],
    data:context.Kimia.get('app/helpers').initial, driveKey:'', driveUrl:'',
    calendarTab:'events', moodTab:'mine', loveTab:'cards', sharedTab:'letters',
    setData:write=>{props.data=write(props.data)}, setSection:id=>{props.section=id}
  }
  function open(name) {
    slots = []
    return () => {
      cursor = 0
      return context.Kimia.get('tabs/'+name+'/model').useModel(props)
    }
  }
  let m=open('dreams')
  m().setDreamTitle('آرزو');m().addDream()
  assert.equal(props.data.dreams[0].title,'آرزو')
  m().toggleDreamDone(props.data.dreams[0].id);assert(props.data.dreams[0].done)
  m=open('mood');m().addMood('Kimia',['خوبم']);assert.equal(props.data.moods.length,1)
  m=open('calendar');m().setEventTitle('قرار');m().addCalendarEvent();assert.equal(props.data.events.at(-1).title,'قرار')
  m=open('memories');m().setAlbumTitle('آلبوم');m().createMemoryAlbum();assert.equal(props.data.albums.at(-1).title,'آلبوم')
  m=open('music');m().setMusicTitle('آهنگ');m().setMusicArtist('هنرمند');m().setMusicMemory('یاد');m().addMusicTrack();assert.equal(props.data.music[0].title,'آهنگ')
  m=open('fun');m().setQuizCustomText('رنگ؟');m().setQuizCustomOptions(['گل','آبی','سبز','زرد']);m().saveQuizQuestion();assert.equal(props.data.quizCustomQuestions.length,1)
  m=open('letters');const cost={title:'هزینه',amount:9,currency:'CAD',sourceType:'shopping',sourceId:'s'}
  m().transferExpense(cost);m().transferExpense(cost);assert.equal(props.data.accountExpenses.length,1)
  m=open('loveCards');const st=m().allStickers[0];m().sendSticker(st.id,'سلام');assert.equal(props.data.stickerSends[0].caption,'سلام')
  m=open('activity');assert(m().allActivities.length>=4)
})
