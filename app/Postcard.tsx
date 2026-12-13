'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {items,mainCopy,project} from './catalog'
import {inspect,invitation,type FormState} from './logic'
import {hide,jump,show,toggleField,useFields} from './store'
import {Icon,Note} from './Marks'
import {Copy} from './Request'

const raster=async(id:string)=>{
 const image=new Image()
 image.src='/art/'+id+(id==='poster'?'.svg':'.webp')
 await image.decode()
 return image
}
const cardSize=[1080,1350]
async function render(s:FormState,caption:string){
 const info=invitation(s,new Date())
 const [plate,word,house]=await Promise.all([raster('clearing'),raster('poster'),raster(info.art)])
 const style=getComputedStyle(document.documentElement)
 const display=style.getPropertyValue('--display'),body=style.getPropertyValue('--body')
 const token=(k:string)=>style.getPropertyValue('--'+k).trim()
 await Promise.all([document.fonts.load('400 76px '+display,'Встречаемся 123 ₽'),document.fonts.load('400 38px '+body,'Стоимость 0123456789 ₽')])
 await document.fonts.ready
 const canvas=document.createElement('canvas')
 ;[canvas.width,canvas.height]=cardSize
 const ctx=canvas.getContext('2d')
 if(!ctx)throw Error('canvas')
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality='high'
 const ink=token('heading'),paper=token('paper'),muted=token('muted'),inverted=token('inverted')
 ctx.fillStyle=paper;ctx.fillRect(0,0,1080,1350)
 ctx.save();ctx.beginPath();ctx.rect(0,0,1080,550);ctx.clip()
 const draw=(img:HTMLImageElement,x:number,y:number,width:number)=>ctx.drawImage(img,x,y,width,width*img.naturalHeight/img.naturalWidth)
 draw(plate,-42,-6,1164)
 const sky=ctx.createLinearGradient(0,0,0,350)
 sky.addColorStop(0,'rgba(8,15,20,.55)');sky.addColorStop(1,'rgba(8,15,20,0)')
 ctx.fillStyle=sky;ctx.fillRect(0,0,1080,350)
 draw(word,56,40,968)
 const w=info.art==='lipa'?560:850,h=w*house.naturalHeight/house.naturalWidth
 const floor=ctx.createRadialGradient(550,444,4,550,444,420)
 floor.addColorStop(0,'rgba(214,141,72,.25)');floor.addColorStop(1,'rgba(209,126,60,0)')
 ctx.fillStyle=floor;ctx.fillRect(82,397,925,190)
 ctx.shadowBlur=22;ctx.shadowOffsetY=12;ctx.shadowColor='rgba(0,0,0,0.88)'
 draw(house,(1080-w)/2,473-h,w);ctx.restore()
 function text(line:string,x:number,y:number,px:number,face=body,color=ink,max=952,minimum=27){
  if(!ctx)return
  let size=px
  ctx.font='400 '+size+'px '+face
  while(ctx.measureText(line).width>max&&size>minimum)ctx.font='400 '+(--size)+'px '+face
  if(ctx.measureText(line).width>max)throw Error('long')
  ctx.fillStyle=color;ctx.fillText(line,x,y)
 }
 const rule=(y:number)=>{ctx.fillStyle=token('border');ctx.fillRect(64,y,952,2)}
 text(info.title,64,656,79,display);text(info.who,64,730,45,display,ink,490)
 text(info.party,580,730,38,body,muted,435);rule(766)
 text('Когда',64,827,30,body,muted,216)
 text(info.when,316,827,36,body,ink,700)
 text('Стоимость',64,905,30,body,muted,216)
 text(info.cost,316,905,41,display,ink,700);text(info.per,316,957,34,body,muted,700)
 rule(995)
 text('С собой',64,1059,30,body,muted,216);text(info.own,316,1059,34,body,ink,700)
 text('Уточнить',64,1120,30,body,muted,216);text(info.pending,316,1120,34,body,ink,700)
 text(caption.trim()||'Обсудим детали в чате',64,1212,39,display,muted,952,30)
 ctx.fillStyle=token('coal');ctx.fillRect(0,1260,1080,90)
 text(info.foot,64,1318,32,body,inverted,946)
 return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?.type==='image/png'?resolve(blob):reject(Error('blob')),'image/png'))
}
export default function Postcard({caption,setCaption,children}:{caption:string;setCaption:(v:string)=>void;children:ReactNode}){
 const s=useFields(),now=new Date(),card=invitation(s,now),area=useRef<HTMLTextAreaElement>(null)
 const invalid=!s.room||!!Object.keys(inspect(s,now).problems).length
 const identifier=JSON.stringify([s,caption,invalid])
 const [state,setState]=useState({key:'',url:'',error:''})
 const msg=card.text.replace(card.foot,(caption.trim()||'Обсудим детали в чате')+'\n'+card.foot)
 useEffect(()=>{
  let stale=false,url=''
  if(!invalid)render(s,caption).then(b=>{
   if(stale)return
   url=URL.createObjectURL(b);setState({key:identifier,url,error:''})
  }).catch((e:Error)=>{
   if(!stale)setState({key:identifier,url:'',error:e.message==='long'?'Текст не помещается. Сократите подпись или проверьте название.':'Не удалось создать PNG. Скопируйте текст ниже.'})
  })
  return ()=>{stale=true;if(url)window.setTimeout(()=>URL.revokeObjectURL(url),2000)}
 },[s,caption,invalid,identifier])
 const ready=state.key===identifier
 const back=()=>show({id:'message',channel:project.contacts.channels[0].id})
 return <>
 <div className="card-grid">
  <div className="card-inputs">
   <h2>{mainCopy.invite}</h2>
   <p>Меняйте общие детали встречи. Ваши пожелания для администратора останутся в запросе.</p>
   {children}
   <fieldset><legend>Берём с собой</legend><div className="bag-inputs">{items.map(it=><label key={it.id}><input type="checkbox" checked={s.packed.includes(it.id)} onChange={()=>toggleField('packed',it.id)}/>{it.name}</label>)}</div></fieldset>
   <label>Подпись на открытке<input id="card-caption" value={caption} onChange={e=>setCaption(e.target.value)} placeholder="Обсудим детали в чате"/></label>
   <button type="button" className="under" onClick={()=>hide(()=>jump('what-to-bring'))}>К банной сумке</button>
  </div>
  <div className="card-output">
   <div id="invitation-preview" aria-live="polite">
    {invalid?<p role="alert">Выберите зал и проверьте поля для открытки.</p>:!ready?<p>Собираем изображение…</p>:state.error?<p role="alert">{state.error}</p>:
    /* The URL is the actual generated file, never a remote source. */
    /* eslint-disable-next-line @next/next/no-img-element */
    <img width={1080} height={1350} alt={msg} src={state.url}/>}
   </div>
   {ready&&state.url&&!invalid&&<><a className="pill dark" id="download-invitation-png" download={'kovsh-'+card.art+'.png'} href={state.url}>Скачать PNG <Icon id="download"/></a>
   <small>1080 × 1350. Если загрузка недоступна, сохраните изображение вручную.</small></>}
  </div>
 </div>
 {!invalid&&<><label className="invite-text">Открытка текстом<textarea rows={4} readOnly ref={area} value={msg}/></label>
 <div className="dialog-actions"><Copy source={area} text={msg} id="copy-invitation" label="Скопировать текст"/>
 <button type="button" className="pill line" onClick={back}><Icon id="left"/>К запросу</button></div></>}
 {invalid&&<button type="button" className="pill line" onClick={back}><Icon id="left"/>К запросу</button>}
 <Note id="invitation" price photo/>
 </>
}

