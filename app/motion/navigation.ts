/* One cancellable controller for actual links and the existing in-page
   actions. Dialog history entries belong to store.ts, not to this module. */
import {profile} from './ready'
export function navigation(hold:(node:HTMLElement)=>number|null){
 const ac=new AbortController()
 const signal=ac.signal
 let frame=0,lastHash=location.hash
 let intended:HTMLElement|null=null
 const stop=()=>{cancelAnimationFrame(frame);frame=0;intended=null}
 const destination=(node:HTMLElement)=>Math.max(0,Math.min(
  document.documentElement.scrollHeight-innerHeight,
  hold(node)??(node.getBoundingClientRect().top+scrollY-14)))
 function focus(node:HTMLElement){
  if(node.closest('[inert]'))return
  if(!node.hasAttribute('tabindex')&&!node.matches('input,button,select,a,textarea'))node.setAttribute('tabindex','-1')
  node.focus({preventScroll:true})
 }
 function go(node:HTMLElement,instant=false,moveFocus=true){
  stop()
  if(node instanceof HTMLDetailsElement)node.open=true
  intended=node
  const from=scrollY,begin=performance.now()
  const motion=profile()
  const duration=instant||motion.reduced?0:Math.min(motion.desktop?610:455,180+Math.sqrt(Math.abs(destination(node)-from))*6)
  function step(now:number){
   const t=duration?Math.min(1,Math.max(0,(now-begin)/duration)):1
   const y=destination(node)
   const amount=t*t*(3-2*t)
   scrollTo(0,Math.round(from+(y-from)*amount))
   if(t<1)frame=requestAnimationFrame(step)
   else frame=requestAnimationFrame(()=>{if(moveFocus)focus(node);stop()})
  }
  if(duration)frame=requestAnimationFrame(step)
  else step(begin)
 }
 const lookup=()=>location.hash?document.getElementById(decodeURIComponentSafe(location.hash.slice(1))):null
 const historyJump=()=>{
  if(document.querySelector('dialog[open]')||location.hash===lastHash)return
  lastHash=location.hash
  const el=lookup()
  // The browser may apply its fragment scroll *after* popstate. Resolve
  // the actual readable hold in the next frame, still cancellable by input.
  stop()
  if(el)frame=requestAnimationFrame(()=>go(el,true,true))
 }
 window.addEventListener('popstate',historyJump,{signal})
 window.addEventListener('hashchange',historyJump,{signal})
 window.addEventListener('wheel',stop,{signal,passive:true})
 window.addEventListener('touchstart',stop,{signal,passive:true})
 window.addEventListener('pointerdown',stop,{signal,passive:true})
 window.addEventListener('keydown',e=>{if(['Tab',' ','Escape','PageUp','PageDown','ArrowUp','ArrowDown','Home','End'].includes(e.key))stop()},{signal})
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return
  const a=e.target instanceof Element?e.target.closest<HTMLAnchorElement>('a[href^="#"]'):null
  if(!a||a.hasAttribute('download')||a.closest('dialog'))return
  const target=document.getElementById(decodeURIComponentSafe(a.hash.slice(1)))
  if(!target)return
  e.preventDefault()
  if(a.hash!==location.hash)history.pushState(null,'',a.hash)
  lastHash=location.hash
  go(target)
 },{signal})
 document.addEventListener('stay:navigate',e=>{
  const item=(e as CustomEvent<HTMLElement>).detail
  if(!item||!item.isConnected)return
  e.preventDefault()
  go(item)
 },{signal})
 const hash=()=>{const el=lookup();if(el&&!intended)go(el,true,false)}
 return {hash,focus,stop,busy:()=>Boolean(intended),dispose:()=>{ac.abort();stop()}}
}
function decodeURIComponentSafe(s:string){try{return decodeURIComponent(s)}catch{return s}}
