'use client'
import {useLayoutEffect,useRef,useState} from 'react'
import {Interior} from '../Art'
import {prepareView,profile} from './ready'

/* Never smudge one room into another. Keep the decoded outgoing view
   until the chosen one can occupy its own clipped, registered window. */
export function Frame({id,src,ordinal,onDisplay}:{id:string;src:string;ordinal:number;onDisplay:(value:number)=>void}){
 const wrap=useRef<HTMLDivElement>(null)
 const [prior,setPrior]=useState({id,src,ordinal})
 const moving=prior.id!==id
 useLayoutEffect(()=>{
  let stale=false
  const scene=wrap.current!.querySelector<HTMLElement>('.new-view .gallery-room')!
  let animation:Animation|undefined
  const settle=()=>{if(!stale)setPrior({id,src,ordinal})}
  const change=()=>{animation?.cancel();settle()}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  reduced.addEventListener('change',change)
  prepareView(scene).then(ok=>{
   if(stale)return
   onDisplay(ordinal)
   if(!moving)return
   const mode=profile()
   if(!ok||mode.reduced||!scene.animate||document.hidden){settle();return}
   const amount=mode.desktop?84:36
   const start=prior.ordinal<ordinal?'inset(0 0 0 '+amount+'%)':'inset(0 '+amount+'% 0 0)'
   animation=scene.animate([{clipPath:start},{clipPath:'inset(0)'}],{duration:mode.desktop?235:145,easing:'cubic-bezier(.2,.52,.24,1)'})
   animation.onfinish=settle
  })
  return ()=>{stale=true;animation?.cancel();reduced.removeEventListener('change',change)}
 },[id,src,ordinal,prior.ordinal,moving,onDisplay])
 return <div ref={wrap} className="window-frame" data-changing={moving||undefined}>
  {moving&&<div className="old-view" aria-hidden="true"><Interior src={prior.src}/></div>}
  <div className="new-view" key={id}><Interior src={src}/></div>
 </div>
}
