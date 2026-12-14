import test from 'node:test'
import assert from 'node:assert/strict'
import { readAtlasDay } from '../lib/atlasDay.mjs'
import { analyseTrip } from '../lib/tripChecker.js'
import config from '../next.config.js'

const city = { slug: 'jaipur', places: ['old-city','amer','old-city'].map((zone,i) => ({
  name: ['Hawa Mahal','Amber Fort','City Palace'][i], id: String(i), zone, durationMinutes: 90,
})) }
const load = names => readAtlasDay(JSON.stringify({slug: city.slug, names}), [city])

test('handoff preserves selection order and rejects incomplete or stale lists', () => {
  assert.deepEqual(load(['City Palace','Amber Fort']).ids, ['2','1'])
  for (const input of [[],['Unknown'],['Amber Fort','Amber Fort'],['City Palace','Unknown'],null]) {
    assert.equal(load(input),null)
  }
  assert.equal(readAtlasDay('bad storage',[city]),null)
  assert.equal(readAtlasDay('{"slug":"goa","names":["Amber Fort"]}',[city]),null)
})

test('checker only proposes a change when it saves travel time', () => {
  const run = selectedPlaceIds => analyseTrip({city, selectedPlaceIds})
  const good = run(['2','0','1'])
  assert.equal(good.changed,false)
  assert.deepEqual(good.improved.map(p=>p.id),['2','0','1'])
  const zigzag = run(['2','1','0'])
  assert.equal(zigzag.metrics.savedMinutes,35)
  assert.deepEqual(zigzag.improved.map(p=>p.id),['2','0','1'])
})

test('legacy city sections permanently redirect to matching guide anchors', async () => {
  const rules = await config.redirects()
  for (const section of ['places-to-explore','food','travel-tips','best-time','budget','hidden-gems']) {
    const r = rules.find(r=>r.source==='/cities/:slug/'+section)
    assert.ok(r.permanent)
    assert.equal(r.destination,'/cities/:slug#'+(section==='places-to-explore'?'places':section))
  }
})

test('a critical overrun cannot be labelled workable', () => {
  const places = city.places.map(p => ({ ...p, durationMinutes: 150 }))
  const report = analyseTrip({city: { ...city, places }, selectedPlaceIds: ['0','2','1']})
  assert.equal(report.metrics.totalMinutes,600)
  assert.equal(report.verdict,'Unrealistic')
  assert.equal(report.issues[0].severity,'critical')
})
