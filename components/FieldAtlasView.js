'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {contextFor,makeRelief,projectRelief,shelves} from '@/lib/fieldAtlas.mjs'
import {atlasTransferKey} from '@/lib/atlasDay.mjs'
import './fieldAtlas.css'

const homeCamera = {yaw:.38,pitch:.58,zoom:1}
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function Diorama({items,active,onSelect,title}) {
  const [camera,setCamera]=useState(homeCamera)
  const touch=useRef(new Map()), dragged=useRef(false)
  const scene=useMemo(()=>makeRelief(items),[items])
  const view=useMemo(()=>projectRelief(scene,camera.yaw,camera.pitch,camera.zoom),[scene,camera])
  const zoom=n=>setCamera(old=>({...old,zoom:clamp(old.zoom*n,.68,1.65)}))
  const turn=n=>setCamera(old=>({...old,yaw:old.yaw+n}))
  const distance=()=>{const [a,b]=touch.current.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  function start(e){
    if(e.button!==0)return
    dragged.current=touch.current.size>0
    touch.current.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,id:e.target.closest('[data-stop]')?.getAttribute('data-stop')})
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e){
    const p=touch.current.get(e.pointerId);if(!p)return
    const prev=touch.current.size===2?distance():0,dx=e.clientX-p.x,dy=e.clientY-p.y
    p.x=e.clientX;p.y=e.clientY
    if(Math.hypot(p.x-p.ox,p.y-p.oy)>5)dragged.current=true
    if(prev>1)zoom(distance()/prev)
    else if(dragged.current&&touch.current.size===1)setCamera(old=>({...old,yaw:old.yaw-dx*.009,pitch:clamp(old.pitch+dy*.006,.24,1.08)}))
  }
  function end(e){
    const p=touch.current.get(e.pointerId);touch.current.delete(e.pointerId)
    if(p&&!dragged.current&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<6&&p.id!=null&&items[+p.id])onSelect(+p.id)
  }
  return <div className="relief-instrument">
    <svg viewBox="0 0 440 240" role="img" aria-label={title+' — rotatable tabletop. The numbered places are also listed beside it.'}
      onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={e=>touch.current.delete(e.pointerId)} onLostPointerCapture={e=>touch.current.delete(e.pointerId)}>
      <ellipse cx="220" cy="172" rx="155" ry="45" fill="#091519" opacity=".28"/>
      {view.faces.map(f=><polygon key={f.key} points={f.points} fill={f.fill} stroke={f.fill} strokeWidth=".5" data-stop={f.id<0?undefined:f.id}/>)}
      {view.pins.map(([x,y],i)=><g key={i} data-stop={i} transform={`translate(${x} ${y})`}><circle r="16" fill="transparent"/><circle r="10" fill={active===i?'#ffdd94':'#273c3c'} stroke="#fff1d2" strokeWidth="1.5"/><text y="4" textAnchor="middle" fill={active===i?'#302918':'#fff6e1'} fontSize="11" fontWeight="700">{i+1}</text></g>)}
    </svg>
    <div className="relief-camera" aria-label="3D view controls">
      <button aria-label="Rotate left" onClick={()=>turn(-.35)}>↶</button><button aria-label="Rotate right" onClick={()=>turn(.35)}>↷</button>
      <button aria-label="Zoom out" onClick={()=>zoom(1/1.16)}>−</button><button aria-label="Zoom in" onClick={()=>zoom(1.16)}>+</button>
      <button onClick={()=>setCamera(homeCamera)}>Reset</button>
    </div>
  </div>
}

