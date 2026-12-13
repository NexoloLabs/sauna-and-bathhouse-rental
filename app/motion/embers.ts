/* Autonomous, purely optical channel. No layout reads per frame, and no
   time simulation while the visitor is elsewhere. */
export function embers(){
 const hero=document.getElementById('hero')!
 const control=document.getElementById('light-switch')!
 const glass=hero.querySelector<SVGElement>('.window-light')!
 const preference=matchMedia('(prefers-reduced-motion: reduce)')
 const cancel=new AbortController()
 const signal=cancel.signal
 let exposed=false
 function apply(){
  const moving=exposed&&!preference.matches&&!document.hidden&&!document.querySelector('dialog[open]')&&
   control.getAttribute('aria-pressed')!=='true'
  if(moving!==glass.hasAttribute('data-alive'))glass.toggleAttribute('data-alive',moving)
 }
 const view=new IntersectionObserver(rows=>{
  for(const entry of rows)exposed=entry.isIntersecting&&entry.intersectionRatio>.02
  apply()
 },{threshold:[0,.02]})
 // The house stays measurable even when the decorative SVG is switched
 // off by a preference change. Resuming must not depend on a scroll.
 view.observe(glass.parentElement!)
 preference.addEventListener('change',apply,{signal})
 const popup=new MutationObserver(apply)
 popup.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open'],childList:true})
 control.addEventListener('click',()=>{
  const pause=control.getAttribute('aria-pressed')!=='true'
  control.setAttribute('aria-pressed',String(pause))
  control.title=pause?'Продолжить световые переливы':'Остановить световые переливы'
  apply()
 },{signal})
 document.addEventListener('visibilitychange',apply,{signal})
 window.addEventListener('pagehide',()=>glass.removeAttribute('data-alive'),{signal})
 window.addEventListener('pageshow',apply,{signal})
 return ()=>{cancel.abort();view.disconnect();popup.disconnect();glass.removeAttribute('data-alive')}
}
