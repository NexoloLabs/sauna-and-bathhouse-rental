/* One native sticky stage, one document scroll sample, one measured
   score. The example is the physical link: it first belongs below the
   catalogue, then fronts the tariff sheet. No scroll or wheel capture. */
export type Held = {
 at:(node:Element)=>number|null;read:()=>number;paint:()=>void;dispose:()=>void
}
const view=(node:Element,q:string)=>Array.from(node.querySelectorAll<HTMLElement>(q))
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
function ease(v:number){
 const t=clamp(v)
 return t*t*(3-2*t)
}
const interval=(v:number,a:number,b:number)=>ease((v-a)/(b-a))
const fixed=(n:number)=>String(Math.round(n*1000)/1000)
export function attach(wrapper:HTMLElement):Held{
 const stage=wrapper.querySelector<HTMLElement>('.compare-stage')!
 const sections=view(stage,':scope > section')
 const [catalog,example,rates]=sections
 const [a,b,z]=sections.map(s=>Math.ceil(s.getBoundingClientRect().height))
 const stripe=example.querySelector<HTMLElement>('.example')!
 const shell=Math.max(a,z)+b
 const ledge=Math.max(14,Math.min(90,Math.round((innerHeight-shell)/2)))
 const start=wrapper.getBoundingClientRect().top+scrollY-ledge
 const cards=view(catalog,'.bath-card'),rows=view(rates,'.rate')
 const units=view(stripe,'dl>div')
 // These are scroll lengths, not timers. Real reading poses remain
 // stationary indefinitely. Recalculated on any content or size change.
 const firstRest=a*.36, opening=b*1.35, middleRest=b*1.14
 const lift=a*.84+z*.51, lastRest=z*.47
 const travel=Math.round(firstRest+opening+middleRest+lift+lastRest)
 const s=firstRest/travel,m=s+opening/travel,n=m+middleRest/travel,t=n+lift/travel
 const stops=[s*.47,(m+n)/2,(t+1)/2]
 const reset:Array<()=>void>=[]
 function binding(el:HTMLElement,key:string){
  const before=el.style.getPropertyValue(key)
  let last=before
  const assign=(value:string)=>{
   if(value===last)return
   if(value)el.style.setProperty(key,value)
   else el.style.removeProperty(key)
   last=value
  }
  reset.push(()=>assign(before))
  return assign
 }
 for(const [key,val] of Object.entries({extent:shell+travel,stage:shell,ledge,'band-slot':b})){
  binding(wrapper,'--'+key)(val+'px')
 }
 wrapper.dataset.held='true'
 wrapper.dataset.intervals=[s,m,n,t].map(v=>v.toFixed(5)).join(',')
 wrapper.dataset.travel=String(travel)
 wrapper.dataset.stops=stops.map(v=>Math.round(start+travel*v)).join(',')
 const bounds=stage.getBoundingClientRect()
 const rect=(el:HTMLElement)=>{
  const r=el.getBoundingClientRect()
  return {top:r.top-bounds.top,bottom:r.bottom-bounds.top,height:r.height}
 }
 const alpha=(el:HTMLElement)=>{
  const put=binding(el,'opacity')
  return (v:number)=>put(v>=1?'':fixed(clamp(v)))
 }
 const lock=(node:HTMLElement,inactive:boolean)=>{if(node.inert!==inactive)node.inert=inactive}
 const controls:HTMLElement[]=[]
 const out=(el:HTMLElement)=>{
  const {bottom,height}=rect(el)
  const hide=alpha(el)
  // Exit a whole reading cluster just before the incoming dark edge,
  // never mask through a word or chase a price.
  const length=Math.min(Math.max(38,height*.66),a*.19)
  const target=el.matches('.section-lead')?el:el.matches('.card-details')?el.closest<HTMLElement>('article'):null
  if(target)controls.push(target)
  return (edge:number)=>{
   const v=interval(edge,bottom-1,Math.min(a,bottom+length))
   hide(v)
   if(target)lock(target,v<.56)
  }
 }
 const captured=[
  ...view(catalog,'.section-lead,.card-details,.bath-card>small,:scope>.note')
 ].map(out)
 const border=binding(catalog,'--ink')
 const album=cards.map(card=>{
  const art=card.querySelector<HTMLElement>('.facade')!
  const {top,height}=rect(art)
  const clip=binding(art,'clip-path'),visible=alpha(art)
  const near=binding(art.querySelector<HTMLElement>('.edge')!,'transform')
  const trees=binding(art.querySelector<HTMLElement>('.tree')!,'transform')
  const tone=binding(card,'--paper-mix')
  const direction=art.classList.contains('kamen')?-1:1
  const main=card.id==='bath-'+stripe.dataset.room
  const light=binding(art,'--warmth')
  return (edge:number,reveal:number)=>{
   const cut=clamp((edge-top)/height),r=1-cut
   visible(interval(cut,.18,.52))
   clip(r===0?'':'inset(0 0 '+fixed(100*r)+'% 0)')
   tone(fixed(interval(edge,top+height,top+height+95)))
   const wind=r?Math.sin(r*Math.PI):0
   near(wind?'translateX('+fixed(wind*direction*16)+'px)':'')
   trees(wind?'translateX('+fixed(wind*direction*-8)+'px)':'')
   if(main)light(fixed(reveal*cut))
  }
 })
 const spread=binding(stripe,'--spread')
 const thickness=binding(stripe,'--thickness')
 const names=view(example,'small,.note').map(alpha)
 const carry=[stripe,...view(example,':scope>.note')].map(el=>binding(el,'translate'))
 const values=units.map((unit,i)=>{
  const visible=alpha(unit),icon=binding(unit.querySelector<HTMLElement>('svg')!,'transform')
  const rank=units.length<2?0:Math.abs(2*i/(units.length-1)-1)
  return (q:number)=>{
   const v=interval(q,.12+.098*rank,.214+.124*rank)
   visible(v)
   icon(v===1?'':'translateY('+fixed((1-v)*10)+'px) scale('+fixed(.78+.22*v)+')')
  }
 })
 const ratesInk=binding(rates,'--ink')
 const printed=[...view(rates,'.title'),...rows,...view(rates,'.tail,.note')].map(el=>{
  const {top}=rect(el)
  const show=alpha(el)
  const rule=el.matches('.rate')?binding(el,'--course'):null
  if(rule)controls.push(el)
  return (edge:number,settle:number)=>{
   const clearance=top-edge-b
   const ink=interval(clearance,-5,56)
   rule?.(fixed(Math.max(ink,settle)))
   const v=Math.max(interval(clearance,0,68),settle)
   show(v)
   if(rule)lock(el,v<.56)
  }
 })
 let last=-1
 const read=()=>clamp((scrollY-start)/travel)
 function paint(){
  const p=read()
  if(p===last)return
  last=p
  const tag=p<=s?'baths':p<m?'compare':p<=n?'example':p<t?'prices':'rates'
  if(wrapper.dataset.phase!==tag)wrapper.dataset.phase=tag
  const q=clamp((p-s)/(m-s)),r=clamp((p-n)/(t-n))
  const edge=a*(1-interval(r,.015,.74)),settle=interval(r,.675,.76)
  const breadth=interval(q,0,.252)
  thickness(fixed(interval(q,.014,.15)))
  spread(fixed(breadth))
  for(const display of values)display(q)
  for(const show of names)show(interval(q,.27,.54))
  for(const move of carry)move(edge?'0 '+fixed(edge)+'px':'')
  for(const hide of captured)hide(edge)
  for(const picture of album)picture(edge,breadth)
  for(const show of printed)show(edge,settle)
  border(fixed(interval(edge,0,80)))
  ratesInk(fixed(interval(r,.68,.76)))
  lock(catalog,r>.665)
  lock(example,q<.53)
  lock(rates,r<.28)
 }
 paint()
 return {
  paint,read,
  at(node){
   const index=sections.findIndex(el=>el.contains(node))
   return index<0?null:start+travel*stops[index]
  },
  dispose(){
   for(const clear of reset)clear()
   for(const s of [...sections,...controls])s.inert=false
   delete wrapper.dataset.held;delete wrapper.dataset.phase
   delete wrapper.dataset.travel;delete wrapper.dataset.intervals;delete wrapper.dataset.stops
  }
 }
}
