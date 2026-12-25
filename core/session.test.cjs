// Exercise real feature actions using the production state functions without browser storage.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const vm = require('node:vm')

test('preview records flow between feature actions and the activity feed', async () => {
  const context = vm.createContext({TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto, URL, setTimeout, clearTimeout})
  context.window = context.self = context
  const run = file => vm.runInContext(readFileSync(join(__dirname,file),'utf8'),context,{filename:file})
  const owner = {values:[],refresh() {},effects:[]}
  const root = join(__dirname,'..')
  const page = readFileSync(join(root,'core/build/page.html'),'utf8')
  for (const [,file] of page.matchAll(/<script defer src="[.][/]([^"]+)"/g)) {
    run('../'+file)
  }
  for (const file of require('node:fs').readdirSync(join(root,'tabs'),{recursive:true})) {
    if (file.endsWith('.js') && !/^(home|sky|activity)[/\\]/.test(file)) run('../tabs/'+file)
  }
  const poems=await import('../tabs/home/poems.js')
  context.Kimia.define('poems',out=>Object.assign(out,poems))
  context.navigator={onLine:false}
  const props = {
    setSyncNotice(){},workDayView:'programs',profile:'Kimia', language:'fa', tr:fa=>fa, periodCycles:[],
    data:context.Kimia.get('app/helpers').initial, driveKey:'', driveUrl:'',
    calendarTab:'events', moodTab:'mine', loveTab:'cards', sharedTab:'letters',
    setData:write=>{props.data=write(props.data)}, setSection:id=>{props.section=id}, setLoveTab:id=>{props.loveTab=id}
  }
  function open(name) {
    owner.values = []
    return () => {
      return context.ViewState.enter(owner,()=>context.Kimia.get('tabs/'+name+'/model').useModel(props))
    }
  }
  let m=open('dreams')
  m().setDreamTitle('آرزو');m().addDream()
  assert.equal(props.data.dreams[0].title,'آرزو')
  m().toggleDreamDone(props.data.dreams[0].id);assert(props.data.dreams[0].done)
  m=open('mood');m().setMoodLabels({Kimia:['خوبم'],Ramin:[]});m().saveUnifiedMood();assert.equal(props.data.moods.length,1)
  m=open('calendar');m().setEventTitle('قرار');m().addCalendarEvent();assert.equal(props.data.events.at(-1).title,'قرار')
  m=open('memories');m().setAlbumTitle('آلبوم');m().createMemoryAlbum();assert.equal(props.data.albums.at(-1).title,'آلبوم')
  m=open('music');m().setMusicTitle('آهنگ');m().setMusicArtist('هنرمند');m().setMusicMemory('یاد');m().addMusicTrack();assert.equal(props.data.music[0].title,'آهنگ')
  m=open('fun');m().setQuizCustomText('رنگ؟');m().setQuizCustomOptions(['گل','آبی','سبز','زرد']);m().saveQuizQuestion();assert.equal(props.data.quizCustomQuestions.length,1)
  m=open('letters');const cost={title:'هزینه',amount:9,currency:'CAD',sourceType:'shopping',sourceId:'s'}
  m().transferExpense(cost);m().transferExpense(cost);assert.equal(props.data.accountExpenses.length,1)
  props.data={...props.data,stickerSheets:[{id:'sheet1',owner:'Kimia',kind:'romantic',name:'صورتی',image:'data:image/jpeg;base64,aGk=',createdAt:new Date().toISOString()}]}
  m=open('loveCards');const cards=m();cards.setPickedSheetId('sheet1');m().setPickedCell(0);cards.setStickerCaption('سلام');m().sendCard();assert.equal(props.data.stickerSends[0].caption,'سلام');assert.equal(props.data.stickerSends[0].sheetId,'sheet1');assert.equal(props.data.stickerSends[0].lantern,true);assert.equal(props.loveTab,'cards','sending returns to the cards subtab')
  m=open('activity');assert(m().allActivities.length>=4)
})

test('view state retains values and releases subscriptions on change and disposal', () => {
  const context = vm.createContext({})
  context.window = context
  vm.runInContext(readFileSync(join(__dirname,'state.js'),'utf8'),context)
  const state = context.ViewState
  const events = []
  const owner = {values:[], refresh:()=>events.push('refresh')}
  function render() {
    owner.effects = []
    const result = state.enter(owner,()=>{
      const [value,write] = state.state(0)
      state.watch(()=>{
        events.push('start '+value)
        return ()=>events.push('stop '+value)
      },[value])
      return {value,write}
    })
    owner.effects.forEach(run=>run())
    return result
  }
  const initial = render()
  initial.write(0)
  render()
  initial.write(n=>n+1)
  assert.equal(render().value,1)
  state.dispose(owner)
  initial.write(2)
  assert.deepEqual(events,['start 0','refresh','stop 0','start 1','stop 1'])
})

test('mailboxes, tasks and balances keep independent records',async()=>{
  const ctx=vm.createContext({})
  ctx.window=ctx
  const run=file=>vm.runInContext(readFileSync(join(__dirname,'..',file+'.js'),'utf8'),ctx)
  for(const path of ['core/runtime','core/lib/art','core/components/icons','core/lib/overflow-menu-position',
    'core/components/OverflowMenu','core/lib/date-calendar','core/components/DualDatePicker','tabs/calendar/daily-tasks','tabs/letters/letters-filter',
    'tabs/money/shared-budgets','core/lib/presence']) run(path)
  const {get}=ctx.Kimia
  const {tasksForDate}=get('tabs/calendar/daily-tasks')
  const tasks=[{id:1,date:'2026-12-16',done:false},{id:2,date:'2026-12-16',done:true}]
  assert.deepEqual(Array.from(tasksForDate(tasks,'2026-12-17','2026-12-17'),t=>t.id),[1])
  const {mailboxCounts}=get('tabs/letters/letters-filter')
  const counts=mailboxCounts([{author:'Kimia',locked:true},{author:'Ramin'}],x=>x.locked,3)
  assert.deepEqual({...counts},{kimia:0,ramin:1,future:1,longing:3})
  const {fundSummaries}=get('tabs/money/shared-budgets')
  const entries=[{kind:'deposit',amount:120,currency:'CAD'},{kind:'expense',amount:20,currency:'CAD'},
    {kind:'saving',amount:10,currency:'CAD'},{kind:'deposit',amount:40,currency:'USD'}]
  assert.equal(fundSummaries(entries).find(f=>f.currency==='CAD').balance,90)
  const {mergePresence}=get('lib/presence')
  assert.equal(mergePresence({Kimia:'2026-12-15'},{Kimia:'2026-12-17'}).Kimia,'2026-12-17')
})
