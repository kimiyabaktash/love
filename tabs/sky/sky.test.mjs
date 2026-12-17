import test from 'node:test'
import assert from 'node:assert/strict'
import {previewSource,checkedSource} from '../../core/data.js'
import {loaders} from '../../core/routes.js'
import {tzOffsetMinutes, prayerTimes, haversineKm, moonPhase, PRAYER_METHODS} from './logic.js'

test('changing sky updates home and rejects invalid IDs without a partial write', async () => {
  assert.equal(typeof loaders.get('sky'), 'function')
  const source = checkedSource(previewSource())
  assert.equal((await source.readPreview('sky'))[0].city,'اصفهان')
  await source.savePlaces(['regina','tehran'])
  await assert.rejects(source.savePlaces(['tehran','unknown']))
  assert.deepEqual((await source.readPreview('sky')).map(x=>x.city),['رجاینا','تهران'])
})

test('city time, distance and solar events are plausible for the original pair', async () => {
  const [a,b] = await checkedSource(previewSource()).readPlaces()
  const now = new Date('2026-12-17T12:00:00Z')
  assert.equal(tzOffsetMinutes(a.tz,now)-tzOffsetMinutes(b.tz,now),570)
  assert.ok(Math.abs(haversineKm(a,b)-10485)<2)
  assert.equal(haversineKm(a,a),0)
  for (const city of [a,b]) for (const method of PRAYER_METHODS) {
    const t = prayerTimes(city,method.id,now)
    assert.ok(t.sunrise < t.dhuhr && t.dhuhr < t.sunset)
  }
  const {illumination} = moonPhase(now)
  assert.ok(illumination >= 0 && illumination <= 1)
})

test('world clock handles the next day in Isfahan',async()=>{
  const clock=await import('./time-convert.js')
  const evening=clock.zonedTimeToUtc('2026-12-17','21:00',clock.REGINA_TZ)
  assert.equal(clock.dayShift(evening,clock.ISFAHAN_TZ,'2026-12-17'),1)
  assert.equal(clock.hoursAhead(evening),9.5)
})
