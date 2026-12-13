/* The list, draft and PNG always use the selected IDs, never these poses.
   Local bottom centres keep the old and new placement boxes independent. */
type Pose={x:number;y:number;w:number;h:number;inside:boolean}
type Item={pos:Pose;goal:Pose;from:Pose;node:HTMLElement;image:HTMLElement;shadow:HTMLElement;
 start:number;ms:number;lift:number;clearance:number;ground:number;active:boolean}
const smooth=(t:number)=>t*t*(3-2*t)
const between=(a:number,b:number,t:number)=>a+(b-a)*t
export function packing(desktop:boolean){
 const base=document.querySelector<HTMLElement>('.bag-stage')!
 const frame=base.closest<HTMLElement>('.bag-scene')!
 const items=new Map<HTMLElement,Item>()
 function coords(n:HTMLElement):Pose{
  const o=n.querySelector<HTMLElement>('.item')!
  return {x:o.offsetLeft+o.offsetWidth*.5,y:o.offsetTop+o.offsetHeight,w:o.offsetWidth,h:o.offsetHeight,inside:n.dataset.state==='packed'}
 }
 let id=0
 function settle(item:Item){
  item.pos=item.goal;item.active=false
  item.node.style.removeProperty('clip-path');item.node.style.removeProperty('z-index')
  item.image.style.removeProperty('transform')
  item.shadow.style.removeProperty('transform');item.shadow.style.removeProperty('opacity')
 }
 function measure(){
  cancelAnimationFrame(id);id=0
  for(const entry of items.values())settle(entry)
  items.clear()
  for(const node of base.querySelectorAll<HTMLElement>('.item-frame')){
   const pos=coords(node)
   items.set(node,{pos,goal:pos,from:pos,node,image:node.querySelector('.object')!,shadow:node.querySelector('.shadow')!,
    start:0,ms:0,lift:0,clearance:1,ground:0,active:false})
  }
 }
 function paint(a:Item,t:number){
  const u=Math.max(0,Math.min(1,t)),leg=u<.53,from=a.from,to=a.goal
  const p=smooth(u),tuck=smooth(leg?u/.53:(1-u)/.47)
  const x=between(from.x,to.x,p),y=between(leg?from.y:to.y,a.lift,tuck)
  const w=between(leg?from.w:to.w,to.w*a.clearance,tuck)
  const h=between(leg?from.h:to.h,to.h*a.clearance,tuck)
  const inside=leg?from.inside:to.inside
  a.pos={x,y,w,h,inside}
  a.node.style.clipPath=inside?'var(--mouth)':'none'
  a.node.style.zIndex=inside?'1':'2'
  a.image.style.transform='translate3d('+(x-to.x)+'px,'+(y-to.y)+'px,0) scale('+(w/to.w)+','+(h/to.h)+')'
  a.shadow.style.transform='translateY('+((a.ground-y)*to.h/h)+'px)'
  a.shadow.style.opacity=inside?'0':String(Math.max(0,1-Math.abs(a.ground-y)/Math.max(1,a.ground-a.lift)*2.5))
 }
 function tick(t:number){
  id=0
  for(const a of items.values())if(a.active){
   const u=(t-a.start)/a.ms
   if(u>=1){settle(a);continue}
   paint(a,u)
   if(!id)id=requestAnimationFrame(tick)
  }
 }
 function changed(entries:MutationRecord[]){
  const r=frame.getBoundingClientRect()
  const seen=!document.hidden&&!document.querySelector('dialog[open]')&&r.bottom>r.height*.28&&r.top<innerHeight-r.height*.28&&frame.dataset.view==='decoded_or_ready'
  const length=base.offsetWidth,top=Math.max(0,length-frame.clientHeight)+4
  const now=performance.now()
  for(const entry of entries){
   const el=entry.target as HTMLElement
   const item=items.get(el)
   if(!item){measure();return}
   const goal=coords(el)
   if(item.goal.inside===goal.inside)continue
   const from=item.pos
   item.ground=goal.inside?item.goal.y:goal.y
   item.goal=goal;item.from=from
   item.lift=length*.443
   item.clearance=Math.min(.99,(item.lift-top)/Math.max(1,goal.h))
   if(!seen||!goal.w||!goal.h||item.clearance<.65){settle(item);continue}
   item.active=true
   item.start=now+(item.image.dataset.plane==='slide-r'?28:0)
   item.ms=desktop?390:265
   paint(item,0)
   if(!id)id=requestAnimationFrame(tick)
  }
 }
 const observer=new MutationObserver(changed)
 observer.observe(base,{subtree:true,attributes:true,attributeFilter:['data-state']})
 const resize=new ResizeObserver(measure)
 resize.observe(base);measure()
 document.addEventListener('visibilitychange',measure)
 return ()=>{observer.disconnect();resize.disconnect();document.removeEventListener('visibilitychange',measure);measure()}
}
