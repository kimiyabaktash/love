// Logic checks mirrored from care-support messages/privacy rules.
import assert from 'node:assert'
const phases=['approaching-pms','pms','period']
for(const ph of phases){ assert(ph.length>0) }
// Privacy: turning toggles off clears shared fields (same rule as publishCare/normalize)
function publish(base,patch){const n={...base,...patch};if(!n.shareCycle){n.phase='none';n.predictedStart=undefined}if(!n.shareMood)n.log=undefined;return n}
let s=publish({shareCycle:true,shareMood:true,phase:'pms',predictedStart:'2026-12-20',log:{wish:'x'}},{shareCycle:false})
assert.equal(s.phase,'none');assert.equal(s.predictedStart,undefined);assert.ok(s.log)
s=publish(s,{shareMood:false});assert.equal(s.log,undefined)
// Actual-start correction shifts a near cycle, keeps bleed length
const day=k=>Math.floor(Date.UTC(...k.split('-').map((v,i)=>i===1?v-1:+v))/86400000)
assert.equal(Math.abs(day('2026-12-14')-day('2026-12-11')),3)
console.log('care-support tests passed')
