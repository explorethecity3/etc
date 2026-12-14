const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../public/jaipur-3d/atlas.js'), 'utf8');

// Drive the shipped pointer handlers and record the marker positions actually
// drawn, without requiring a window system or a browser-specific canvas.
function mount(width, storage) {
  const nodes = {}, markers = {};
  let pending;
  const element = () => ({ children: [], append(...els){this.children.push(...els)}, replaceChildren(){this.children=[]}, setAttribute(){} });
  const get = id => nodes[id] ||= element();
  const canvas = get('scene');
  const ctx = new Proxy({fillText(id,x,y){markers[id]=[x,y-4]}}, {get:(o,k)=>o[k]??(()=>{})});
  Object.assign(canvas,{clientWidth:width,clientHeight:350,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0}),setPointerCapture(){}});
  vm.runInNewContext(source,{window:{addEventListener(){}},document:{getElementById:get,createElement:element},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:fn=>{pending=fn;return 1}});
  const paint=()=>{const fn=pending;pending=null;fn?.()};
  const pointer=(type,id,[x,y])=>canvas['onpointer'+type]({pointerId:id,button:0,clientX:x,clientY:y});
  paint();return {get,markers,paint,pointer};
}
for(const width of [360,900]) test('rotate, zoom, pick, edit and restore at '+width+'px',()=>{
  const storage=new Map(), app=mount(width,storage),{get,markers,paint,pointer}=app;
  const first=[...markers[1]];
  pointer('down',1,first);pointer('move',1,[first[0]+44,first[1]+16]);pointer('up',1,[first[0]+44,first[1]+16]);paint();
  assert.notDeepEqual(markers[1],first);assert.equal(get('plan').children.length,0);
  const rotated=[...markers[2]];pointer('down',1,[100,100]);pointer('down',2,[180,100]);pointer('move',2,[220,100]);pointer('up',2,[220,100]);pointer('up',1,[100,100]);paint();
  assert.notDeepEqual(markers[2],rotated);assert.equal(get('plan').children.length,0);
  get('reset').onclick();paint();assert.deepEqual(markers[1],first);
  for(const id of [1,1,2,3,4,5,6]){pointer('down',1,markers[id]);pointer('up',1,markers[id]);paint()}
  assert.equal(get('summary').textContent,'6 stops · 11h visiting');
  get('plan').children[1].children[1].children[1].onclick();
  assert.equal(get('plan').children[0].children[0].textContent,'City Palace');
  get('plan').children[0].children[1].children[3].onclick();
  assert.equal(mount(width,storage).get('summary').textContent,'5 stops · 9h visiting');
});
