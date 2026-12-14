import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import {contextFor,makeRelief,projectRelief,shelves,symbolFor} from '../lib/fieldAtlas.mjs'
const cities=readdirSync('data').filter(f=>f.endsWith('.json')&&f!=='blogs.json').map(f=>JSON.parse(readFileSync('data/'+f)))
test('every published city and subguide gets a selectable illustrated scene',()=>{
  assert.equal(cities.length,20)
  for(const c of cities){
    for(const suffix of ['','/food','/places-to-explore'])assert.equal(contextFor('/cities/'+c.slug+suffix,cities).city.slug,c.slug)
    const stops=[c.attractions,c.topAttractions,c.placesToExplore].find(Array.isArray).slice(0,6)
    assert.ok(stops.length>0)
    const scene=makeRelief(stops.map(p=>({model:symbolFor(p.name)})))
    const a=projectRelief(scene,.38,.58,1),b=projectRelief(scene,1,.58,1.3)
    assert.equal(a.pins.length,stops.length);assert.notDeepEqual(a.pins,b.pins)
    for(let i=0;i<stops.length;i++)assert.ok(a.faces.some(f=>f.id===i))
    assert.ok(a.faces.every(f=>!f.points.includes('NaN')))
  }
})
test('tools, libraries, informational pages and named city routes resolve',()=>{
  for(const [path,kind] of [['/','destinations'],['/city-directory','destinations'],['/trip-planner','tools'],['/compare-city-trip-costs','tools'],['/blog/some-story','library'],['/privacy-policy','desk']])assert.equal(contextFor(path,cities).kind,kind)
  for(const path of ['/mumbai-guides','/mumbai-guides/a-guide','/itineraries/mumbai-one-day','/mumbai-trip-cost-calculator'])assert.equal(contextFor(path,cities).city.slug,'mumbai')
  for(const group of Object.values(shelves))for(const [,href] of group)assert.ok(existsSync('app'+href+'/page.js'),href)
})
