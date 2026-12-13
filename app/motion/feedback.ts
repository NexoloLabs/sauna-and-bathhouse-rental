import {packing} from './packing'
const additions=new Set(['included-zones','highlight-list','bath-grid','conditions','evenings','rate-list','steps','all-areas','bag-items','review-pair','faq-rows','arrival','footer-main','footer-rooms','footer-visit'])
export function feedback(desktop:boolean){
 const stop=packing(desktop)
 const animations=new Map<Element,Animation>()
 const signal=new AbortController()
 function run(target:Element,keyframes:Keyframe[],duration:number){
  if(!target.isConnected||document.hidden||!target.animate)return
  animations.get(target)?.cancel()
  const animation=target.animate(keyframes,{duration,easing:'cubic-bezier(.15,.55,.18,1)'})
  animations.set(target,animation)
  animation.onfinish=animation.oncancel=()=>{if(animations.get(target)===animation)animations.delete(target)}
 }
 const unroll=(el:Element)=>run(el,[
  {clipPath:'inset(0 -5px '+(desktop?'34%':'16%')+' -5px)',opacity:.78},
  {clipPath:'inset(0 -5px 0 -5px)',opacity:1}
 ],desktop?180:125)
 const confirm=(el:Element)=>{
  if(el.matches('input[type=checkbox]')){
   run(el,[{transform:'scale(.82)'},{transform:'scale(1)'}],120)
  }else run(el,[{opacity:.77},{opacity:1}],160)
 }
 const events=new MutationObserver(changes=>{
  for(const r of changes){
   const el=r.target
   if(!(el instanceof HTMLElement))continue
   if(r.attributeName==='aria-pressed')confirm(el)
   else if(r.attributeName==='open'&&el instanceof HTMLDetailsElement&&el.open){
    for(const child of el.children)if(child.tagName!=='SUMMARY')unroll(child)
   }else if(additions.has(el.id)){
    for(const item of r.addedNodes)if(item instanceof Element)unroll(item)
   }else if(el.matches('.copy-area small')&&el.textContent)confirm(el)
  }
 })
 events.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','aria-pressed']})
 document.addEventListener('change',e=>{
  const field=e.target
  if(!(field instanceof HTMLElement))return
  if(field.matches('input[type=checkbox]'))confirm(field)
  const area=field.closest('#request-form,.card-inputs')?.querySelector('.conditions')
  if(area&&area.textContent&&field.matches('select,[id$="-guests"],[id$="-duration"],[id$="-date"],[id$="-time"]'))confirm(area)
 },{signal:signal.signal})
 return ()=>{signal.abort();stop();events.disconnect();for(const a of animations.values())a.cancel();animations.clear()}
}
