/* Scene geometry only. Copy, labels, prices, form fields and actions are
   not scroll animation targets. The decorative surfaces below carry the
   handoffs; the score is pure in scrollY and has no independent ticker. */
type Track={start:number;end:number;el:HTMLElement;last:number;exit:boolean;role:string}
const curve=(p:number)=>{const a=Math.min(1,Math.max(0,p));return a*a*(3-2*a)}
const round=(p:number)=>Math.round(p*1000)/1000

// Each action has a specific carrier, a visible point of arrival and a
// measured reading stop. Only the landscape and foreground have exits.
const score=[
 ['distant','.forest :is(.sky,.valley,.ridge,.stone) .object',.05,.44],
 ['near','.forest :is(.spruce,.stand,.pine,.boulder,.brush) .object',.23,.66],
 ['mist','.forest .mist',.07,.52],
 ['court','.courtyard',.01,.31],['depth','.courtyard .cover,.facade .cover,.facade .far',.02,.37],
 ['highlight','.highlight',.015,.15],
 ['example','.example',.02,.21],
 ['step','.step',.018,.17],
 ['heat','.left .feature-room',.04,.41],['water','.right .feature-room',.12,.42],
 ['return','.reprise .cover',.035,.33],
 ['review','#review-pair figure:nth-child(even)',.05,.28],
 ['bar','.ruled,#faq-rows details+details',.014,.24],
 ['ending','#visit-request,#site-footer',.02,.2],
 ['contact','#contacts',.05,.32]
] as const
function compile(held:boolean,height:number,sticky:HTMLElement,correction:number){
 const tracks:Track[]=[]
 const max=Math.max(0,document.documentElement.scrollHeight-innerHeight)
 for(const [role,selector,begin,end] of score){
  const exit=['distant','near','mist'].includes(role)
  for(const el of document.querySelectorAll<HTMLElement>(selector)){
   if(held&&el.closest('.compare-stage'))continue
   const r=el.getBoundingClientRect()
   if(!r.width||!r.height)continue
   const top=r.top+scrollY-(sticky.contains(el)?correction:0)
   let lead=role==='step'&&innerWidth>700?r.left/innerWidth*.15:0
   if(role==='highlight')lead=Math.min(.09,r.height/height*.28)
   const start=exit?begin*height:Math.max(0,top-height+(begin+lead)*height)
   const finish=exit?end*height:Math.min(max,top-height+(end+lead)*height+Math.min(r.height,height*.6)*.16)
   if(finish<=start)continue
   tracks.push({role,el,start,end:finish,exit,last:NaN})
  }
 }
 for(const t of tracks)t.el.dataset.flow=t.role
 return tracks
}
export function passage(){
 const stage=document.querySelector<HTMLElement>('.preparation')!
 const steps=document.getElementById('visit-steps')!
 const photos=stage.querySelector<HTMLElement>('.features')!
 let tracks:Track[]=[]
 let hold=false,ledge=0,start=0,dist=0,last=-1,stageY=0
 function paint(){
  const y=scrollY
  if(hold){
   const f=round(curve((y-start)/dist))
   if(f!==last){
    last=f
    stage.style.setProperty('--cover',String(f))
   }
  }
  for(const t of tracks){
   const progress=curve((y-t.start)/(t.end-t.start))
   const amount=round(t.exit?progress:1-progress)
   if(t.last===amount)continue
   t.last=amount
   if(amount)t.el.style.setProperty('--pass',String(amount))
   else t.el.style.removeProperty('--pass')
  }
 }
 function at(target:HTMLElement){
  if(!hold||!steps.contains(target))return null
  return stageY-ledge
 }
 function dispose(){
  for(const t of tracks){
   t.el.style.removeProperty('--pass')
   t.el.removeAttribute('data-flow')
  }
  tracks=[];hold=false;last=-1
  stage.removeAttribute('data-takeover')
  stage.style.removeProperty('--cover')
  stage.style.removeProperty('--ledge')
 }
 function measure(desktop:boolean,held:boolean,reduced:boolean,readMode:boolean){
  dispose()
  if(reduced)return
  const h=Math.min(innerHeight,window.visualViewport?.height||innerHeight)
  const intro=steps.offsetHeight,pair=photos.offsetHeight
  const headroom=h-intro
  if(desktop&&!readMode&&h>=680&&headroom>Math.max(150,h*.32)&&pair>=intro+16&&
   pair<h-40&&CSS.supports('position','sticky')&&!stage.querySelector('.fold-row')&&
   !steps.querySelector('button,a,input,select,textarea,summary')){
   stageY=stage.getBoundingClientRect().top+scrollY
   ledge=Math.round(Math.max(28,Math.min(headroom*.15,intro*.22,84)))
   start=stageY-ledge
   dist=intro
   hold=true
   stage.dataset.takeover='photos'
   stage.style.setProperty('--ledge',ledge+'px')
  }
  const drift=hold?steps.getBoundingClientRect().top+scrollY-stageY:0
  tracks=compile(held,h,steps,drift)
  paint()
 }
 return {measure,paint,dispose,at}
}
