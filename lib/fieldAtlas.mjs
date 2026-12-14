// Scenes are tabletop illustrations, not geographic layouts.
export const shelves = {
  tools: [
    ['Check a day', '/trip-checker', 'gate'], ['Estimate a budget', '/india-trip-budget-calculator', 'tower'],
    ['Compare costs', '/compare-city-trip-costs', 'arch'], ['Build an itinerary', '/trip-planner', 'garden'],
  ],
  library: [
    ['City guides', '/cities', 'palace'], ['Planning guides', '/guides', 'arch'],
    ['One-day routes', '/itineraries', 'tower'], ['Travel articles', '/blog', 'garden'],
  ],
  desk: [
    ['About the site', '/about', 'palace'], ['Our methodology', '/methodology', 'tower'],
    ['Editorial team', '/authors/explore-the-city-editorial', 'garden'], ['Contact', '/contact', 'gate'],
  ],
}

export function contextFor(path, cities) {
  const parts = path.split('/').filter(Boolean)
  const city = cities.find(c => parts[0] === 'cities' ? parts[1] === c.slug
    : (parts[0] === 'itineraries' ? parts[1] : parts[0])?.startsWith(c.slug + '-'))
  if (city) return { kind: 'city', city }
  if (!parts.length || ['cities','city-directory'].includes(parts[0])) return { kind:'destinations' }
  if (/calculator|compare-city|^trip-|travel-tools/.test(parts[0])) return { kind:'tools' }
  if (['blog','itineraries','guides'].includes(parts[0])) return { kind:'library' }
  return { kind:'desk' }
}

export function symbolFor(name) {
  if (/gate|darwaza|charminar|arch/i.test(name)) return 'gate'
  if (/beach|lake|drive|ghat|waterfront|bridge/i.test(name)) return 'water'
  if (/park|garden|bagh|hill|zoo/i.test(name)) return 'garden'
  if (/fort|wada|walled/i.test(name)) return 'fort'
  if (/minar|tower|mandir|temple|cathedral|basilica/i.test(name)) return 'tower'
  if (/mahal|palace|tomb|masjid|mosque|memorial/i.test(name)) return 'palace'
  return 'arch'
}

const tint = { wall:'#dd9a73', shade:'#b56654', roof:'#f4ca88', pale:'#ffddb0', leaf:'#54856d', grass:'#96b18a', sea:'#77b7b7', road:'#f4dfb8', soil:'#bc916e' }
// Every polygon retains its world coordinates for camera projection and picking.
export function makeRelief(items) {
  const faces=[], pins=[]; let id=-1,layer=0
  const face=(points,fill)=>faces.push({points,fill,id,layer})
  function solid(x,z,y,w,d,h,color,top=tint.roof) {
    const base=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+a*w/2,y,z+b*d/2])
    const lid=base.map(([a,b,c])=>[a,b+h,c])
    for(let j=0;j<4;j++){const k=(j+1)%4; face([base[j],base[k],lid[k],lid[j]],j%2===0?color:tint.shade)}
    face(lid,top)
  }
  function crown(x,z,y,r,h,color) {
    const ring=Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),y,z+r*Math.sin(i*Math.PI/4)])
    ring.forEach((p,i)=>face([p,ring[(i+1)%8],[x,y+h,z]],i%3===1?tint.roof:color))
  }
  solid(0,0,-.48,9,6,.48,tint.soil,'#ddc999')
  layer=1;solid(0,0,.01,8.8,.28,.012,tint.road,tint.road)
  layer=2
  items.forEach(({model},i)=>{
    id=i
    const cols=Math.ceil(items.length/2), x=(i%cols-(cols-1)/2)*2.75,z=i<cols?-1.46:1.45
    const block=(dx,dz,y,w,d,h,c=tint.wall,t=tint.roof)=>solid(x+dx,z+dz,y,w,d,h,c,t)
    const tip=(dx,dz,y,r,h,c)=>crown(x+dx,z+dz,y,r,h,c)
    let height=1.3
    switch(model){
      case 'gate':case 'arch':
        for(const side of [-1,1]) block(side*.56,0,.05,.45,.72,.93);
        block(0,0,.98,1.65,.8,.26); if(model==='gate')tip(0,0,1.24,.33,.35,tint.pale);break
      case 'tower':
        for(let j=0;j<4;j++)block(0,0,j*.38,1.05-.17*j,.92-.12*j,.39,j%2?tint.pale:tint.wall)
        tip(0,0,1.52,.31,.52,tint.roof);height=2.1;break
      case 'fort':
        block(0,0,.02,1.82,1.1,.66);for(const a of [-.76,.76])for(const b of [-.43,.43]){block(a,b,.40,.43,.43,.55);tip(a,b,.95,.33,.24,tint.pale)}break
      case 'water':
        block(0,0,.03,1.98,1.25,.07,tint.sea,tint.sea);for(let j=0;j<3;j++)block(-.53+j*.12,0,.1+j*.09,.22,1.05,.10,tint.road);height=.67;break
      case 'garden':
        block(0,0,.01,1.8,1.1,.09,tint.grass,tint.grass);for(const [a,b] of [[-.48,-.12],[.46,.15],[.10,-.34]]){block(a,b,.10,.14,.14,.34);tip(a,b,.36,.4,.66,tint.leaf)}break
      default:
        block(0,0,.02,1.8,1.05,.51);block(0,0,.53,1.03,.78,.38,tint.pale);tip(0,0,.91,.56,.53,tint.roof)
        for(const a of [-.72,.72])tip(a,0,.53,.26,.35,tint.roof)
    }
    pins.push([x,height+.38,z])
  })
  return {faces,pins}
}

export function projectRelief(scene,yaw,pitch,zoom) {
  const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),scale=36*zoom
  const project=([x,y,z])=>{const depth=z*c+x*s;return [220+(x*c-z*s)*scale,133+(depth*sp-y*cp)*scale,depth*cp+y*sp]}
  const faces=scene.faces.map((face,key)=>{const p=face.points.map(project);return {...face,key,points:p.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' '),depth:p.reduce((v,a)=>v+a[2],0)/p.length}})
  return {faces:faces.sort((a,b)=>a.layer-b.layer||a.depth-b.depth),pins:scene.pins.map(project)}
}
