/* Reading windows are measured on untransformed elements. The page and
   the open native sheet are two independent scroll spaces. */
type StyleNode = HTMLElement | SVGElement
type Track = {
 el:StyleNode, start:number, settle:number, leave:number, end:number,
 last:number, lock:HTMLElement|null, role:string
}
const clamp=(p:number)=>Math.min(1,Math.max(0,p))
const curve=(v:number)=>{const a=clamp(v);return a*a*(3-2*a)}
const round=(p:number)=>Math.round(p*1000)/1000

// Use each actual text block, optical plane and artwork. A count change
// creates fresh targets from the same semantic family, never an index list.
const score:Record<string,string>={
 'room-light':'.gallery-room .shell,.reprise .cover',
 'forest':'.forest :is(.sky,.valley,.ridge,.stone) .object',
 'canopy':'.forest :is(.spruce,.stand,.pine,.boulder,.brush) .object',
 'letter':'.forest .poster .object',
 'mist':'.forest .mist',
 'sill':'.hero-house,.back-house,.edge-house,.feature-room .stove,.room :is(.sofa,.bed,.lipa-table,.kamen-table)',
 'hero-ink':'#hero-heading .object,.hero-copy p,.demo-caption,.occasion :is(strong,small)',
 'brand':'.brand .object',
 'etch':'.occasion .etching,.highlight .icon,.step>.icon:not(.joint),.ticks .icon,.example dl>div>svg,.demo-caption .icon',
 'notice':'.note,.bath-card>small,.example small,.room-price small,#room-gallery>small,.sent,.final-fields small,details small',
 'cap':'.title .cap,.sheet-head .cap,#all-occasions .cap',
 'heading':'h2:not(.sr),.more-about h3',
 'prose':'.about-intro p,.feature-copy>p,.room-info>p,.room-price p,.message-sheet p,.request-intro p,.tail,#arrival p,#demo-notes p,details p,details pre',
 'tick':'.ticks>span',
 'highlight':'.highlight>div',
 'left-print':'.courtyard,.left .feature-room',
 'right-print':'.right .feature-room',
 'glade':'.courtyard .cover,.facade .cover,.facade .far',
 'facade':'.facade',
 'price':'.card-price,.rate .fee,.room-price>strong',
 'name':'.room-name,.rate h3,.step strong',
 'details':'.capacity,.rate .term,.step p,.example dt,.numbers dt',
 'measure':'.example dd,.numbers dd',
 'stripe':'.example',
 'order':'.step .order',
 'step':'.step',
 'shelf':'.feature-room .bucket,.gallery-room .stove,.gallery-room .bucket',
 'statement':'#review-pair blockquote',
 'source':'#review-pair figcaption',
 'question':'summary',
 'field':'.fields>label,.final-fields label,.message-sheet label,.conditions p',
 'action':'.pill,.fold-row button,.occasion,.channels button,.selected-questions>*,.links,.under,.more-nav,.menu-trigger,#main-nav a,#mobile-menu nav a,#all-occasions button,.circle,.close,#site-footer a:not(.brand),#site-footer button',
 'bar':'.ruled,#contacts,#site-footer,#visit-request,#faq-rows details+details',
 'footer-head':'#site-footer strong',
 'print':'#room-gallery figcaption>span',
}
const selectors=Object.entries(score)
const range:Record<string,[number,number]>={
 heading:[.31,.15],cap:[.20,.12],prose:[.235,.11],measure:[.215,.13],
 'left-print':[.44,.24],'right-print':[.37,.19],sill:[.42,.27],glade:[.46,.28],
 'room-light':[.48,.21],facade:[.37,.2],statement:[.33,.16],step:[.27,.1],
 stripe:[.38,.19],bar:[.3,.09],etch:[.24,.15],action:[.205,.09],notice:[.16,.09],
 forest:[.3,.35],canopy:[.3,.4],letter:[.25,.25],mist:[.4,.51],
 'hero-ink':[.28,.21],order:[.24,.15],field:[.22,.11]
}

