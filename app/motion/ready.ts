/* The readiness list describes the current viewport, not a fictional clock. */
type Phase='pending'|'loading'|'decoded_or_ready'|'fallback_ready'|'failed'
declare global { interface Window {
 entryLimit?:number
 entryDecoded?:WeakMap<HTMLImageElement,{src:string;ready:Promise<boolean>}>
} }
export const root=()=>document.documentElement
export function profile(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const mouse=matchMedia('(min-width:1121px) and (hover:hover) and (pointer:fine)').matches
 const phone=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||
   (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 return {reduced,desktop:mouse&&!phone&&!reduced}
}
function budget<T>(request:Promise<T>,limit=6500):Promise<T>{
 let handle:number
 const timeout=new Promise<never>((_,fail)=>{handle=window.setTimeout(()=>fail(new Error('timeout')),limit)})
 return Promise.race([request,timeout]).finally(()=>clearTimeout(handle))
}
export async function decodeImage(im:HTMLImageElement){
 if(im.loading==='lazy')im.loading='eager'
 for(let n=0;n<2;n++){
  const initial=im.currentSrc||im.src
  try{
   if(im.decode)await budget(im.decode())
   else if(!im.complete)await budget(new Promise<void>((ok,fail)=>{
    im.addEventListener('load',()=>ok(),{once:true})
    im.addEventListener('error',()=>fail(Error('image')),{once:true})
   }))
   if(im.complete&&im.naturalWidth&&im.currentSrc===initial)return true
  }catch{
   if(n===0&&im.complete&&!im.naturalWidth&&im.isConnected){
    // One retry on the same origin; keep the browser's responsive choice.
    im.src=im.src
   }else return false
  }
  if(!im.isConnected)return false
 }
 return false
}
export function sceneReady(scene:HTMLElement){return scene.dataset.view==='decoded_or_ready'}
export async function prepareView(scene:HTMLElement){
 const epoch=(Number(scene.dataset.decode)||0)+1
 scene.dataset.decode=String(epoch)
 if(!sceneReady(scene))scene.dataset.view='loading'
 const images=Array.from(scene.querySelectorAll('img'))
 const ready=await Promise.all(images.map(decodeImage))
 if(!scene.isConnected||Number(scene.dataset.decode)!==epoch)return false
 images.forEach((im,i)=>{
  const layer=im.closest<HTMLElement>('[data-plane]')
  if(!layer)return
  layer.dataset.view=ready[i]?'decoded_or_ready':'fallback_ready'
  if(layer.parentElement?.matches('.fire')){
   layer.toggleAttribute('data-flame',ready[i])
   if(ready[i])layer.style.setProperty('--flame','url("'+im.currentSrc+'")')
   else layer.style.removeProperty('--flame')
  }
  if(ready[i]&&layer.parentElement?.matches('.left-chair,.right-chair')){
   layer.style.setProperty('--rim','url("'+im.currentSrc+'")')
  }
 })
 const ok=ready.every(Boolean)
 scene.dataset.view=ok?'decoded_or_ready':'fallback_ready'
 return ok
}
/* Only visible lower scenes participate in the first-frame barrier. Older
   currentSrc results cannot unlock a later mobile/desktop composition. */
export function prepareArrival(activate:(intro:boolean)=>void){
 // A hydrated application owns its own per-asset deadlines. The SSR
 // watchdog is only for a missing bundle, never for a stalled hero asset.
 clearTimeout(window.entryLimit)
 const d=root(),cover=document.getElementById('airlock')!
 const status=cover.querySelector('.waiting')!
 let disposed=false,revision=0,done=false,frame=0
 const allowIntro=d.dataset.arrival==='preparing'&&!location.hash&&!scrollY
 const nav=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined
 const retry=cover.querySelector('button')!
 const fallback=cover.querySelector<HTMLButtonElement>('.continue')!
 const proceed=()=>{
  if(d.dataset.arrival!=='failed'||disposed)return
  d.dataset.arrivalResult='fallback_ready'
  try{activate(false)}finally{
   delete d.dataset.arrival
   performance.mark('offer-available')
   document.getElementById('choose-bath')?.focus({preventScroll:true})
  }
 }
 fallback.addEventListener('click',proceed)
 const reload=()=>location.reload()
 retry.addEventListener('click',reload)
 const adjust=()=>{if(!done){revision++;cancelAnimationFrame(frame);frame=requestAnimationFrame(prepare)}}
 const stop=()=>{window.removeEventListener('resize',adjust);cancelAnimationFrame(frame);clearTimeout(window.entryLimit)}
 async function prepare(){
  const rev=++revision
  const head=document.getElementById('hero')!
  const images=Array.from(head.querySelectorAll('img'))
  const entrySources=images.map(img=>img.currentSrc||img.src)
  const tasks=new Map<string,Phase>()
  const jobs=new Map<string,()=>Promise<boolean>>()
  const prepared=window.entryDecoded
  delete window.entryDecoded
  images.forEach((im,i)=>jobs.set('image:'+(im.closest<HTMLElement>('[data-plane]')?.dataset.plane??i),async()=>{
   const candidate=prepared?.get(im)
   if(candidate?.src===entrySources[i]&&await budget(candidate.ready)&&im.complete&&im.naturalWidth&&im.currentSrc===candidate.src)return true
   return decodeImage(im)
  }))
  const styles=getComputedStyle(d)
  for(const [role,weights] of Object.entries({display:[400,500],body:[400,500,600]})){
   const font=styles.getPropertyValue('--'+role)
   for(const weight of weights){
    jobs.set(role+weight,async()=>{
     const face=weight+' 18px '+font
     const sample='КОВШ Большой зал · 0123456789 ₽ м² ABC'
     const loaded=await budget(document.fonts.load(face,sample))
     return loaded.length>0&&loaded.every(f=>f.status==='loaded')&&document.fonts.check(face,sample)
    })
   }
  }
  for(const scene of document.querySelectorAll<HTMLElement>('.scene:not(.forest)')){
   const rect=scene.getBoundingClientRect()
   if(rect.bottom>0&&rect.top<innerHeight)jobs.set('view:'+scene.dataset.scene,async()=>await prepareView(scene)||scene.dataset.view==='fallback_ready')
  }
  jobs.set('layout',async()=>{await budget(document.fonts.ready);return head.clientHeight>0&&!!document.querySelector('#choose-bath')})
  jobs.set('runtime',async()=>!!document.getElementById('request-form')&&!!document.getElementById('visit-types'))
  jobs.forEach((_,id)=>tasks.set(id,'pending'))
  const update=()=>{
   if(disposed||rev!==revision)return
   const complete=[...tasks.values()].filter(s=>s==='decoded_or_ready'||s==='fallback_ready').length
   cover.dataset.tasks=String(tasks.size)
   cover.dataset.finished=String(complete)
   cover.style.setProperty('--read',complete/tasks.size*100+'%')
  }
  update()
  await Promise.all([...jobs].map(async([id,task])=>{
   tasks.set(id,'loading')
   try{tasks.set(id,await task()?'decoded_or_ready':'failed')}catch{tasks.set(id,'failed')}
   update()
  }))
  if(disposed||rev!==revision||done)return
  if(images.some((img,i)=>img.currentSrc&&img.currentSrc!==entrySources[i])){adjust();return}
  done=true;stop()
  const failed=[...tasks].filter(([,v])=>v==='failed').map(([id])=>id)
  const gate=d.dataset.arrival==='preparing'
  status.setAttribute('aria-busy','false')
  if(failed.length&&gate){
   cover.dataset.failures=failed.join(' ')
   d.dataset.arrival='failed'
   d.dataset.arrivalResult='failed'
   retry.focus({preventScroll:true})
   return
  }
  const warm=nav?.type==='reload'||!entrySources.some(src=>
    (performance.getEntriesByName(src)[0] as PerformanceResourceTiming|undefined)?.transferSize)
  const intro=allowIntro&&gate&&!warm&&!location.hash&&scrollY<2&&!document.hidden
  try{activate(intro)}finally{
   delete d.dataset.arrival
   d.dataset.arrivalResult=failed.length?'fallback_ready':'decoded_or_ready'
   performance.mark('offer-available')
  }
 }
 window.addEventListener('resize',adjust,{passive:true})
 prepare()
 return ()=>{disposed=true;revision++;stop();fallback.removeEventListener('click',proceed);retry.removeEventListener('click',reload);delete d.dataset.arrival}
}

export function prepareLower(refresh:()=>void){
 let closed=false
 const complete=new Set<HTMLElement>()
 const mark=(scene:HTMLElement)=>{
  complete.add(scene)
  prepareView(scene).then(()=>{if(!closed)refresh()})
 }
 const near=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
   near.unobserve(e.target);mark(e.target as HTMLElement)
  }
 },{rootMargin:'110% 0px'})
 const watch=()=>{
  for(const scene of document.querySelectorAll<HTMLElement>('.scene:not(.forest,.gallery-room)')){
   if(!complete.has(scene))near.observe(scene)
  }
  for(const scene of complete)if(!scene.isConnected)complete.delete(scene)
 }
 watch()
 const changed=new MutationObserver(records=>{
  if(records.some(r=>Array.from(r.addedNodes).some(n=>n instanceof Element&&n.querySelector('.scene'))))watch()
 })
 changed.observe(document.querySelector('main')!,{subtree:true,childList:true})
 const source=(e:Event)=>{
  const target=e.target
  if(!(target instanceof HTMLImageElement))return
  const scene=target.closest<HTMLElement>('.scene:not(.forest,.gallery-room)')
  if(scene&&complete.has(scene)&&sceneReady(scene))mark(scene)
 }
 document.addEventListener('load',source,true)
 return ()=>{closed=true;changed.disconnect();near.disconnect();complete.clear();document.removeEventListener('load',source,true)}
}
