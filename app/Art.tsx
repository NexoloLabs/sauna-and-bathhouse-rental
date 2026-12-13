import Image from 'next/image'
import {efficient} from './efficient'
import {artSizes} from './art-sizes'
import {items,project,type Theme} from './catalog'
type Props={art:string;slot?:string;role?:string;sizes?:string;alt?:string;early?:boolean;priority?:boolean;support?:boolean}
export function Art({art,slot,role='',sizes='100vw',alt='',early=false,priority=false,support=false}:Props){
 const vector=['brand','brand-foot','headline','poster'].includes(art)
 const dimensions=artSizes[art]
 if(!dimensions)return <span className="art-missing">Изображение уточняется</span>
 return <span data-object={slot??art} className={'placement '+role+(support?' supported':'')}>
  <span className="object" data-plane={art}>
   {support&&<><span className="pool" data-effect="bounce"/><span className="shadow" data-effect="contact"/></>}
   <Image src={'/art/'+(art==='poster'?'poster-type':art)+(vector?'.svg':efficient.includes(art)?'.avif':'.webp')} width={dimensions[0]} height={dimensions[1]} alt={alt} sizes={sizes}
   unoptimized={dimensions.length===2} preload={priority} fetchPriority={priority?'high':undefined} loading={priority?undefined:early?'eager':'lazy'} draggable={false}/>
   {art==='poster'&&<svg aria-hidden="true" className="sign-stop" xmlns="http://www.w3.org/2000/svg" width="1404.000000" height="317.000000" viewBox="0 0 1404.000000 317.000000" preserveAspectRatio="xMidYMid meet"><g transform="translate(0.000000,317.000000) scale(0.100000,-0.100000)" fill="#fefefe" stroke="none"><path d="M13480 911 c-205 -65 -326 -256 -290 -460 32 -183 161 -312 344 -344 324 -55 576 290 431 590 -86 179 -300 274 -485 214z"/></g></svg>}
  </span>
 </span>
}
const full='(max-width: 700px) 118vw, 100vw'
const inward='(max-width: 700px) 29vw, 22vw'
export function Landscape(){
 return <div className="scene forest" data-scene="hero-landscape" aria-hidden="true">
  <Art art="sky" role="sky cover" sizes={full} early/>
  <Art art="valley" role="valley cover" sizes={full} priority/>
  <span className="mist" data-plane="mist"/>
  <Art art="ridge" role="ridge" sizes={full} early/>
  <Art art="stand" role="stand" sizes={inward} early/>
  <Art art="pine" role="pine" sizes={inward} early/>
  <Art art="spruce" role="spruce" sizes={inward} early/>
  <Art art="stone" role="stone cover" sizes={full} priority/>
  <Art art="poster" role="poster" sizes="92vw" early/>
  <Art art="bor-hero" role="hero-house" sizes="(max-width:700px) 96vw, 66vw" early support/>
  <Art art="boulder" role="boulder" sizes={inward} early support/>
  <Art art="brush" role="brush" sizes={inward} early support/>
  <span data-plane="type-shelter" className="shelter"/>
 </div>
}
export function Brand({footer=false}:{footer?:boolean}){
 return <a className="brand" href="#hero" aria-label={project.brand+' — к началу'}><Art art={footer?'brand-foot':'brand'} alt={project.brand} sizes="110px" early={!footer}/></a>
}
const wide='(max-width:700px) 96vw, (max-width:1120px) 55vw, 42vw'
export function Courtyard(){
 return <div className="scene courtyard" data-scene="yard" role="img" aria-label="Иллюстрация двора дома «Бор». Перед террасой два кресла у огня">
  <Art art="clearing" role="cover" sizes={wide}/>
  <Art art="spruce" role="fir" sizes="18vw"/>
  <Art art="bor" role="back-house" sizes={wide} support/>
  <Art art="brush" role="shrub" sizes="14vw" support/>
  <Art art="firepit" role="fire" sizes="(max-width:700px) 21vw, 10vw" support/>
  <Art art="chair-left" role="left-chair" sizes="(max-width:700px) 24vw, 12vw" support/>
  <Art art="chair-right" role="right-chair" sizes="(max-width:700px) 24vw, 12vw" support/>
 </div>
}
export function Facade({theme}:{theme:Theme}){
 const size='(max-width:700px) 92vw, 29vw'
 return <span className={'scene facade '+theme} data-scene={'facade-'+theme} aria-hidden="true">
  <Art art="clearing" role="cover" sizes={size}/>
  {theme!=='kamen'&&<Art art="ridge" role="far" sizes={size}/>}
  <Art art={theme==='lipa'?'pine':theme==='bor'?'stand':'spruce'} role="tree" sizes="(max-width:700px) 24vw, 12vw"/>
  <Art art={theme} role="building" sizes={size} support/>
  <Art art={theme==='lipa'?'brush':'boulder'} role="edge" sizes="(max-width:700px) 28vw, 10vw" support/>
 </span>
}
export function Interior({src,feature=false}:{src:string;feature?:boolean}){
 const sizes=feature?'(max-width:700px) 90vw, (max-width:1120px) 44vw, 23vw':'(max-width:780px) 96vw, 660px'
 const heater=src==='kamen-0'
 const movable:Record<string,string>={'lipa-1':'lipa-table','kamen-1':'kamen-table','bor-1':'sofa','bor-2':'bed'}
 return <span className={'scene room '+(feature?'feature-room':'gallery-room')} data-scene={src} role="img" aria-label={feature?'Тёмная парная с каменкой и ковшом':'Интерьер, иллюстрация'}>
  <Art art={src} role="cover shell" sizes={sizes} early={!feature}/>
  {heater&&<>
   <Art art="heater" role="stove" sizes="210px" support early={!feature}/>
   <Art art="ladle" role="bucket" sizes="130px" support early={!feature}/>
  </>}
  {movable[src]&&<Art art={movable[src]} role={movable[src]} sizes="(max-width:700px) 72vw, 440px" support early/>}
 </span>
}
export function BagArt({packed}:{packed:string[]}){
 return <span className="scene bag-scene" data-scene="kit" aria-hidden="true">
  <Art art="bag-room" role="cover" sizes="(max-width:700px) 90vw, (max-width:1120px) 44vw, 23vw"/>
  <span className="bag-stage">
   <Art art="linen" role="bag" sizes="(max-width:700px) 55vw, 22vw" support/>
   {items.flatMap(item=>item.art.map(art=>{
    const inBag=packed.includes(item.id)
    return <span key={art} className={'item-frame '+(inBag?'packed':'loose')} data-state={inBag?'packed':'loose'}>
     <Art art={art} role={'item '+art} sizes="104px" support/>
    </span>
   }))}
  </span>
 </span>
}
export function Evening(){
 return <div className="scene reprise" data-scene="evening" aria-hidden="true">
  <Art art="clearing" role="cover" sizes="(max-width:700px) 100vw, 42vw"/>
  <Art art="bor-hero" role="edge-house" sizes="(max-width:700px) 80vw, 42vw" support/>
  <Art art="boulder" role="stones" sizes="17vw" support/>
  <span className="fade" data-effect="shelter"/>
 </div>
}

