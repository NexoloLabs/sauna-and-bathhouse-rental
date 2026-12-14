/* Disjoint channels: the entrance owns the poster group, camera owns
   placement, and the original full-size period contour has its own vector. */
const soft='cubic-bezier(.15,.55,.18,1)'
export function openForest(desktop:boolean){
 const scene=document.querySelector<HTMLElement>('.forest')!
 const word=scene.querySelector<HTMLElement>('.poster .object')!
 const gap=document.getElementById('hero-heading')!.getBoundingClientRect().top-word.getBoundingClientRect().bottom
 const dy=Math.max(0,Math.min(word.clientHeight*.085,gap-5))
 const active:Animation[]=[]
 if(desktop){
  active.push(word.animate([
    {transform:'translateY('+dy+'px)',clipPath:'inset(5% 0 7% 0)'},
    {transform:'translateY(0)',clipPath:'inset(0)'}
  ],{duration:480,easing:soft}))
  for(const [role,x] of [['.spruce',10],['.stand',6],['.pine',-11],['.brush',14],['.boulder',-12]] as const){
   const el=scene.querySelector<HTMLElement>(role+' .object')
   if(el)active.push(el.animate([{transform:'translateX('+x+'px)'},{transform:'translateX(0)'}],{duration:640,easing:soft}))
  }
 }else active.push(word.animate([{clipPath:'polygon(0 0,100% 0,100% 70%,0 91%)'},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}],{duration:340,easing:soft}))
 return ()=>active.forEach(a=>a.cancel())
}
export function camera(){
 const scene=document.getElementById('hero')!
 const word=scene.querySelector<HTMLElement>('.poster')!
 const dot=word.querySelector<SVGElement>('.sign-stop')!
 const alts=[['brush',1],['boulder',.85],['stone',.14],['stand',.36],['spruce',.67],['pine',.6],['ridge',.17],['valley',.065]] as const
 const planes=alts.map(([selector,weight])=>({el:scene.querySelector<HTMLElement>('.forest .'+selector)!,weight}))
 const target=[0,0,0,0],now=[0,0,0,0]
 let raf=0,last=0,live=false
 // A single read per pointer session. The hero starts at document zero;
 // scroll, focus, resize and sheet changes invalidate the optical bounds.
 let geometry:{r:DOMRect;b:DOMRect}|undefined
 const stop=()=>{planes.forEach(p=>p.el.style.removeProperty('translate'));dot.style.removeProperty('translate')}
 const tick=(t:number)=>{
  raf=0
  if(document.hidden||document.querySelector('dialog[open]')){out(true);return}
  const dt=last?Math.min(t-last,70):16;last=t
  let moving=false
  target.forEach((v,i)=>{
   now[i]+=(v-now[i])*(1-Math.exp(-dt/(i<2?104:80)))
   if(Math.abs(v-now[i])>.015)moving=true
   else now[i]=v
  })
  if(!live&&!moving){stop();last=0;return}
  for(const plane of planes)plane.el.style.translate=(now[0]*plane.weight).toFixed(3)+'px '+(now[1]*plane.weight).toFixed(3)+'px'
  dot.style.translate=now[2].toFixed(3)+'px '+now[3].toFixed(3)+'px'
  if(moving)raf=requestAnimationFrame(tick)
  else last=0
 }
 const start=()=>{if(!raf)raf=requestAnimationFrame(tick)}
 const out=(instant=false)=>{
  geometry=undefined;live=false;target.fill(0)
  if(instant){
   cancelAnimationFrame(raf);raf=last=0;now.fill(0);stop()
  }else if(now.some(n=>!!n))start()
 }
 const leave=()=>out()
 const clear=()=>out(true)
 const move=(e:PointerEvent)=>{
  if(e.pointerType!=='mouse'||e.isPrimary===false){clear();return}
  geometry??={r:scene.getBoundingClientRect(),b:word.getBoundingClientRect()}
  const {r,b}=geometry
  const x=e.clientX,y=e.clientY
  const dx=b.left+b.width*(1359/1404)-x,dy=b.top+b.height*(266/317)-y
  const diameter=b.width*84/1404
  const distance=Math.hypot(dx,dy)
  const fall=Math.max(0,1-distance/(diameter*2.35))
  const strength=Math.min(diameter*.087,7.5)*fall*fall/Math.max(distance,diameter*.18)
  target[2]=dx*strength;target[3]=dy*strength
  // A soft knee makes central mouse travel meaningful without pulling
  // the trees or stones out of their overscan at the image boundary.
  const travel=Math.min(30,r.width*.017)
  target[0]=travel*Math.tanh(2.15*(1-2*(x-r.left)/r.width))
  target[1]=travel*.44*Math.tanh(1.7*(1-2*(y-r.top)/r.height))
  live=true;start()
 }
 const clean=new AbortController(),bind={signal:clean.signal,passive:true}
 scene.addEventListener('pointermove',move,bind)
 scene.addEventListener('pointerleave',leave,bind)
 window.addEventListener('blur',leave,bind)
 window.addEventListener('resize',clear,bind)
 document.addEventListener('visibilitychange',clear,bind)
 document.addEventListener('focusin',leave,bind)
 window.addEventListener('scroll',leave,bind)
 return ()=>{clean.abort();clear()}
}
