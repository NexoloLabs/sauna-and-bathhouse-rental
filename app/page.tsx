import {Picture as Image} from './picture';
import {brand,headline,description,mainAction,features,formats,occasions,questions,terms,links,notes,panels,contacts,type Format} from './model';
import {Planner,Trigger,MobileMenu,QuickFields} from './planner';
import {Icon,Disk} from './graphics';
import {Motion} from './motion';

const photo=(name:string)=>'/photos/'+name+'.webp';
function Frame({name,alt}:{name:string;alt:string}){
 return <span className="frame" data-scene={name}><Image src={photo(name)} alt={alt} width={619} height={410}/></span>
}
function Hero(){
 return <section id="nachalo" aria-labelledby="zagolovok" className="hero">
  <div className="art" aria-hidden="true">
   <Image className="land" src={photo('land')} fetchPriority="high" loading="eager" decoding="sync" width={1672} height={941} alt=""/>
   <Image className="pine pine-left" src={photo('pine')} loading="eager" decoding="sync" width={840} height={560} alt=""/>
   <div className="poster" style={{"--letters":brand.length} as React.CSSProperties} data-size={brand.length>6?'long':brand.length>4?'medium':'short'}><span>{brand}.</span></div>
   <div className="house">
    <i className="contact-shadow"/><i className="warm"/>
    <Image src={photo('house')} width={1672} height={941} fetchPriority="high" loading="eager" decoding="sync" alt=""/>
   </div>
   <Image className="pine pine-right" src={photo('pine')} width={840} height={560} loading="eager" decoding="sync" alt=""/>
   <div className="read-zone"/>
  </div>
  <header className="mast">
   <a className="word" href="#nachalo" aria-label={brand+' — в начало'}>{brand}</a>
   <nav className="desktop-nav" aria-label="Основное меню">{links.map(([name,id])=><a key={id} href={'#'+id}>{name}</a>)}</nav>
   <Trigger className="top-action">{mainAction}</Trigger>
   <MobileMenu/>
  </header>
  <div className="hero-words">
   <h1 id="zagolovok">{headline.map(line=><span key={line}>{line}</span>)}</h1>
   <p>{description}</p>
   <Trigger className="pill ivory main-cta">{mainAction}<Disk/></Trigger>
  </div>
  <div className="hero-aside"><Icon id="leaf"/><span>Почасовая<br/>и суточная аренда</span></div>
  <div className="occasions" aria-label="С кем вы едете?">
    {occasions.map(o=><Trigger key={o.id} pick={{occasion:o.id}} className="occasion">
      <Icon id={o.icon}/><span><strong>{o.title}</strong><small>{o.text}</small></span><Disk/>
    </Trigger>)}
  </div>
 </section>
}
function Guide(){
 return <section id="vybor" className="guide wrap" aria-labelledby="guide-title">
   <div className="guide-lead">
    <div><p className="eyebrow">Как выбрать</p>
    <h2 id="guide-title">Какая баня<br/>вам подойдёт?</h2>
    <p className="lead-copy">Начните с того, как хотите провести время между заходами в парную.</p></div>
    <ul className="tips">{['Чай вдвоём на террасе','Ужин за большим столом','Вечер с друзьями у огня','Ночёвка за городом'].map(s=><li key={s}><Icon id="tick"/>{s}</li>)}</ul>
    <a className="pill dark" href="#formaty">Сравнить форматы<Disk/></a>
   </div>
   <Frame name="fire" alt="Чаша с огнём и два кресла у бани в сосновом лесу"/>
   <ul className="features">{features.map(([icon,title,text])=><li key={icon}><Icon id={icon}/><div><h3>{title}</h3><p>{text}</p></div></li>)}</ul>
 </section>
}
function Gallery({items}:{items:Format[]}){
 return <section id="formaty" className="catalog wrap" aria-labelledby="catalog-title">
   <div className="section-top">
    <div><p className="eyebrow">Варианты аренды</p><h2 id="catalog-title">От короткого сеанса<br/>до выходных за городом</h2></div>
    <Trigger className="pill outline">Помогите выбрать<Disk/></Trigger>
   </div>
   {items.length>0?<div className="formats">{items.map(f=>
    <Trigger key={f.id} className="format" pick={{kind:f.id}}>
      <Frame name={f.picture} alt={f.alt}/>
      <span className="card-copy"><strong>{f.name}</strong><small>{f.detail}</small><span className="card-action">Выбрать<Disk/></span></span>
    </Trigger>)}</div>:<p className="notice">Уточните тип пара, место для отдыха и возможность остаться на ночь. Запишите пожелания в запросе.</p>}
   <p className="notice">{notes}</p>
 </section>
}
function Conditions(){
 return <>
 <section className="terms wrap" id="usloviya" aria-label="Что влияет на стоимость аренды">
  {terms.map(([icon,title,sub])=><div key={icon}><Icon id={icon}/><div><h3>{title}</h3><p>{sub}</p></div></div>)}
 </section>
 <section className="steps wrap" id="voprosy" aria-labelledby="steps-title">
  <p className="eyebrow">Перед поездкой</p><h2 id="steps-title">Шесть вопросов владельцу</h2>
  <ol>{questions.map(([icon,title,sub],i)=><li key={icon}><span className="no">{String(i+1).padStart(2,'0')}</span>
    <div><Icon id={icon}/><div><h3>{title}</h3><p>{sub}</p></div></div>
    {i<questions.length-1&&<Icon id="right"/>}
  </li>)}</ol>
 </section>
 </>
}
function Details(){
 return <section className="details wide" id="podgotovka" aria-label="Подготовка к отдыху">{panels.map(item=>
  <article key={item.id}>
    <div className="story"><p className="eyebrow">{item.id==='steam'?'Вместимость':'Принадлежности'}</p><h2>{item.title}</h2><p>{item.text}</p>
    <Trigger className="pill dark" pick={{ask:item.id}}>{item.action}<Disk/></Trigger></div>
    <Frame name={item.image} alt={item.alt}/>
  </article>
 )}</section>
}
function Closing(){
 return <>
  <section className="request wide" id="zapros" aria-labelledby="request-title">
   <div><h2 id="request-title">Составьте запрос <br/>на аренду</h2><p>Дату, стоимость и состав услуг подтвердит владелец.</p></div>
   <QuickFields/>
  </section>
  <footer className="footer wide">
   <div><a href="#nachalo" className="word">{brand}</a><p>Бани и сауны в аренду</p></div>
   <nav aria-label="Внизу страницы">{links.map(([name,id])=><a href={'#'+id} key={id}>{name}</a>)}<a href="#zapros">Запрос на аренду</a></nav>
   <div className="footer-action">{contacts.address&&<p>{contacts.address}</p>}{contacts.phone&&<a href={'tel:'+contacts.phone}>{contacts.phone}</a>}
   <a href="#nachalo">Наверх<Disk/></a></div>
  </footer>
 </>
}
export default function Home(){
 return <Planner><div className={brand.length>6?"long-name":undefined}><noscript><p className="no-js">Для автоматической подготовки запроса нужен JavaScript. Можно скопировать пример вручную: «Здравствуйте! Хотим арендовать баню. Когда есть свободное время и что входит в стоимость?» <a href="#formaty">К форматам</a></p></noscript><main>
  <Hero/>
  <Guide/>
  <Gallery items={formats}/>
  <Conditions/>
  <Details/>
 </main><Closing/><Motion/></div></Planner>
}
