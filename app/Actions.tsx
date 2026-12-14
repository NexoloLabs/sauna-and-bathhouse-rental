'use client'
import {useEffect,useLayoutEffect,useRef,useState,Children,type ReactNode} from 'react'
import {about,areaNames,byId,defaultRoom,nav,occasions,project,slots} from './catalog'
import {Arrow,Icon,Note} from './Marks'
import {hide,jump,occasion,select,show,toggleTopic,useFields,usePanel} from './store'

export function Fold({children,limit,label,className='',id,batched=false}:{children:ReactNode;limit:number;label:string;className?:string;id:string;batched?:boolean}){
 const all=Children.toArray(children),[count,setCount]=useState(limit)
 const remaining=Math.max(0,all.length-count)
 const entering=useRef<number|null>(null)
 // Content expands before the trigger. Keep the newly exposed item
 // within keyboard and reading reach even when the last trigger vanishes.
 useLayoutEffect(()=>{
  if(entering.current===null)return
  const next=document.getElementById(id)?.children.item(entering.current)
  entering.current=null
  if(!(next instanceof HTMLElement))return
  if(!next.hasAttribute('tabindex')&&next.tabIndex<0)next.tabIndex=-1
  next.focus({preventScroll:true})
  next.scrollIntoView({block:'nearest'})
 },[count,id])
 return <><div id={id} className={className}>{all.slice(0,count)}</div>
 {all.length>limit&&<div className="fold-row" aria-live="polite">
 {remaining>0&&<button type="button" className="pill line" aria-controls={id} onClick={()=>{entering.current=count;setCount(batched?count+limit:all.length)}}>{label} ({remaining}) <Icon id="plus"/></button>}
 {count>limit&&<button type="button" className="pill line" aria-controls={id} onClick={()=>{setCount(limit);if(document.getElementById(id)?.closest('dialog'))entering.current=0;else jump(id)}}>Свернуть <Icon id="minus"/></button>}
 </div>}</>
}
export function NavMenu({extra=false}:{extra?:boolean}){
 return <button type="button" className={extra?'more-nav':'menu-trigger'} onClick={()=>show({id:'menu'})} aria-label={extra?'Ещё':'Открыть меню'} aria-haspopup="dialog">{extra?'Ещё':<Icon id="menu"/>}</button>
}
export function Occasion({target,children}:{target:string;children:ReactNode}){
 return <button type="button" className="occasion" onClick={()=>occasion(target)} aria-haspopup={byId(target)?'dialog':undefined}>{children}</button>
}
export function View({id,children,tone='',label}:{id:string;children:ReactNode;tone?:string;label?:string}){
 return <button type="button" aria-label={label} aria-haspopup="dialog" className={tone} onClick={()=>show({id:'details',room:id,index:0})}>{children}</button>
}
export function Pick({id,rate}:{id:string;rate:string}){
 const room=byId(id)
 return <button type="button" className="pill line" aria-label={'Выбрать тариф: '+room?.name} onClick={()=>select(id,rate)}>Выбрать тариф <Arrow/></button>
}
export function Add({topic,label='Добавить вопрос'}:{topic:string;label?:string}){
 const active=useFields().topics.includes(topic)
 return <span className="adding"><button type="button" className={'pill '+(active?'line':'dark')} onClick={()=>toggleTopic(topic)} aria-pressed={active}>{active?'Убрать вопрос':label}<Icon id={active?'minus':'plus'}/></button>
 {active&&<a href="#visit-request" className="under">К запросу</a>}</span>
}
export function AreaLink(){
 const s=useFields(),bath=byId(s.room)??defaultRoom
 return <><p>Загляните в парную, посмотрите, где ополоснуться и собраться за чаем.</p>
 <Fold id="all-areas" className="ticks" label="Все зоны" limit={slots.areas}>{areaNames.map(name=><span key={name}><Icon id="tick"/>{name}</span>)}</Fold>
 {bath&&<View id={bath.id} tone="pill dark">Посмотреть, что внутри <Arrow/></View>}</>
}
export function Channels({inSheet=false,selected,onSelect}:{inSheet?:boolean;selected?:string;onSelect?:(channel:string)=>void}){
 return <div id={inSheet?'message-channels':'footer-channels'} className="channels">{project.contacts.channels.map((ch,i)=>
 <button key={ch.id} type="button" onClick={()=>inSheet?onSelect?.(ch.id):show({id:'message',channel:ch.id})}
 aria-pressed={inSheet?selected===ch.id:undefined}><span><Icon id={selected===ch.id?'tick':['chat','envelope','call'][i]}/></span>{ch.label}</button>)}</div>
}
export function Sheet({id,children,label,title,style=''}:{id:string;label:string;children:ReactNode;title:string;style?:string}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=dialog.current
  el?.showModal()
  return ()=>el?.close()
 },[])
 return <dialog id={id} aria-label={label} className={'sheet '+style} ref={dialog} onCancel={e=>{e.preventDefault();hide()}} onClick={e=>{if(e.target===e.currentTarget)hide()}}>
  <div className="sheet-inner">
   <div className="sheet-head"><span className="cap">{title}</span>
    <button type="button" className="close" aria-label="Закрыть" onClick={()=>hide()}><Icon id="close"/></button>
   </div>
   {children}
  </div>
 </dialog>
}
function Menu(){
 return <Sheet id="mobile-menu" title="Меню" label="Меню" style="menu-sheet"><nav>
 {[...nav,['Способы связи','contacts']].map(([label,id])=><a href={'#'+id} key={label} onClick={e=>{e.preventDefault();hide(()=>jump(id))}}>{label}<Icon id="up"/></a>)}
 </nav><div id="all-occasions"><span className="cap">Все поводы</span>
 <div>{occasions.map(o=><button type="button" key={o.id} onClick={()=>occasion(o.target)}><Icon id={o.icon}/>{o.title}</button>)}</div></div>
 <Note id="mobile-menu"/></Sheet>
}
export function MenuLayer(){return usePanel()?.id==='menu'?<Menu/>:null}
export function Zones(){
 return <Fold id="included-zones" limit={slots.zones} label="Весь состав" className="ticks">
 {about.zones.map(z=><span key={z}><Icon id="tick"/>{z}</span>)}
 </Fold>
}
