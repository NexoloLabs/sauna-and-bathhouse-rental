import {about,areaNames,baths,byId,currency,examples,locations,extraAbout,mainCopy,minimum,nav,occasions,process,project,questions,rateText,slots,stories,subjectRoom,type Bath} from './catalog'
import {Art,Brand,Courtyard,Evening,Facade,Interior,Landscape} from './Art'
import {Arrow,Icon,Note,Title} from './Marks'
import {Add,AreaLink,Channels,Fold,MenuLayer,NavMenu,Occasion,Pick,View,Zones} from './Actions'
import {GalleryLayer} from './Gallery'
import {Inquiry,Messaging} from './Request'

import {LightSwitch} from './motion/EveningLight'

function Header(){
 return <header id="site-header">
  <Brand/>
  <nav aria-label="Разделы" id="main-nav">{nav.slice(0,slots.navigation).map(([label,id])=><a href={'#'+id} key={id}>{label}</a>)}
   {(nav.length>slots.navigation||occasions.length>slots.occasions)&&<NavMenu extra/>}
  </nav>
  <a className="links" href="#contacts">Способы связи</a>
  <a className="pill light header-cta" href="#visit-request">{project.inquiry}</a><NavMenu/>
 </header>
}
function Hero(){
 return <>
 <section id="hero" aria-labelledby="hero-heading">
  <Landscape/><Header/><LightSwitch/>
  <div className="hero-copy"><h1 id="hero-heading"><Art art="headline" alt={project.heading} sizes="(max-width:700px) 72vw, 31vw" early/></h1>
   <p>{project.tagline}</p>
   <a className="pill light" href="#baths" id="choose-bath">Выбрать баню <Arrow/></a>
  </div>
  <span className="demo-caption"><Icon id="note"/> <span>Демонстрация.<br/>Бронь не оформляется</span></span>
  <div id="visit-types" role="group" aria-label="Выберите повод">
   {occasions.slice(0,slots.occasions).map(o=><Occasion key={o.id} target={o.target}>
    <Icon id={o.icon} className="etching"/><span><strong>{o.title}</strong><small>{o.sub}</small></span><Arrow straight/>
   </Occasion>)}
  </div>
 </section>
 <div className="hero-notes"><span id="note-visit-types"><Note id="hero" photo/></span></div>
 </>
}
function About(){
 return <section id="about-complex" className="block">
  <div className="about-grid"><div className="about-intro"><Title cap="О комплексе" text={mainCopy.about}/><p>{about.desc}</p></div>
   <Courtyard/>
   <div className="about-list"><Zones/>{subjectRoom&&<View id={subjectRoom.id} tone="pill dark">Посмотреть помещения <Arrow/></View>}</div>
   <div className="highlights"><Fold id="highlight-list" limit={slots.highlights} label="Весь состав">
   {about.highlights.map(h=><div className="highlight" key={h.id}><Icon id={h.icon}/><div><strong>{h.title}</strong><p>{h.body}</p></div></div>)}
   </Fold></div>
  </div>
  {extraAbout.length>0&&<details className="more-about"><summary>Весь состав<Icon id="plus"/><Icon id="minus"/></summary>
   {extraAbout.map(a=><div key={a.id}><h3>{a.title}</h3><p>{a.description}</p></div>)}
  </details>}
  <Note id="about-complex" photo/>
 </section>
}
function Card({bath:b}:{bath:Bath}){
 const price=b.rates[0]
 return <article id={'bath-'+b.id} className="bath-card">
 <View id={b.id} tone="see">
  <Facade theme={b.art}/>
  <span className="card-details">
   <span className="room-name"><strong>{b.name}</strong> {b.kind}</span>
   <span className="capacity"><span>За столом: {b.table}</span><span>В парной: {b.steam}</span><span>{b.beds?'На ночь: '+b.beds:'Без ночёвки'}</span></span>
   <span className="card-price"><strong>{price?rateText(price):'Уточнить стоимость'}</strong> {price&&minimum(price)} <Arrow straight/></span>
   <span className="sr">Посмотреть зал</span>
  </span>
 </View>
 {(b.origin==='illustrative'||price?.origin==='illustrative')&&<small>{b.origin==='illustrative'?'Иллюстрация. ':''}{price?.origin==='illustrative'?project.priceNote:''}</small>}
 </article>
}
function Catalog(){
 return <section id="baths" className="block ruled">
  <div className="section-lead"><Title cap="Бани и сауны" text={mainCopy.catalog}/><a href="#rates" className="pill line">Сравнить цены <Arrow/></a></div>
  <Fold id="bath-grid" className="catalog" label="Показать ещё" limit={slots.baths} batched>{baths.map(b=><Card key={b.id} bath={b}/>)}</Fold>
  <Note id="baths" photo price/>
 </section>
}
function Example(){
 return <section id="group-example" className="block">
 <h2 className="sr">Пример для компании</h2>
 <Fold id="evenings" limit={slots.examples} label="Другие примеры">
 {examples.map(x=>{
  const b=byId(x.bathId),rate=b?.rates[0]
  if(!b)return null
  return <div key={x.id} className="example" data-room={b.id}>
  <dl>{[
   ['table','за столом',String(b.table)],['bench','в парной',String(b.steam)],['clock','срок аренды',x.hours+(x.hours===3?' часа':' ч')],['tag','за весь зал',rate?.amount?currency(rate.amount*x.hours):'Уточнить']
  ].map(([icon,t,v])=><div key={icon}><Icon id={icon}/><dt>{t}</dt><dd>{v}</dd></div>)}</dl>
  <small>«{b.name}». {project.priceNote}</small>
  </div>
 })}
 </Fold><Note id="group-example"/>
 </section>
}
function Rates(){
 return <section id="rates" className="block ruled">
  <Title cap="Цены за весь зал" text={mainCopy.price}/>
  <Fold id="rate-list" limit={slots.rates} label="Все тарифы">
  {baths.flatMap(b=>b.rates.map(r=><article key={r.id} id={'rate-'+r.id} className="rate">
   <h3>{b.name}</h3>
   <div className="term"><strong>{minimum(r)}</strong><p>{r.caption}</p></div>
   <div className="fee"><strong>{rateText(r)}</strong>{r.origin==='illustrative'&&<small>{project.priceNote}</small>}</div>
   <Pick id={b.id} rate={r.id}/>
  </article>))}
  </Fold>
  <p className="tail">Продление, дополнительную растопку и принадлежности стоит обсудить отдельно.</p>
  <Note id="rates" price/>
 </section>
}
function Steps(){
 return <section className="block ruled" id="visit-steps">
  <Title cap="Порядок запроса" text={mainCopy.steps}/>
  <Fold id="steps" className="steps" limit={slots.steps} label="Все шаги">
  {process.map(([title,text,icon],i)=><div className="step" key={title}>
   <span className="order">{String(i+1).padStart(2,'0')}</span><Icon id={icon}/>
   <div><strong>{title}</strong><p>{text}</p></div>
   {i<process.length-1&&<Icon id="right" className="joint"/>}
  </div>)}
  </Fold>
  <Note id="visit-steps">Дату, цену и бронирование подтверждает администратор вне сайта.</Note>
 </section>
}
function Features(){
 return <div className="features">
  <section id="between-sessions" className="feature left">
   <div className="feature-copy"><Title cap={areaNames[0]+' и отдых'} text={mainCopy.areas}/><AreaLink/></div>
   <Interior src="kamen-0" feature/>
   <Note id="between-sessions" photo/>
  </section>
  <section id="what-to-bring" className="feature right">
   <div className="feature-copy">
    <Title cap="Перед поездкой" text={mainCopy.essentials}/>
    <p>Возьмите нескользящие тапочки, полотенце и сменную одежду.</p>
    <p>Если хотите попариться с веником, уточните, можно ли принести свой.</p>
    <a className="pill dark" href="#visit-request">{project.inquiry} <Arrow/></a>
   </div>
   <Interior src="lipa-2" feature/>
   <Note id="what-to-bring" photo/>
  </section>
 </div>
}
function Reviews(){
 return <section id="guest-stories" className="block ruled">
  <Title cap="Впечатления гостей" text={mainCopy.reviews}/>
  <Fold id="review-pair" limit={slots.stories} label="Ещё отзывы" batched>
   {stories.map(r=><figure key={r.id} id={'story-'+r.id}>{r.origin==='illustrative'&&<figcaption className="cap">Вымышленный отзыв</figcaption>}<blockquote>«{r.body}»</blockquote></figure>)}
  </Fold>
  <Note id="guest-stories"/>
 </section>
}
function Faq(){
 return <section id="faq" className="block ruled">
  <Title cap="Полезно знать" text={mainCopy.faq}/>
  <div><Fold id="faq-rows" label="Все вопросы" limit={slots.faq}>
   {questions.map(q=><details id={'faq-'+q.id} key={q.id}>
    <summary>{q.title}<Icon id="plus"/><Icon id="minus"/></summary>
    <div><p>{q.body}</p><Add topic={q.id}/>{q.origin==='illustrative'&&<small>Пример вопроса, не правило площадки.</small>}</div>
   </details>)}
  </Fold></div>
  <Note id="faq"/>
 </section>
}
function Contacts(){
 return <section className="block" id="contacts">
  <Title cap="Контакты" text={mainCopy.contacts}/>
  <div><Fold id="arrival" limit={slots.locations} label="Все площадки">
   {locations.map(c=><div key={c.id}><p>{c.arrival}</p>{c.address&&<p>{c.address}</p>}{c.hours&&<p>{c.hours}</p>}{c.phone&&<p>{c.phone}</p>}</div>)}
  </Fold><Add topic="road" label="Уточнить дорогу"/></div>
  <Note id="contacts">Адрес, телефон и часы работы не подтверждены. В демо можно составить сообщение и отправить его самостоятельно.</Note>
 </section>
}
function Footer(){
 return <footer id="site-footer">
  <div id="demo-notes"><Brand footer/><p>{project.concept}. Черновик запроса остаётся в вашем браузере.</p><a href="#hero">К началу <Icon id="up"/></a></div>
  <div><strong>Разделы</strong><Fold id="footer-main" label="Ещё" limit={slots.footer}>{nav.slice(0,3).map(([title,id])=><a key={id} href={'#'+id}>{title}</a>)}</Fold></div>
  <div><strong>Бани</strong><Fold id="footer-rooms" label="Ещё" limit={slots.footer}>{baths.map(b=><View key={b.id} id={b.id}>{b.name}</View>)}</Fold></div>
  <div><strong>Перед визитом</strong><Fold id="footer-visit" label="Ещё" limit={slots.footer}>{nav.slice(3).map(([title,id])=><a key={id} href={'#'+id}>{title}</a>)}</Fold></div>
  <div><strong>Способы связи</strong><a href="#visit-request">{project.inquiry}</a><Channels/></div>
  <Note id="site-footer"/>
 </footer>
}
export default function Page(){
 return <><a href="#baths" className="skip">Перейти к выбору бани</a>
 <main><Hero/><About/>
 <div id="comparison">
  <button type="button" className="skip read-inline">Читать разделы подряд без закрепления</button>
  <div className="compare-stage"><Catalog/><Example/><Rates/></div>
 </div>
 <div className="preparation"><Steps/><Features/></div>
 <Reviews/><Faq/>
 <section id="visit-request" className="request">
  <Evening/><div className="request-intro"><h2>{mainCopy.form}</h2><p>Предложите дату и время. Можно пока без даты.</p></div>
  <Inquiry/><Note id="visit-request" price/>
 </section>
 <Contacts/></main>
 <Footer/><MenuLayer/><GalleryLayer/><Messaging/>
 </>
}
