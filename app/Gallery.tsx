'use client'
import {useState,useRef} from 'react'
import {byId,rateText,minimum,slots,project,type Bath} from './catalog'
import {Frame} from './motion/Frame'
import {Fold,Sheet} from './Actions'
import {Icon,Arrow,Note} from './Marks'
import {select,usePanel} from './store'

export function GalleryLayer(){
 const p=usePanel()
 if(p?.id!=='details')return null
 const bath=byId(p.room)
 return bath?<Gallery key={bath.id} bath={bath} first={p.index}/>:null
}
function Gallery({bath,first}:{bath:Bath;first:number}){
 const [display,setDisplay]=useState(first),[index,setIndex]=useState(first),start=useRef<[number,number]>([0,0])
 const scene=bath.photos[index],total=bath.photos.length,price=bath.rates[0]
 const shift=(by:number)=>setIndex(i=>Math.max(0,Math.min(i+by,total-1)))
 return <Sheet id="bath-details" title={bath.kind} label={'Зал «'+bath.name+'»'} style="detail-sheet">
  <div className="detail-grid" onKeyDown={e=>{if(e.key==='ArrowRight')shift(1);if(e.key==='ArrowLeft')shift(-1)}}>
   <figure id="room-gallery" aria-label="Галерея" tabIndex={0}
    onTouchStart={e=>{start.current=[e.touches[0].clientX,e.touches[0].clientY]}}
    onTouchEnd={e=>{const t=e.changedTouches[0],x=t.clientX-start.current[0],y=t.clientY-start.current[1];if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.5)shift(x<0?1:-1)}}>
    {scene?<Frame id={scene.id} src={scene.src} ordinal={index} onDisplay={setDisplay}/>:<p>Попросите показать помещения перед визитом.</p>}
    {scene&&<figcaption>
     {total>1&&<button type="button" className="circle" aria-label="Предыдущий кадр" onClick={()=>shift(-1)} disabled={index===0}><Icon id="left"/></button>}
     <span aria-live="polite">{(bath.photos[display]??scene).title}{total>1&&<small> {display+1} / {total}</small>}</span>
     {total>1&&<button type="button" className="circle" aria-label="Следующий кадр" onClick={()=>shift(1)} disabled={index===total-1}><Icon id="right"/></button>}
    </figcaption>}
    {scene?.origin==='illustrative'&&<small>{project.imageNote}</small>}
   </figure>
   <div className="room-info">
    <h2>{bath.name}</h2><p>{bath.lead}</p>
    <dl className="numbers"><div><dt>За столом</dt><dd>{bath.table}</dd></div><div><dt>В парной</dt><dd>{bath.steam}</dd></div><div><dt>На ночь</dt><dd>{bath.beds||'Нет'}</dd></div></dl>
    <Fold id="conditions" limit={slots.conditions} label="Ещё условия" className="ticks">{bath.conditions.map(c=><span key={c}><Icon id="tick"/>{c}</span>)}</Fold>
    {price&&<div className="room-price"><strong>{rateText(price)}</strong> · {minimum(price)}<p>{price.caption}</p>
    {price.origin==='illustrative'&&<small>{project.priceNote}</small>}</div>}
    <button className="pill dark" onClick={()=>select(bath.id)}>Выбрать этот зал <Arrow/></button>
   </div>
  </div>
  <Note id="bath-details"/>
 </Sheet>
}
