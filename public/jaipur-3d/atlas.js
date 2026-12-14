/* A small orthographic 3D renderer. Geometry is built once in world space;
   visible polygons and their picking regions share the same camera transform. */
(() => {
  'use strict';
  const places = [
    ['Hawa Mahal',75, 2.8,2.1,1.95], ['City Palace',120,-2.6,.5,1.5],
    ['Jantar Mantar',75,.3,-.8,1.55], ['Amber Fort',180,2.6,-3.6,2.05],
    ['Nahargarh Fort',120,-3.5,-3.4,1.8], ['Albert Hall Museum',90,-1.3,3.7,1.55]
  ];
  const $ = id => document.getElementById(id), canvas=$('scene'), ctx=canvas.getContext('2d');
  const clay='#c77561', pink='#da907c', sand='#e4ba80', ivory='#f6dfb4', teal='#62877a';
  let owner=-1;
  const faces=[];
  let layer=0;
  function face(points,color){faces.push({points,color,id:owner,layer})}
  // Ring meshes, with consistently outward-facing polygon winding.
  function rings(x,z,levels,n,color,angle=0){
    const loops=levels.map(([y,a,b])=>Array.from({length:n},(_,i)=>{
      const t=angle+2*Math.PI*i/n; return [x+a*Math.cos(t),y,z+b*Math.sin(t)]
    }));
    for(let j=1;j<loops.length;j++) for(let i=0;i<n;i++){
      const k=(i+1)%n; face([loops[j-1][i],loops[j][i],loops[j][k],loops[j-1][k]],color)
    }
    face(loops.at(-1).slice().reverse(),color)
  }
  function box(x,y,z,w,h,d,c){
    rings(x,z,[[y,w/Math.SQRT2,d/Math.SQRT2],[y+h,w/Math.SQRT2,d/Math.SQRT2]],4,c,Math.PI/4)
  }
  function dome(x,y,z,r,c){
    rings(x,z,[[y,r,r],[y+r*.28,r*.95,r*.95],[y+r*.66,r*.59,r*.59],[y+r*.99,.025,.025]],10,c)
  }
  function pavilion(x,y,z,r){
    rings(x,z,[[y,r*.78,r*.78],[y+.29,r*.78,r*.78]],8,clay);
    rings(x,z,[[y+.29,r,r],[y+.35,r,r]],8,ivory);dome(x,y+.35,z,r,sand)
  }
  box(0,-.52,0,10,.48,10,'#ad8262');box(0,-.05,0,10,.07,10,'#e3cc9e');
  layer=1;
  for(const a of [-1.72,1.38]){
    box(a,.023,0,.21,.012,9.75,'#fff0ce');box(0,.024,a,9.75,.012,.21,'#fff0ce')
  }
  layer=2;
  for(const [x,z] of [[4,3.8],[3.8,.2],[-3.9,2.7],[-2.8,3.6],[-.7,-3.4],[1.3,4.2],[-4.2,-1.3]]){
    box(x,0,z,.09,.24,.09,'#9d7953');dome(x,.17,z,.24,teal)
  }
  // Hawa Mahal: stepped screen with rows of projecting window bays.
  owner=0;
  for(let j=0;j<5;j++){
    const w=2.38-.26*j, y=.04+j*.29;
    box(2.8,y,2.1,w,.29,.55,clay);box(2.8,y+.265,2.1,w+.05,.045,.62,ivory);
    for(let i=0;i<7-j;i++){
      const x=2.8+(i-(6-j)/2)*.30;
      box(x,y+.045,2.397,.15,.16,.06,'#804f48');dome(x,y+.20,2.43,.10,pink)
    }
  }
  dome(2.8,1.51,2.1,.27,sand);
  // City Palace: courtyard wings around a central pavilion.
  owner=1;box(-2.6,.03,.5,2.05,.39,1.55,pink);
  for(const x of [-3.35,-1.85]){box(x,.42,.5,.4,.35,1.4,clay);for(const z of [0,1])pavilion(x,.77,z,.19)}
  box(-2.6,.42,.12,.87,.48,.61,sand);pavilion(-2.6,.90,.12,.29);
  // Jantar Mantar: triangular gnomon and the two curved instrument banks.
  owner=2;box(.3,.03,-.8,1.95,.13,1.23,sand);
  for(const z of [-.89,-.70]) face([[-.46,.16,z],[.92,.16,z],[.92,1.43,z]],ivory);
  face([[-.46,.16,-.89],[.92,1.43,-.89],[.92,1.43,-.70],[-.46,.16,-.70]],clay);
  face([[.92,.16,-.89],[.92,.16,-.70],[.92,1.43,-.70],[.92,1.43,-.89]],sand);
  for(const z of [-1.18,-.4])for(let i=0;i<7;i++)box(-.42+i*.2,.16,z,.195,.10+.32*Math.abs(i-3)/3,.18,sand);
  // Two hill forts: terraced Amber, and a long crenellated ridge at Nahargarh.
  for(const [id,x,z] of [[3,2.6,-3.6],[4,-3.5,-3.4]]){
    owner=id;rings(x,z,[[.03,1.48,1.13],[.45,1.17,.87],[.66,1.05,.75]],9,'#acaa75');
    box(x,.66,z,2.0,.48,1.15,id===3?sand:pink);
    for(const dx of [-.88,.88])for(const dz of [-.49,.49])pavilion(x+dx,1.14,z+dz,.20);
    if(id===3){box(x,1.14,z,1.12,.32,.68,clay);pavilion(x,1.46,z,.27)}
    else for(let i=0;i<8;i++)box(x-.77+i*.22,1.14,z+.46,.12,.14,.16,ivory)
  }
  owner=5;box(-1.3,.03,3.7,2.25,.42,1.04,ivory);box(-1.3,.45,3.7,1.77,.18,.83,clay);
  for(const dx of [-.8,.8])pavilion(-1.3+dx,.63,3.7,.22);
  box(-1.3,.63,3.7,.7,.33,.64,pink);dome(-1.3,.96,3.7,.43,sand);

  const key='etc-atlas-day:jaipur';
  let plan=[];try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved))plan=[...new Set(saved.map(name=>places.findIndex(p=>p[0]===name)).filter(i=>i>=0))];
    else {const old=JSON.parse(localStorage.getItem('etc-jaipur-relief-v1'));if(Array.isArray(old))plan=[...new Set(old.filter(i=>Number.isInteger(i)&&places[i]))]}
  }catch{}
  let yaw=.34,pitch=.58,zoom=1,pick=[],pins=[],frame=0;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const time=m=>[Math.floor(m/60)?Math.floor(m/60)+'h':'',m%60?m%60+'m':''].filter(Boolean).join(' ');
  function draw(){
    frame=0;if(!ctx)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const scale=Math.min(w/14.8,h/9.6)*zoom, c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    function project([x,y,z]){
      const depth=z*c+x*s;
      return [w/2+(x*c-z*s)*scale,h*.54+(depth*sp-y*cp)*scale,depth*cp+y*sp]
    }
    pick=faces.map(f=>{
      const p=f.points.map(project);
      return {...f,p,depth:p.reduce((sum,a)=>sum+a[2],0)/p.length}
    }).sort((a,b)=>a.layer-b.layer||a.depth-b.depth);
    for(const f of pick){
      const [a,b,c]=f.points,u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-b[i]);
      const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
      const light=.79+.20*(-nx*.64+ny*.91+nz*.28)/(Math.hypot(nx,ny,nz)||1);
      const rgb=[1,3,5].map(i=>Math.round(parseInt(f.color.slice(i,i+2),16)*light));
      ctx.fillStyle='rgb('+rgb+')';ctx.beginPath();f.p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(95,64,43,.16)';ctx.lineWidth=.6;ctx.stroke()
    }
    pins=places.map((p,id)=>({id,xy:project([p[2],p[4],p[3]])})).sort((a,b)=>a.xy[2]-b.xy[2]);
    for(const {id,xy:[x,y]} of pins){
      ctx.strokeStyle='#5c4436';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-11);ctx.stroke();
      ctx.fillStyle=plan.includes(id)?'#316951':'#873f40';ctx.beginPath();ctx.arc(x,y-19,11,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff6df';ctx.lineWidth=1.6;ctx.stroke();
      ctx.fillStyle='white';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(String(id+1),x,y-15)
    }
  }
  function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
  function button(label,fn,aria){const b=document.createElement('button');b.textContent=label;b.onclick=fn;if(aria)b.setAttribute('aria-label',aria);return b}
  function update(msg,persist=true){
    $('places').replaceChildren();$('plan').replaceChildren();
    places.forEach(([name],i)=>{const b=button((i+1)+' · '+name,()=>add(i));b.className=plan.includes(i)?'chosen':'';b.setAttribute('aria-label',name+(plan.includes(i)?', already in itinerary':', add to itinerary'));$('places').append(b)});
    plan.forEach((id,j)=>{
      const [name,min]=places[id],li=document.createElement('li'),title=document.createElement('b'),row=document.createElement('div'),t=document.createElement('small');
      title.textContent=name;t.textContent=time(min);row.append(t);
      for(const [dir,label] of [[-1,'↑'],[1,'↓']]){
        const b=button(label,()=>{[plan[j],plan[j+dir]]=[plan[j+dir],id];update(name+' moved.')},'Move '+name+(dir<0?' earlier':' later'));b.disabled=!places[plan[j+dir]];row.append(b)
      }
      row.append(button('Remove',()=>{plan.splice(j,1);update(name+' removed.')},'Remove '+name));li.append(title,row);$('plan').append(li)
    });
    $('empty').hidden=!!plan.length;$('summary').textContent=plan.length+' stop'+(plan.length===1?'':'s')+(plan.length?' · '+time(plan.reduce((n,i)=>n+places[i][1],0))+' visiting':'');
    if(persist)try{localStorage.setItem(key,JSON.stringify(plan.map(i=>places[i][0])))}catch{msg+=' (This browser cannot save your itinerary.)'}
    $('notice').textContent=msg;redraw()
  }
  function add(id){if(plan.includes(id)){$('notice').textContent=places[id][0]+' is already in your day.';return}plan.push(id);update(places[id][0]+' added.')}
  function inside(x,y,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit}
  function select(x,y){for(const {id,xy} of [...pins].reverse())if(Math.hypot(x-xy[0],y-xy[1]+19)<16){add(id);return}
    const f=[...pick].reverse().find(f=>inside(x,y,f.p));if(f&&f.id>=0)add(f.id)
  }
  function scaleBy(n){zoom=clamp(zoom*n,.65,2.4);redraw()}
  $('out').onclick=()=>scaleBy(1/1.18);$('in').onclick=()=>scaleBy(1.18);$('reset').onclick=()=>{yaw=.34;pitch=.58;zoom=1;redraw()};
  canvas.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-clamp(e.deltaY,-220,220)*.002))};
  canvas.onkeydown=e=>{const d=.12;switch(e.key){case 'ArrowLeft':yaw-=d;break;case 'ArrowRight':yaw+=d;break;case 'ArrowUp':pitch=clamp(pitch+d,.22,1.2);break;case 'ArrowDown':pitch=clamp(pitch-d,.22,1.2);break;case '+':case '=':scaleBy(1.18);break;case '-':scaleBy(1/1.18);break;default:return}e.preventDefault();redraw()};
  const pointers=new Map();let moved=false;
  function distance(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  canvas.onpointerdown=e=>{if(e.button!==0)return;if(!pointers.size)moved=false;else moved=true;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p)return;const old=pointers.size===2?distance():0,dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(Math.hypot(p.x-p.sx,p.y-p.sy)>5)moved=true;
    if(pointers.size===2&&old>1){scaleBy(distance()/old)}else if(pointers.size===1&&moved){yaw-=dx*.009;pitch=clamp(pitch+dy*.007,.22,1.2);redraw()}
  };
  canvas.onpointerup=e=>{if(!pointers.has(e.pointerId))return;const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(!moved&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<=5){const r=canvas.getBoundingClientRect();select(e.clientX-r.left,e.clientY-r.top)}};
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointers.delete(e.pointerId))moved=true};
  window.addEventListener('resize',redraw);update(ctx?'':'The 3D view is unavailable. Use the landmark key to plan your day.',false)
})();