function ScenePanel({context,cities,flat,onMode,compact}) {
  const [expanded,setExpanded]=useState(!compact)
  const [notice,setNotice]=useState('')
  const [page,setPage]=useState(0),[active,setActive]=useState(0),[plan,setPlan]=useState([])
  const city=context.city, kind=context.kind, storageKey=city?'etc-atlas-day:'+city.slug:null
  const items=useMemo(()=>{
    if(city)return city.stops
    if(kind==='destinations')return cities.slice(page*5,page*5+5).map(c=>({name:c.name,model:c.stops[0]?.model||'palace',href:'/cities/'+c.slug}))
    return shelves[kind].map(([name,href,model])=>({name,href,model}))
  },[city,kind,cities,page])
  useEffect(()=>{if(!storageKey)return;try{const saved=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(saved))setPlan([...new Set(saved.filter(n=>items.some(p=>p.name===n)))])}catch{}},[storageKey,items])
  function save(next){
    setPlan(next)
    try{localStorage.setItem(storageKey,JSON.stringify(next));setNotice('')}
    catch{setNotice('Storage is unavailable. This list will only last on this page.')}
  }
  function checkDay(){
    try {
      sessionStorage.setItem(atlasTransferKey,JSON.stringify({slug:city.slug,names:plan}))
    } catch {
      setNotice('This browser cannot transfer your stops. Open Reality Checker and select them there.')
      return
    }
    window.gtag?.('event','atlas_day_sent',{destination:city.slug,stop_count:plan.length})
    window.location.assign('/trip-checker#atlas-day')
  }
  function select(i){setActive(i);if(city&&!plan.includes(items[i].name))save([...plan,items[i].name])}
  const title=city?city.name+' in relief':{destinations:'India in relief',tools:'The planning table',library:'The guide library',desk:'The editorial desk'}[kind]
  const chosen=items[active]||items[0]
  return <section className={'relief-band'+(flat||!expanded?' relief-flat':'')} aria-label="Field atlas">
    <div className="relief-inner">
      <div className="relief-heading"><div><small>EXPLORE THE CITY &nbsp;/&nbsp; FIELD ATLAS</small><h2>{title}</h2></div>
        <div className="relief-actions">
          {compact&&!flat&&<button aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?'Collapse':'Explore 3D'}</button>}
          {(!compact||expanded||flat)&&<button className="relief-mode" onClick={()=>{if(flat)setExpanded(true);onMode()}} aria-label={flat?'Switch site to 3D view':'Switch site to 2D view'}>{flat?'View in 3D':'Use 2D view'}</button>}
        </div></div>
      {!flat&&expanded&&<div className="relief-spread"><Diorama key={page} items={items} active={active} onSelect={select} title={title}/>
        <div className="relief-index">
          <p>{city?'Tap a landmark to add it to your day.':kind==='destinations'?'Pick a destination to open its city guide.':'Pick a stop to explore this section.'}</p>
          <div className="relief-key">{items.map((p,i)=><button key={p.name} aria-pressed={city?plan.includes(p.name):i===active} onClick={()=>select(i)}><b>{i+1}</b>{p.name}</button>)}</div>
          {kind==='destinations'&&<div className="relief-pages"><button disabled={!page} onClick={()=>{setPage(page-1);setActive(0)}}>← Previous</button><span>{page+1} / {Math.ceil(cities.length/5)}</span><button disabled={(page+1)*5>=cities.length} onClick={()=>{setPage(page+1);setActive(0)}}>Next →</button></div>}
          {chosen?.href&&<Link className="relief-link" href={chosen.href}>Open {chosen.name} →</Link>}
          {city&&<><p aria-live="polite" className="relief-count">My {city.name} day · {plan.length} {plan.length===1?'stop':'stops'}</p>
            {plan.length>0&&<ol className="relief-plan">{plan.map((n,i)=><li key={n}><span>{i+1}. {n}</span><button onClick={()=>save(plan.filter(v=>v!==n))} aria-label={'Remove '+n}>Remove</button></li>)}</ol>}
            {plan.length>0&&<div className="relief-actions">
              {city.canCheck?<button className="relief-check" onClick={checkDay}>Check this day →</button>:<small>Saved shortlist only · Timing checks aren’t available here yet.</small>}
              <button onClick={()=>save([])}>Clear stops</button>
            </div>}
            <p role="status">{notice}</p>
            {city.slug==='jaipur'&&<a className="relief-link" href="/jaipur-3d/index.html">Open detailed Jaipur model →</a>}</>}
          <small>Drag to rotate · Pinch or use + to zoom · Illustrative, not to scale</small>
        </div></div>}
    </div>
  </section>
}
export default function FieldAtlasView({cities}) {
  const path=usePathname()||'/'
  const [flat,setFlat]=useState(false)
  useEffect(()=>{let mode;try{mode=localStorage.getItem('etc-atlas-mode')}catch{}setFlat(mode?mode==='flat':window.matchMedia('(prefers-reduced-motion: reduce)').matches)},[])
  function toggle(){setFlat(!flat);try{localStorage.setItem('etc-atlas-mode',flat?'3d':'flat')}catch{}}
  const compact=path!=='/' && !/^\/cities(\/[^/]+)?$/.test(path)
  return <ScenePanel key={path} context={contextFor(path,cities)} cities={cities} flat={flat} onMode={toggle} compact={compact}/>
}
