'use client';
import {createContext,useCallback,useContext,useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {brand,draft,empty,formats,links,occasions,panels,type Plan} from './model';
import {Disk,Icon} from './graphics';
type Launch = {kind?:string; occasion?:string; ask?:string};
type Ctx = {plan:Plan; update:(p:Partial<Plan>)=>void; open:(v:Launch)=>void; close:()=>void};
const Context=createContext<Ctx|null>(null);
function usePlanner(){const c=useContext(Context);if(!c)throw Error('Missing planner');return c}
function localDay(){const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
export function Planner({children}:{children:ReactNode}){
 const [plan,setPlan]=useState<Plan>(empty);
 const dialog=useRef<HTMLDialogElement>(null);
 const update=useCallback((part:Partial<Plan>)=>setPlan(prev=>({...prev,...part})),[]);
 function open(v:Launch){
  setPlan(prev=>{
   const dx:Partial<Plan>={};
   if(v.kind)dx.kind=v.kind;
   if(v.occasion){dx.occasion=v.occasion;if(v.occasion==='two')dx.people='2';else if(prev.occasion==='two'&&prev.people==='2')dx.people=''}
   if(v.ask&&!prev.asks.includes(v.ask))dx.asks=[...prev.asks,v.ask];
   return {...prev,...dx}
  });
  const el=dialog.current;if(el&&!el.open){el.showModal();el.scrollTop=0}
 }
 function close(){dialog.current?.close()}
 return <Context.Provider value={{plan,update,open,close}}>{children}
 <dialog className="sheet" ref={dialog} aria-labelledby="sheet-title" onClick={e=>{if(e.target===dialog.current)close()}}>
  <div className="sheet-in"><header className="sheet-head"><span className="word">{brand}</span><button aria-label="Закрыть" onClick={close} className="round"><Icon id="close"/></button></header>
   <h2 id="sheet-title">Запрос на аренду</h2><p className="intro">Укажите пожелания. Сайт составит текст для владельца, но ничего не отправит.</p>
   <Editor/>
  </div>
 </dialog></Context.Provider>
}
export function Trigger({pick={},className='',children}:{pick?:Launch;className?:string;children:ReactNode}){
 const {plan,open}=usePlanner();
 const active=(pick.kind&&plan.kind===pick.kind)||(pick.occasion&&plan.occasion===pick.occasion)||(pick.ask&&plan.asks.includes(pick.ask));
 return <button type="button" className={className} aria-haspopup="dialog" data-selected={active?'yes':undefined} onClick={()=>open(pick)}>{children}</button>
}
export function MobileMenu(){
 const [active,setActive]=useState(false);const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!active)return;
 const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setActive(false);root.current?.querySelector('button')?.focus()}};
 const away=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setActive(false)};
 const reset=()=>{if(innerWidth>975)setActive(false)};
 document.addEventListener('keydown',key);document.addEventListener('pointerdown',away);window.addEventListener('resize',reset);
 return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',away);window.removeEventListener('resize',reset)}},[active]);
 return <div ref={root} className="mobile-menu" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setActive(false)}}>
  <button type="button" id="hamburger" aria-controls="compact-nav" aria-expanded={active} aria-label={active?'Закрыть меню':'Открыть меню'} onClick={()=>setActive(!active)}><Icon id={active?'close':'menu'}/></button>
  <nav id="compact-nav" aria-label="Меню" hidden={!active}>{links.map(([name,id])=><a onClick={()=>setActive(false)} key={id} href={'#'+id}>{name}<Icon id="arrow"/></a>)}</nav>
 </div>
}
export function QuickFields(){
 const {plan:p,update,open}=usePlanner();const id=useId();
 return <div className="quick">
  <Basics uid={id} plan={p} update={update}/>
  <label className="comment">Что ещё важно?<textarea rows={2} placeholder="Например, нужна купель на улице" value={p.extra} onChange={e=>update({extra:e.target.value})}/></label>
  <div className="quick-end"><button className="pill ivory" type="button" aria-haspopup="dialog" onClick={()=>open({})}>К тексту запроса<Disk/></button><small>Без отправки и бронирования</small></div>
 </div>
}
function Basics({plan:p,update,uid}:{plan:Plan;update:Ctx['update'];uid:string}){
 const [min,setMin]=useState<string>('');useEffect(()=>setMin(localDay()),[]);
 return <><label>Дата<input id={uid+'date'} type="date" min={min} value={p.date} onChange={e=>update({date:e.target.value})}/></label>
 <label>Срок<select value={p.duration} onChange={e=>update({duration:e.target.value})}><option value="">Не решили</option>{['2 часа','3 часа','4 часа','5 часов','6 часов','На сутки','Несколько суток'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Гости<input id={uid+'people'} type="text" inputMode="numeric" placeholder="Человек" value={p.people} onChange={e=>{const people=e.target.value;update({people,occasion:p.occasion==='two'&&people!==''&&people!=='2'?'':p.occasion})}}/></label></>
}
function Editor(){
 const {plan:p,update}=usePlanner(),uid=useId();
 const generated=draft(p);const [review,setReview]=useState<{base:string,value:string}|null>(null);
 const [message,setMessage]=useState('');const [issue,setIssue]=useState('');
 const textRef=useRef<HTMLTextAreaElement>(null);const current=review?.base===generated?review.value:generated;
 const invalid=p.people&&!/^[1-9][0-9]*$/.test(p.people)?'people':p.date&&p.date<localDay()?'date':'';
 const error=invalid==='people'?'Укажите число гостей целым числом от 1.':invalid==='date'?'Выберите сегодняшнюю или будущую дату.':'';
 useEffect(()=>{setMessage('');setIssue('')},[generated]);
 async function copy(){
  if(error){setIssue(error);document.getElementById(uid+invalid)?.focus();return}
  if(!current.trim()){setIssue('Добавьте текст запроса.');textRef.current?.focus();return}
  try{
   if(!navigator.clipboard)throw Error('manual');
   await navigator.clipboard.writeText(current);setIssue('');setMessage('Запрос скопирован. Отправьте его владельцу сами.');
  }catch{const t=textRef.current;t?.focus();t?.select();setMessage('Текст выделен. Выберите «Копировать» на устройстве.')}
 }
 return <div className="editor">
  <div className="inputs"><label>С кем едете<select value={p.occasion} onChange={e=>{const v=e.target.value;update({occasion:v,people:v==='two'?'2':p.occasion==='two'?'':p.people})}}><option value="">Пока не решили</option>{occasions.map(o=><option key={o.id} value={o.id}>{o.title}</option>)}</select></label>
  <label>Формат<select value={p.kind} onChange={e=>update({kind:e.target.value})}><option value="">Нужен совет</option>{formats.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
  <Basics uid={uid} plan={p} update={update}/>
  <label>Начало<input type="time" value={p.time} onChange={e=>update({time:e.target.value})}/></label></div>
  <fieldset><legend>О чём спросить дополнительно</legend>{panels.map(o=><label key={o.id} className="box"><input type="checkbox" checked={p.asks.includes(o.id)} onChange={e=>update({asks:e.target.checked?[...p.asks,o.id]:p.asks.filter(x=>x!==o.id)})}/>{o.title}</label>)}</fieldset>
  <label>Пожелания<textarea placeholder="Например, хотим остаться до утра" rows={2} value={p.extra} onChange={e=>update({extra:e.target.value})}/></label>
  <label>Текст для владельца<textarea ref={textRef} id="letter" rows={6} value={current} onChange={e=>{setReview({base:generated,value:e.target.value});setMessage('');setIssue('')}}/></label>
  <small>При смене параметров запрос составится заново. Дополнения из поля «Пожелания» сохранятся.</small>
  {review&&review.base!==generated&&review.value.trim()&&<div className="preserve">
   <small>Вы поменяли параметры. Предыдущий текст с ручными правками можно вернуть.</small>
   <button type="button" onClick={()=>{setReview({base:generated,value:review.value});setIssue('');setMessage('');textRef.current?.focus()}}>Вернуть предыдущий текст</button>
  </div>}
  {issue&&<p role="alert" className="warning">{issue}</p>}
  <div className="editor-end"><button className="pill dark" type="button" id="copy" onClick={copy}>Скопировать запрос<Disk/></button>
  <button className="reset" type="button" onClick={()=>{setReview(null);setMessage('');setIssue('')}}>Восстановить текст</button></div>
  <p role="status">{message}</p>
 </div>
}
