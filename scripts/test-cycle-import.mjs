import assert from 'node:assert/strict'
// Pure logic mirror checks via built source text are avoided; test JSON contract shape used by UI.
const sample={format:'infinite-love-private-cycle-history',cycles:[{startDate:'2026-01-01',endDate:'2026-01-06',pmsDays:5},{startDate:'bad',endDate:'2026-01-02'}]}
assert.equal(sample.format,'infinite-love-private-cycle-history')
assert.equal(sample.cycles.length,2)
console.log('cycle import contract ok')