function compile(root:Document|HTMLDialogElement,desktop:boolean,held:boolean){
 const sheet=root instanceof HTMLDialogElement
 const rect=sheet?root.getBoundingClientRect():null
 const H=sheet?root.clientHeight:Math.min(innerHeight,window.visualViewport?.height||innerHeight)
 const max=Math.max(0,sheet?root.scrollHeight-root.clientHeight:document.documentElement.scrollHeight-innerHeight)
 const shift=sheet?root.scrollTop-rect!.top:scrollY
 const tracks:Track[]=[]
 const taken=new Set<Element>()
 const stage=document.querySelector<HTMLElement>('.preparation')!
 const steps=document.getElementById('visit-steps')!
 const startY=stage.getBoundingClientRect().top+scrollY
 const holdFix=steps.getBoundingClientRect().top+scrollY-startY
 for(const [role,selector] of selectors){
  const [approach,release]=range[role]||[.25,.13]
  for(const el of root.querySelectorAll<StyleNode>(selector)){
   if(taken.has(el)||(!sheet&&el.closest('dialog'))||(held&&el.closest('.compare-stage')))continue
   const box=el.getBoundingClientRect()
   if(!box.width||!box.height)continue
   taken.add(el)
   const top=box.top+shift-(steps.contains(el)?holdFix:0)
   const opening=!!el.closest('#hero')
   const fraction=Math.min(.96,Math.max(0,box.left/innerWidth))
   const size=Math.min(box.height,H*.59)
   // Stagger the real leads, icons and copy in reading order. At the end
   // of a scrollport keep the very last line readable at the actual limit.
   const advance=role==='step'||role==='etch'||role==='order'?fraction*.095:fraction*.044
   const edge=top-H+Math.min(size*.31,H*(.013+advance))
   const runway=H*approach*(desktop?1:.86)+size*.11+advance*H
   const start=opening?-2:Math.max(0,edge)
   const settle=opening?-1:Math.min(max,edge+runway)
   const leave=opening?Math.max(0,top-H*release-size*.11):top-H*release-size*.11
   const end=opening?Math.max(32,top+size*.54):top+size*.54
   const lock=el.closest<HTMLElement>('label,summary,.adding,.occasion,.pill,.channels,.fold-row,.see,.header-cta')
   tracks.push({el,start,settle,leave,end,last:NaN,lock,role})
  }
 }
 // Attribute writes run after the entire read batch.
 for(const t of tracks)t.el.setAttribute('data-flow',t.role)
 return tracks
}
function place(tracks:Track[],y:number,focused:Element|null){
 let owner:Element|null=null
 if(focused)owner=focused.closest('label,summary,.adding,.occasion,.pill,.channels,.fold-row,.see,.header-cta')
 for(const t of tracks){
  let p=0
  if(t.lock!==owner||!owner){
   if(t.settle>t.start&&y<t.settle)p=1-curve((y-t.start)/(t.settle-t.start))
   else if(y>t.leave&&t.leave>t.settle)p=-curve((y-t.leave)/(t.end-t.leave))
  }
  p=round(p)
  if(t.last!==p){
   t.last=p
   if(p)t.el.style.setProperty('--pass',String(p))
   else t.el.style.removeProperty('--pass')
  }
 }
}
function clear(tracks:Track[]){
 for(const t of tracks){
  t.el.style.removeProperty('--pass')
  t.el.removeAttribute('data-flow')
 }
}
export function passage(){
 const stage=document.querySelector<HTMLElement>('.preparation')!
 const steps=document.getElementById('visit-steps')!
 const photos=stage.querySelector<HTMLElement>('.features')!
 let page:Track[]=[],sheet:Track[]=[]
 let modal:HTMLDialogElement|null=null
 let hold=false,ledge=0
 let opened:HTMLDialogElement|null=null
 const introduction=new Set<Animation>()
 // An unscrollable sheet is also an authored state. Animate its visible
 // clusters on arrival once, never on a field edit or an ordinary resize.
 function greet(){
  if(opened===modal)return
  opened=modal
  for(const a of introduction)a.cancel()
  introduction.clear()
  if(!modal||document.hidden)return
  const screen=modal.getBoundingClientRect()
  const visible=sheet.filter(t=>{const box=t.el.getBoundingClientRect();return box.top<screen.bottom&&box.bottom>screen.top})
  for(const t of visible){
   if(t.el.matches('.close,input,select,textarea,.sheet-head *')||t.el.contains(document.activeElement))continue
   const field=t.el.matches('label,button,a,summary,.channels *')
   const cross=t.role==='measure'||t.role==='name'||t.role==='heading'
   const artwork=t.role==='room-light'||t.role==='print'
   const frames=field?[{opacity:.945},{opacity:1}]:artwork?
     [{clipPath:'inset(0 11% 0 0)'},{clipPath:'inset(0)'}]:
     [{transform:cross?'translateX(-11px)':'translateY(6px)'},{transform:'none'}]
   const a=t.el.animate(frames,{duration:field?165:artwork?280:cross?250:215,easing:'cubic-bezier(.15,.55,.18,1)'})
   introduction.add(a)
   a.oncancel=a.onfinish=()=>introduction.delete(a)
  }
 }
 let start=0,dist=0,last=-1,stageY=0
 function paint(){
  if(modal){
   place(sheet,modal.scrollTop,document.activeElement)
   return
  }
  const y=scrollY
  if(hold){
   const f=round(curve((y-start)/dist))
   if(f!==last){
    last=f
    stage.style.setProperty('--cover',String(f))
   }
  }
  place(page,y,document.activeElement)
 }
 function at(target:HTMLElement){
  if(!hold||!steps.contains(target))return null
  return stageY-ledge
 }
 function dispose(){
  clear(page);clear(sheet)
  page=[];sheet=[];modal=null;hold=false;last=-1
  stage.removeAttribute('data-takeover')
  stage.style.removeProperty('--cover')
  stage.style.removeProperty('--ledge')
 }
 function measure(desktop:boolean,held:boolean,reduced:boolean,readMode:boolean){
  dispose()
  if(reduced){greet();return}
  modal=document.querySelector<HTMLDialogElement>('dialog[open]')
  const h=Math.min(innerHeight,window.visualViewport?.height||innerHeight)
  const intro=steps.offsetHeight,pair=photos.offsetHeight
  const headroom=h-intro
  // The actual incoming sheet covers every former line before release.
  // Never freeze expanded steps, focusable controls or a short viewport.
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
  page=compile(document,desktop,held)
  if(modal)sheet=compile(modal,desktop,false)
  greet()
  place(page,scrollY,document.activeElement)
  paint()
 }
 return {measure,paint,dispose(){dispose();greet()},at}
}
