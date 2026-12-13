/* One reference site. All example business records marked individually.
   Populate verified sources only after an authorized client adaptation. */
export type Origin='verified'|'illustrative'
export type Entry={id:string;origin:Origin}
export function collection<T extends Entry>(verified:T[], samples:T[], slots:number){
  const known=verified.filter(e=>e.origin==='verified')
  const ids=new Set(known.map(e=>e.id))
  const fill=samples.filter(e=>!ids.has(e.id)).slice(0,Math.max(0,slots-known.length))
  return [...known,...fill]
}
export const project={
  brand:'КОВШ', poster:'КОВШ.', heading:'Аренда бань и саун на несколько часов или на сутки',
  tagline:'Сравните, сколько мест в парной и за столом.',
  demo:'Данные приведены для примера и не подтверждены организацией.',
  imageNote:'Иллюстрация, не фото объекта.', priceNote:'Пример, не оферта.',
  inquiry:'Составить запрос', concept:'Пример банного комплекса',
  contacts:{phone:null,address:null,hours:null,arrival:'Какой адрес указать в навигаторе, где въезд и можно ли оставить машину?',
    channels:[{id:'tg',label:'Telegram',destination:null},{id:'max',label:'MAX',destination:null},{id:'wa',label:'WhatsApp',destination:null}]},
} as const
export const slots={navigation:6,occasions:4,about:1,zones:4,highlights:3,baths:3,photos:3,conditions:3,examples:1,rates:3,steps:6,features:2,areas:3,bag:4,stories:2,faq:6,locations:1,footer:3}
export const nav=[
 ['О комплексе','about-complex'],['Бани','baths'],['Цены','rates'],['Подготовка','what-to-bring'],['Вопросы','faq'],['Контакты','contacts']
] as const
export const mainCopy={
 about:'Что вы снимаете целиком',catalog:'Где поместится ваша компания?',price:'Сколько стоит аренда',steps:'Как договориться о визите',
 areas:'Между заходами',kit:'Что взять с собой',reviews:'Примеры отзывов',faq:'Вопросы перед визитом',
 form:'Когда хотите приехать?',contacts:'Как связаться и добраться',message:'Сообщение для администратора',invite:'Встречаемся в бане'
}
type DemoEntry={id:string}
function demos<T extends DemoEntry>(r:T[]): (T&Entry)[]{ return r.map(x=>({...x,origin:'illustrative'})) }
export const items=demos([
 {id:'towel',name:'Полотенце',art:['towel']},{id:'wrap',name:'Простыня',art:['wrap']},
 {id:'slides',name:'Тапочки',art:['slide-l','slide-r']},{id:'birch',name:'Веник',art:['birch']}
])
export type Unit='hour'|'day'
export type Theme='lipa'|'kamen'|'bor'
export type Rate=Entry&{amount:number|null;min:number;unit:Unit;caption:string}
export type Bath=Entry&{
 name:string;kind:string;art:Theme;table:number;steam:number;beds:number;
 rates:Rate[];photos:{id:string;title:string;src:string;origin:Origin}[];
 included:string[];conditions:string[];lead:string
}
const roomPhotos=(theme:Theme,names:string[])=>demos(names.map((title,i)=>({id:theme+'-photo-'+i,title,src:theme+'-'+i})))
const bathExamples:Bath[]=demos<Omit<Bath,'origin'>>([
 {id:'lipa',name:'Липа',kind:'Русская баня',art:'lipa',table:4,steam:2,beds:0,
 lead:'Небольшая парная для двоих. За чаем после бани можно собраться вчетвером.',
 rates:demos([{id:'lipa-hour',unit:'hour' as const,amount:1800,min:2,caption:'Парная и чайная комната'}]),
 photos:roomPhotos('lipa',['Парная из светлой липы','Чайная у окна','Душевая']),
 included:['towel'], conditions:['Два места в парной','До четырёх гостей за столом','Без ночёвки']},
 {id:'kamen',name:'Камень',kind:'Сауна',art:'kamen',table:8,steam:4,beds:0,
 lead:'Из парной можно перейти в душевую, а потом собраться за длинным столом у панорамного окна.',
 rates:demos([{id:'kamen-hour',unit:'hour' as const,amount:2600,min:3,caption:'Сауна и зал с общим столом'}]),
 photos:roomPhotos('kamen',['Сауна с каменкой','Зал с общим столом','Каменная душевая']),
 included:['towel','wrap'],conditions:['Четыре места в парной','До восьми гостей за столом','Праздник и музыку согласуйте заранее']},
 {id:'bor',name:'Бор',kind:'Банный дом',art:'bor',table:10,steam:6,beds:6,
 lead:'Днём можно собраться вдесятером. На ночь остаются шестеро. Время растопки стоит обсудить отдельно.',
 rates:demos([{id:'bor-day',unit:'day' as const,amount:18000,min:1,caption:'24 часа в доме, из них 3 часа парной'}]),
 photos:roomPhotos('bor',['Парная с видом на лес','Гостиная у террасы','Спальня']),
 included:['towel','wrap','slides'],conditions:['Дом на 24 часа','Три часа парной в стоимости','На ночь до шести гостей']}
])
export const baths=collection<Bath>([],bathExamples,slots.baths)
export const byId=(id:string)=>baths.find(x=>x.id===id)
export const currency=(n:number)=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽'
export const rateText=(r:Rate)=>r.amount==null?'Уточнить стоимость':currency(r.amount)+(r.unit==='hour'?' / ч':' / сутки')
export const minimum=(r:Rate)=>r.unit==='day'?(r.min===1?'24 часа':'От '+r.min+' сут.'):'От '+r.min+' ч'
export const occasions=demos([
 {id:'duo',title:'Для двоих',sub:'Парная в «Липе»',icon:'pair',target:'lipa'},
 {id:'friends',title:'С друзьями',sub:'Сауна «Камень»',icon:'table',target:'kamen'},
 {id:'sleep',title:'С ночёвкой',sub:'Дом «Бор»',icon:'bed',target:'bor'},
 {id:'celebrate',title:'Праздник',sub:'Еда, гости, музыка',icon:'event',target:'celebration'}
])
export const about={
 desc:'В доме «Бор» у вашей компании четыре пространства. Перед поездкой уточните, где могут быть другие гости.',
 zones:['Парная с окном','Отдельная душевая','Гостиная у террасы','Спальни'],
 highlights:demos([
 {id:'private',icon:'key',title:'Только для вас',body:'Дом и парная на время аренды.'},
 {id:'shared',icon:'gate',title:'Общая территория',body:'Въезд и площадка для машин.'},
 {id:'extras',icon:'towel',title:'По запросу',body:'Веники и дополнительные часы парной.'}])
}
export const process=[
 ['Выбрать баню','Сравните места и условия.','house'],['Посчитать гостей','Укажите размер компании.','people'],
 ['Решить, надолго ли','Часы или сутки.','clock'],['Предложить дату','Можно пока без даты.','calendar'],
 ['Добавить пожелания','Комплект, праздник, время.','pen'],['Скопировать текст','Отправьте его сами.','copy']
] as const
export const stories=demos([
 {id:'friends',body:'Нас было восемь. За столом сели вместе, в парную ходили по четверо.'},
 {id:'sleep',body:'На ночь остались шестеро. Заранее спросили, на сколько часов растопят баню.'}
])
export const questions=demos([
 {id:'children',title:'Можно ли приехать с детьми?',body:'Возрастные условия зависят от площадки. При запросе назовите возраст детей и уточните, какие зоны доступны.',ask:'Какие возрастные условия действуют для детей?'},
 {id:'food',title:'Можно ли привезти свою еду?',body:'Спросите, разрешены ли свои продукты, где можно их хранить и какую посуду взять с собой.',ask:'Можно ли привезти свою еду и есть ли посуда?'},
 {id:'celebration',title:'Как договориться о празднике?',body:'Напишите, что за повод, сколько человек придёт и планируете ли вы музыку. Отдельно уточните часы тишины и правила для гостей.',ask:'Планируем праздник. Какие условия для компании и можно ли включать музыку?'},
 {id:'night',title:'Кто сможет остаться на ночь?',body:'Сравните места для гостей и для сна. Например, в «Бору» за столом помещаются десять человек, а спальных мест шесть. Спросите и про часы парной.',ask:'Сколько спальных мест и на сколько часов включена парная?'},
 {id:'extend',title:'Можно ли продлить аренду?',body:'Продление зависит от расписания и тарифа. Уточните у администратора, до какого часа можно остаться и сколько стоит дополнительное время.',ask:'Можно ли продлить аренду и как оплачивается дополнительное время?'},
 {id:'move',title:'Что будет, если перенести встречу?',body:'До внесения предоплаты попросите условия переноса и возврата. Смена даты в черновике не меняет договорённость с администратором.',ask:'Пришлите, пожалуйста, условия переноса даты и возврата предоплаты.'}
])
export const noteTopics=[...questions.map(({id,ask})=>({id,ask})),{id:'kit',ask:'Что входит в стоимость, а что привезти с собой?'},{id:'road',ask:project.contacts.arrival}]
export const areaNames=['Парная','Душевая','Место для отдыха']
export const locations:{id:string;arrival:string;address:string|null;hours:string|null;phone:string|null}[]=[
 {id:'main',arrival:project.contacts.arrival,address:project.contacts.address,hours:project.contacts.hours,phone:project.contacts.phone}
]
export const extraAbout:{id:string;title:string;description:string}[]=[]
export const examples=demos([{id:'evening',bathId:'kamen',hours:3}])
export const subjectRoom=byId('bor')??baths[0]
export const defaultRoom=byId('kamen')??baths[0]

