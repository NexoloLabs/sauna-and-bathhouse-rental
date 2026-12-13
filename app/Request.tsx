'use client'
import dynamic from 'next/dynamic'
import {useState,useRef,useEffect,type RefObject} from 'react'
import {baths,byId,currency,mainCopy,minimum,noteTopics,project,rateText} from './catalog'
import {inspect,isoDate,summary,type FormState} from './logic'
import {hide,jump,setFields,setRoom,show,toggleField,useFields,usePanel} from './store'
import {Arrow,Icon,Note} from './Marks'
import {Channels,Sheet} from './Actions'
const Postcard=dynamic(()=>import('./Postcard'),{loading:()=> <p role="status">Готовим открытку…</p>})

function Problem({text,id}:{text?:string;id:string}){
 return text?<span className="problem" role="alert" id={id}><Icon id="warning"/>{text}</span>:null
}
function useToday(){
 const [today,set]=useState('')
 useEffect(()=>{const update=()=>set(isoDate(new Date()));update();window.addEventListener('focus',update);return ()=>window.removeEventListener('focus',update)},[])
 return today
}
export function VisitFields({invitation=false}:{invitation?:boolean}){
 const s=useFields(),today=useToday(),room=byId(s.room)
 const {rate,notices,total,problems}=inspect(s,new Date())
 const [touched,setTouched]=useState(false)
 const key=invitation?'card-':'visit-'
 const validate=()=>setTouched(true)
 const props=(field:keyof typeof problems)=>({
  id:key+field,'aria-invalid':Boolean((touched||invitation)&&problems[field]),
  'aria-describedby':(touched||invitation)&&problems[field]?key+field+'-problem':undefined,
  value:s[field],onBlur:validate,
  onChange:(e:React.ChangeEvent<HTMLInputElement>)=>setFields({[field]:e.target.value})
 })
 return <>
 <div className="fields" onInvalidCapture={validate}>
  <label>Число гостей <input {...props('guests')} required inputMode="numeric" pattern="[1-9][0-9]{0,2}" placeholder="От 1"/>
   <Problem id={key+'guests-problem'} text={touched||invitation?problems.guests:undefined}/></label>
  <label>Дата приезда<input {...props('date')} type="date" min={today||undefined}/>
   <Problem id={key+'date-problem'} text={problems.date}/></label>
  <label>Срок{rate?s.unit==='hour'?', часов':', суток':''}
   <span className="unit-field"><input {...props('duration')} inputMode="numeric" pattern="[1-9][0-9]{0,2}" placeholder={rate?minimum(rate):'Пока не знаю'}/>
    {!rate&&<select aria-label="Единица срока" id={key+'unit'} value={s.unit} onChange={e=>setFields({unit:e.target.value==='hour'?'hour':'day',duration:''})}><option value="hour">ч</option><option value="day">сут.</option></select>}
   </span><Problem id={key+'duration-problem'} text={problems.duration}/></label>
  <label className="wide-field">Баня и тариф
   <select id={key+'room'} value={s.room} onChange={e=>setRoom(e.target.value)}>
    <option value="">Помогите подобрать</option>{baths.map(b=><option key={b.id} value={b.id}>{b.name}{b.rates.length===1?' · '+rateText(b.rates[0]):''}</option>)}
   </select></label>
  <label>Время<input {...props('time')} type="time"/>
   <Problem id={key+'time-problem'} text={problems.time}/></label>
  {room&&room.rates.length>1&&<label className="full-field">Вариант аренды<select value={s.rate} onChange={e=>setRoom(room.id,e.target.value)}>{room.rates.map(r=><option value={r.id} key={r.id}>{r.caption} · {rateText(r)}</option>)}</select></label>}
 </div>
 <div className="conditions" aria-live="polite">
 {rate&&<p>{rate.caption}. {minimum(rate)}. {total?'Всего за зал: '+currency(total)+'. ':'Стоимость уточним. '}{project.priceNote}</p>}
 {notices.map(q=><p key={q}><Icon id="note"/> {q}</p>)}
 {notices.length>0&&<p>Измените выбор или оставьте вопрос в сообщении.</p>}
 </div>
 </>
}
export function Inquiry(){
 const s=useFields()
 return <form id="request-form" autoComplete="off" onSubmit={e=>{
  e.preventDefault()
  const problem=Object.keys(inspect(s,new Date()).problems)[0]
  if(problem){document.getElementById('visit-'+problem)?.focus();return}
  show({id:'message',channel:project.contacts.channels[0].id})
 }}>
  <VisitFields/>
  {(s.topics.length>0||s.packed.length>0)&&<div className="selected-questions">
   {s.topics.map(id=><button type="button" key={id} onClick={()=>toggleField('topics',id)} title="Убрать вопрос">{noteTopics.find(t=>t.id===id)?.ask}<Icon id="close"/><span className="sr">Убрать вопрос</span></button>)}
   {s.packed.length>0&&<a href="#what-to-bring">Изменить сумку ({s.packed.length})</a>}
  </div>}
  <div className="final-fields">
   <label>Пожелания<textarea id="visit-notes" rows={2} placeholder="Что ещё уточнить?" value={s.notes} onChange={e=>setFields({notes:e.target.value})}/></label>
   <div><button type="submit" className="pill light">Подготовить сообщение <Arrow/></button>
   <small>Ничего не отправится. Это не бронь.</small></div>
  </div>
 </form>
}
export function Copy({source,id,text,label='Скопировать'}:{source:RefObject<HTMLTextAreaElement|null>;id?:string;text:string;label?:string}){
 const [status,setStatus]=useState({text:'',result:''})
 async function copy(){
  try{await navigator.clipboard.writeText(text);setStatus({text,result:'Скопировано. Ничего не отправлено.'})}
  catch{source.current?.focus();source.current?.select();setStatus({text,result:'Текст выделен. Скопируйте его вручную.'})}
 }
 return <div className="copy-area">
  <button type="button" className="pill dark" id={id} onClick={copy} disabled={!text.trim()}>{label}<Icon id="copy"/></button>
  <small role="status">{status.text===text?status.result:''}</small>
 </div>
}
type Draft={source:string;text:string}
function Message({fields:s,channel,draft,edit}:{fields:FormState;channel:string;draft:Draft;edit:(d:Draft)=>void}){
 const [chosen,setChosen]=useState(channel)
 const source=summary(s,new Date())
 const matching=draft.source===source
 const text=matching?draft.text:source
 const area=useRef<HTMLTextAreaElement>(null)
 const problems=Object.keys(inspect(s,new Date()).problems)
 return <Sheet id="message-sheet" title="Текст запроса" label={mainCopy.message} style="message-sheet">
  <h2>{mainCopy.message}</h2>
  <p>Выберите канал и скопируйте текст. В демо нет получателя.</p>
  <Channels inSheet selected={chosen} onSelect={setChosen}/>
  <label>Черновик для {project.contacts.channels.find(c=>c.id===chosen)?.label}
   <textarea id="editable-draft" ref={area} rows={8} value={text} onChange={e=>edit({source,text:e.target.value})}/>
  </label>
  {!matching&&draft.text&&<details className="prior"><summary>Предыдущая правка</summary><p>Условия изменились. Старый текст не добавлен в новый запрос.</p><pre>{draft.text}</pre></details>}
  {matching&&text!==source&&<button type="button" className="under" onClick={()=>edit({source,text:source})}>Вернуть текст из формы</button>}
  {!text.trim()&&<p role="alert">Введите текст сообщения.</p>}
  <p className="sent">Ничего не отправлено. Это не бронь.</p>
  <div className="dialog-actions">
   <Copy source={area} text={text}/>
   <button type="button" className="pill line" onClick={()=>hide(problems.length?()=>jump('visit-request'):undefined)}><Icon id="left"/>Назад</button>
  </div>
  <div className="for-friends"><strong>Для друзей</strong>
  {!s.room||problems.length?<><p>Для открытки выберите зал и укажите число гостей. Проверьте срок, дату и время, если вы их добавили.</p>
  <button type="button" className="pill line" onClick={()=>hide(()=>jump('visit-request'))}>К форме <Arrow/></button></>:
  <><p>Поделитесь временем встречи и суммой на человека. Текст администратору в открытку не попадёт.</p>
  <button type="button" className="pill line" onClick={()=>show({id:'invitation'})}>Приглашение в баню <Arrow/></button></>}
  </div>
  <Note id="message-sheet" price/>
 </Sheet>
}
export function Messaging(){
 const p=usePanel(),s=useFields()
 const [draft,setDraft]=useState<Draft>({source:'',text:''})
 const [caption,setCaption]=useState('')
 if(p?.id==='message')return <Message fields={s} channel={p.channel} draft={draft} edit={setDraft}/>
 if(p?.id==='invitation')return <Sheet id="invitation" title="Для друзей" label={mainCopy.invite} style="invite-sheet">
  <Postcard caption={caption} setCaption={setCaption}><VisitFields invitation/></Postcard>
 </Sheet>
 return null
}

