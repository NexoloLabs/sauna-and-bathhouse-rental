import {sceneReady} from './ready'
type Track=(scroll:number)=>void
const bound=(n:number)=>Math.max(0,Math.min(1,n))
const ease=(n:number)=>n*n*(3-2*n)
const phase=(value:number,a:number,b:number)=>ease(bound((a-value)/(a-b)))
const q=(root:ParentNode,s:string)=>root.querySelector<HTMLElement>(s)!
const group=(root:ParentNode,s:string)=>Array.from(root.querySelectorAll<HTMLElement>(s))
const snap=(n:number)=>Math.abs(n)<.001?0:Math.round(n*1000)/1000

/* Preserve the layout box: local movement goes on a nested channel only.
   Build windows from the visible object, not the enclosing section. */
export function scenery(desktop:boolean,held:boolean){
 const H=window.visualViewport?.height||innerHeight
 const small=innerWidth<701
 const retired:Array<()=>void>=[]
 const tracks:Track[]=[]
 function assign(node:HTMLElement,key:string){
  let previous=''
  retired.push(()=>node.style.removeProperty(key))
  return (value:string)=>{
   if(value===previous)return
   if(value)node.style.setProperty(key,value)
   else node.style.removeProperty(key)
   previous=value
  }
 }
 function offset(node:HTMLElement,dx:number,dy:number){
  const set=assign(q(node,'.object'),'translate')
  return (p:number)=>set(p?snap(dx*p)+'px '+snap(dy*p)+'px':'')
 }
 function link(node:HTMLElement,begin:number,end:number,apply:(p:number)=>void,gate?:HTMLElement){
  // Intersection and responsive updates may run while the foreground is
  // sticky. Its current screen y is not its original document position.
  const stage=held?node.closest<HTMLElement>('.compare-stage'):null
  const lift=stage?stage.getBoundingClientRect().top-stage.parentElement!.getBoundingClientRect().top:0
  const flowParent=node.closest<HTMLElement>('#visit-steps')
  const drift=flowParent?flowParent.getBoundingClientRect().top-flowParent.parentElement!.getBoundingClientRect().top:0
  const floor=node.getBoundingClientRect().bottom+scrollY-lift-drift
  let before=-1
  tracks.push(y=>{
   if(gate&&!sceneReady(gate))return
   const raw=snap(phase(floor-y,begin,end))
   if(raw!==before){before=raw;apply(raw)}
  })
 }
 const yard=q(document,'.courtyard')
 const fire=q(yard,'.fire')
 const reach=Math.min(yard.clientWidth*.022,16)
 const chairL=offset(q(yard,'.left-chair'),reach,3)
 const chairR=offset(q(yard,'.right-chair'),-reach*.9,2.4)
 const fir=offset(q(yard,'.fir'),-reach*.47,-1)
 const hedge=offset(q(yard,'.shrub'),reach*.72,1.3)
 const warmth=assign(yard,'--ember')
 const air=assign(fire,'--draught'),flame=assign(fire,'--draft-height')
 link(fire,.948*H,.281*H,p=>{
  if(desktop){chairL(1-ease(bound(p*1.35)));chairR(1-ease(bound((p-.08)*1.33)))}
  fir(1-p);hedge(1-ease(bound(p*1.14)))
  const breath=Math.sin(Math.PI*p)
  air(p>0&&p<1?String(snap(Math.sin(5*Math.PI*p)*breath)):'')
  flame(p>0&&p<1?String(snap((.56+.44*Math.cos(9*Math.PI*p))*breath)):'')
  warmth(p>0&&p<1?String(snap(Math.sin(Math.PI*p)**1.35)):'')
 },yard)
 const facadeRoots=group(document,'.facade')
 for(const facade of facadeRoots){
  const building=q(facade,'.building')
  const near=offset(q(facade,'.edge'),facade.matches('.kamen')?9:-9,1)
  const tree=offset(q(facade,'.tree'),facade.matches('.lipa,.kamen')?-5:5,0)
  const aperture=assign(facade,'--aperture')
  const facing=assign(facade,'--peak')
  const heading=facade.closest('article')!
  const w=facade.clientWidth,delay=(heading.getBoundingClientRect().left/innerWidth)*.06
  const dist=held?Math.min(H*.25,Math.max(122,facade.clientHeight)):Math.min(.31*H,w*.7)
  const onset=H*(1.015-delay)
  // Incoming travel finishes before the comparison becomes sticky.
  link(building,onset,Math.max(held?H*.65:H*.42,onset-dist),p=>{
   // The reveal belongs to the whole print, not a crop through
   // just the floating building with its reflection cut away.
   aperture(p===1?'':snap((1-p)*(desktop?22:14))+'%')
   facing(p===1?'':snap((1-p)*(facade.matches('.lipa')?4:11))+'%')
   near(1-p);tree((1-p)*(1-p))
  },facade)
 }
 if(!held){
  for(const sign of group(document,'.example dl .icon')){
   const ink=assign(sign,'opacity')
   const skew=sign.getBoundingClientRect().left/innerWidth
   link(sign,H*(.96-.1*skew),H*(.74-.1*skew),p=>ink(p===1?'':String(snap(.51+.49*p))))
  }
  for(const row of group(document,'.rate')){
   const length=assign(row,'--course')
   link(q(row,'h3'),.93*H,.62*H,p=>length(p===1?'':String(snap(p))))
  }
 }
 const marks=group(document,'.step .joint')
 for(const mark of marks){
  const r=mark.getBoundingClientRect()
  if(!r.width)continue
  const line=mark.querySelector('path')!
  const size=line.getTotalLength()
  const off=assign(mark,'stroke-dashoffset')
  const dash=assign(mark,'stroke-dasharray')
  const skew=small?0:r.left/innerWidth
  link(mark,H*(.96-.26*skew),H*(.7-.23*skew),p=>{
   dash(p<1?String(size):'');off(p<1?String(snap(size*(1-p))):'')
  })
 }
 const steam=q(document,'.left .feature-room')
 const ladle=q(steam,'.bucket')
 const room=offset(q(steam,'.shell'),0,desktop?-7:-3.5)
 const roomZoom=assign(q(steam,'.shell .object'),'scale')
 const edge=assign(steam,'--shelf-edge')
 link(ladle,.967*H,.493*H,p=>{
  room(1-p)
  roomZoom(p<1?String(snap(1+(1-p)*(desktop?.064:.041))):'')
  if(!desktop)edge(p===1?'':snap((1-p)*9)+'%')
 },steam)
 const rinse=q(document,'.right .feature-room')
 const backing=offset(q(rinse,'.cover'),desktop?-8:-4,0)
 const scale=assign(q(rinse,'.cover .object'),'scale')
 link(rinse,.887*H,.49*H,p=>{
  backing(1-p)
  scale(p===1?'':String(1+snap((1-p)*.08)))
 },rinse)
 if(desktop){
  const last=q(document,'.reprise')
  const stone=offset(q(last,'.stones'),12,0)
  link(q(last,'.stones'),H*1.035,.752*H,p=>stone(1-p),last)
 }
 const show=()=>{const y=scrollY;for(const track of tracks)track(y)}
 return {show,dispose:()=>retired.forEach(fn=>fn())}
}
