'use client'
import {useEffect,useRef,useState,Children,type ReactNode} from 'react'
import {about,areaNames,baths,byId,defaultRoom,items,nav,occasions,project,slots,mainCopy} from './catalog'
import {kit} from './logic'
import {Arrow,Icon,Note,Title} from './Marks'
import {BagArt} from './Art'
import {hide,jump,occasion,select,setRoom,show,toggleField,useFields,usePanel} from './store'

export function Fold({children,limit,label,className='',id,batched=false}:{children:ReactNode;limit:number;label:string;className?:string;id:string;batched?:boolean}){
 const all=Children.toArray(children),[count,setCount]=useState(limit)
 const remaining=Math.max(0,all.length-count)
 return <><div id={id} className={className}>{all.slice(0,count)}</div>
 {all.length>limit&&<div className="fold-row" aria-live="polite">
 {remaining>0&&<button type="button" className="pill line" aria-controls={id} onClick={()=>setCount(batched?count+limit:all.length)}>{label} ({remaining}) <Icon id="plus"/></button>}
 {count>limit&&<button type="button" className="pill line" aria-controls={id} onClick={()=>{setCount(limit);jump(id)}}>Свернуть <Icon id="minus"/></button>}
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
 return <span className="adding"><button type="button" className={'pill '+(active?'line':'dark')} onClick={()=>toggleField('topics',topic)} aria-pressed={active}>{active?'Убрать вопрос':label}<Icon id={active?'minus':'plus'}/></button>
 {active&&<a href="#visit-request" className="under">К запросу</a>}</span>
}
export function AreaLink(){
 const s=useFields(),bath=byId(s.room)??defaultRoom
 return <><p>Загляните в парную, посмотрите, где ополоснуться и собраться за чаем.</p>
 <Fold id="all-areas" className="ticks" label="Все зоны" limit={slots.areas}>{areaNames.map(name=><span key={name}><Icon id="tick"/>{name}</span>)}</Fold>
 {bath&&<View id={bath.id} tone="pill dark">Посмотреть, что внутри <Arrow/></View>}</>
}
export function Bag(){
 const s=useFields(),bag=kit(s)
 return <section id="what-to-bring" className="feature right">
 <div className="feature-copy" id="bath-bag">
  <Title cap="Банная сумка" text={mainCopy.kit}/>
  <label className="bag-select">Комплект для зала
   <select value={s.room} onChange={e=>setRoom(e.target.value)}>
    <option value="">Пока выбираю</option>{baths.map(b=><option value={b.id} key={b.id}>{b.name}</option>)}
   </select>
  </label>
  <fieldset id="bring-myself"><legend>Беру сам</legend>
   <Fold id="bag-items" className="bag-inputs" label="Весь список" limit={slots.bag}>{items.map(item=><label key={item.id}>
    <input type="checkbox" checked={s.packed.includes(item.id)} onChange={()=>toggleField('packed',item.id)}/>{item.name}</label>)}</Fold>
  </fieldset><Add topic="kit" label="Уточнить комплект"/>
 </div>
 <BagArt packed={s.packed}/>
 <dl className="bag-state" aria-live="polite">
  <div id="included-at-bath"><dt>Есть в бане по примеру</dt><dd>{bag.onSiteText||(s.room?'Ничего не требуется':'Выберите зал')}</dd></div>
  <div id="request-items"><dt>Попросить подготовить</dt><dd>{bag.askText||'Всё берём сами'}</dd></div>
 </dl>
 <Note id="what-to-bring" photo/>
 </section>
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

