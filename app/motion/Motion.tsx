'use client'

import {useEffect} from 'react'
import {prepareArrival,prepareLower,profile,root,sceneReady} from './ready'
import {camera,openForest} from './forest'
import {scenery} from './land'
import {feedback} from './feedback'
import {embers} from './embers'
import {passage} from './passage'
import {navigation} from './navigation'
import type {Held} from './pin'

function run(intro:boolean){
 if(!window.ResizeObserver||!window.IntersectionObserver||!Element.prototype.animate)return ()=>{}
 const d=root()
 const host=document.getElementById('comparison')!
 const button=host.querySelector<HTMLButtonElement>('.read-inline')!
 const parts=Array.from(host.querySelectorAll<HTMLElement>('.compare-stage > section'))
 const ac=new AbortController(),signal=ac.signal
 const listen={signal,passive:true}
 let stopped=false,readMode=false,tapFirst=false,signature='',mode=''
 let updating=0,paint=0
 let local:ReturnType<typeof scenery>|undefined,held:Held|undefined
 let stopCamera:(()=>void)|undefined,stopFeedback:(()=>void)|undefined
 let attach:typeof import('./pin').attach|undefined
 let fetching=false,failed=false
 const stopLight=embers()
 const readingPath=passage()
 const nav=navigation(target=>held?.at(target)??readingPath.at(target))
 const cut=intro&&!profile().reduced?openForest(profile().desktop):()=>{}
 const frame=()=>{
  paint=0
  if(!document.hidden){held?.paint();readingPath.paint()}
  if(!document.hidden&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches('#request-form :is(textarea,input,select)'))local?.show()
 }
 const scroll=()=>{if(!paint&&local)paint=requestAnimationFrame(frame)}
 function refresh(){if(!stopped&&!updating)updating=requestAnimationFrame(sync)}
 function sync(){
  updating=0
  if(stopped)return
  const {desktop,reduced}=profile()
  const wide=desktop&&!tapFirst
  const density=reduced?'still':wide?'wide':'local'
  if(mode!==density){
   if(mode){cut();nav.stop()}
   mode=density
   stopCamera?.();stopFeedback?.()
   delete d.dataset.mouse;d.dataset.motion=mode
   document.removeEventListener('pointerover',mouse)
   if(wide)document.addEventListener('pointerover',mouse,listen)
   stopCamera=wide?camera():undefined
   stopFeedback=reduced?undefined:feedback(wide)
  }
  const heights=parts.map(node=>node.offsetHeight)
  const maxH=Math.max(heights[0],heights[2])+heights[1]
  const height=Math.min(innerHeight,window.visualViewport?.height||innerHeight)
  const fits=height>=680&&height>maxH+30&&
   !!host.querySelector('.bath-card')&&!!host.querySelector('.example')&&!!host.querySelector('.rate')
  const allowed=wide&&'inert' in HTMLElement.prototype&&CSS.supports('position','sticky')&&!readMode&&fits&&!host.querySelector('.fold-row')&&!failed
  const available=allowed&&[...host.querySelectorAll<HTMLElement>('.facade')].every(sceneReady)
  const sig=[available,mode,host.querySelectorAll('.bath-card,.rate,.example').length,innerWidth,innerHeight,Math.round(height),...heights,Math.round(host.getBoundingClientRect().top+scrollY)].join(':')
  if(available&&!attach&&!fetching){
   fetching=true
   import('./pin').then(m=>{attach=m.attach;refresh()}).catch(()=>{
    failed=true;host.dataset.runtime='fallback_ready';refresh()
   })
  }
  local?.dispose()
  local=undefined
  if(signature!==sig||Boolean(held)!==Boolean(available&&attach)){
   const box=host.getBoundingClientRect(),inside=box.top<(held?91:1)&&box.bottom>0
   const oldBottom=box.bottom
   const focused=document.activeElement
   let reading=parts.find(p=>p.contains(focused))
   if(!reading&&inside){
    if(held)reading=parts[host.dataset.phase==='example'?1:held.read()<.52?0:2]
    else reading=parts.find(s=>s.getBoundingClientRect().bottom>height*.26)
   }
   const direct=location.hash&&document.getElementById(location.hash.slice(1))
   if(!held&&direct&&host.contains(direct)&&Math.abs(direct.getBoundingClientRect().top)<45)reading=direct
   const wasHeld=!!held
   held?.dispose();held=undefined
   if(available&&attach){
    try{
     held=attach(host)
     host.dataset.runtime='decoded_or_ready'
    }catch{
     failed=true;host.dataset.runtime='fallback_ready'
     delete host.dataset.held
     for(const part of parts)part.inert=false
    }
   }
   signature=sig
   if(!nav.busy()&&(wasHeld||held)){
    if(oldBottom<=0)scrollBy(0,host.getBoundingClientRect().bottom-oldBottom)
    else if(reading&&inside)scrollTo(0,held?.at(reading)??(reading.getBoundingClientRect().top+scrollY-14))
    else if(direct&&host.contains(direct)&&reading===direct)nav.hash()
   }
  }
  readingPath.measure(wide,!!held,reduced,readMode)
  if(!reduced){local=scenery(wide,!!held);local.show()}
  held?.paint()
 }
 function reading(){
  const target=parts[host.dataset.phase==='example'?1:host.dataset.phase==='rates'?2:0]
  readMode=true;nav.stop();sync()
  nav.focus(target)
  target.scrollIntoView({block:'start'})
 }
 button.addEventListener('click',reading,{signal})
 const size=new ResizeObserver(refresh)
 for(const node of [...parts,...document.querySelectorAll('main,main>section,.feature,.step,.about-grid')])size.observe(node)
 // An image in its reserved box changes pixels, not geometry. Redraw it
 // without reconstructing the score for the whole page. Only the arrival
 // (or loss) of the last required facade can change sticky eligibility;
 // actual resizes, DOM changes and the import already have their own sync.
 const stopLower=prepareLower(()=>{
  const eligible=mode==='wide'&&!readMode&&!failed&&!fetching&&!host.querySelector('.fold-row')
  if(eligible&&Boolean(held)!==[...host.querySelectorAll<HTMLElement>('.facade')].every(sceneReady))refresh()
  else scroll()
 })
 for(const query of ['(prefers-reduced-motion: reduce)','(hover:hover) and (pointer:fine)','(min-width:1121px)']){
  matchMedia(query).addEventListener('change',refresh,{signal})
 }
 document.addEventListener('pointerdown',e=>{
  const tap=e.pointerType!=='mouse'
  if(tap!==tapFirst){tapFirst=tap;refresh()}
  if(tap)delete d.dataset.mouse
  else if(mode==='wide')d.dataset.mouse='true'
 },listen)
 function mouse(e:PointerEvent){if(mode==='wide'&&e.pointerType==='mouse'&&!d.dataset.mouse)d.dataset.mouse='true'}
 document.addEventListener('pointermove',e=>{
  if(tapFirst&&e.pointerType==='mouse'&&profile().desktop){
   tapFirst=false;refresh();requestAnimationFrame(()=>{if(!stopped)mouse(e)})
  }
 },listen)
 window.addEventListener('scroll',scroll,listen)
 document.addEventListener('scroll',e=>{if(e.target instanceof HTMLDialogElement)scroll()}, {...listen,capture:true})
 document.addEventListener('focusin',scroll,listen)
 const content=new MutationObserver(records=>{
  if(records.some(e=>e.type==='attributes'||[...e.addedNodes,...e.removedNodes].some(n=>
   n instanceof Element&&(e.target!==document.body||n instanceof HTMLDialogElement))))refresh()
 })
 content.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']})
 window.addEventListener('resize',refresh,listen)
 window.visualViewport?.addEventListener('resize',refresh,listen)
 window.addEventListener('pageshow',refresh,listen)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){nav.stop();cut()}else refresh()
 },listen)
 for(const event of ['scroll','pointerdown','keydown','blur'])window.addEventListener(event,cut,{...listen,once:true})
 document.fonts.addEventListener('loadingdone',refresh,{signal})
 document.addEventListener('focusout',scroll,listen)
 document.addEventListener('close',scroll,{...listen,capture:true})
 sync()
 if(location.hash)nav.hash()
 return ()=>{
  stopped=true;ac.abort();cut();stopLower();size.disconnect();nav.dispose()
  stopLight();content.disconnect();readingPath.dispose()
  cancelAnimationFrame(updating);cancelAnimationFrame(paint)
  stopFeedback?.();stopCamera?.();local?.dispose();held?.dispose()
  delete d.dataset.motion;delete d.dataset.mouse
 }
}

export function Motion(){
 useEffect(()=>{
  let cleanup:(()=>void)|undefined
  const dispose=prepareArrival(intro=>{cleanup=run(intro)})
  return ()=>{dispose();cleanup?.()}
 },[])
 return null
}
