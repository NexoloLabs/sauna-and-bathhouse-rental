export const brand = 'ХВОЯ';
export const headline = ['Бани и сауны','на несколько часов','или на сутки'] as const;
export const description = 'Выберите формат отдыха и составьте запрос на аренду для своей компании.';
export const mainAction = 'Составить запрос';
export const links = [
  ['Выбор бани','vybor'],['Форматы','formaty'],['Условия','usloviya'],
  ['Вопросы','voprosy'],['Подготовка','podgotovka']
] as const;
export const occasions = [
  {id:'two', icon:'two',title:'Вдвоём',text:'Тихий вечер в отдельной парной.',request:'Планируем отдохнуть вдвоём.'},
  {id:'family',icon:'family',title:'С семьёй',text:'Место за столом для каждого и время без спешки.',request:'Хотим приехать семьёй.'},
  {id:'friends',icon:'friends',title:'С друзьями',text:'Общая гостиная для пауз между заходами.',request:'Собираемся с друзьями.'},
  {id:'party',icon:'party',title:'На праздник',text:'Ужин в своём кругу или встреча с ночёвкой.',request:'Хотим отметить праздник.'},
] as const;
export const features = [
  ['key','Приватность','Будет ли вся территория в вашем распоряжении?'],
  ['bench','Вместимость','Сколько человек могут париться одновременно?'],
  ['leaf','Парение','Можно ли поддавать воду на камни и брать веник?']
] as const;
export type Format = {id:string; name:string; picture:string; detail:string; alt:string; phrase:string; ask:string};
export const formats: Format[] = [
  {id:'banya',name:'Русская баня',picture:'banya',detail:'Для тех, кто любит влажный пар и веник.',alt:'Деревянная баня с высокой двускатной крышей среди елей',phrase:'русскую баню',ask:'Можно ли со своим веником и как заказать растопку к приезду?'},
  {id:'sauna',name:'Сауна',picture:'sauna',detail:'Для сухого жара и коротких заходов.',alt:'Небольшая остеклённая сауна у берёзовой рощи',phrase:'сауну',ask:'Какой режим прогрева доступен и где можно освежиться между заходами?'},
  {id:'home',name:'Дом с парной',picture:'home',detail:'Для долгого вечера с ужином и ночёвкой.',alt:'Дом с открытой террасой и отдельным крылом для отдыха',phrase:'дом с парной',ask:'Сколько спальных мест и входит ли парная в аренду дома?'}
];
export const terms = [
  ['calendar','День недели','Будни или выходные'],['clock','Длительность','Часы или сутки'],
  ['friends','Число гостей','Основные и дополнительные'],['towel','Принадлежности','Без доплаты или в аренду']
] as const;
export const questions = [
  ['calendar','Время','Когда заезд и во сколько нужно освободить баню?'],
  ['clock','Прогрев','Баню подготовят заранее или растопка займёт часть сеанса?'],
  ['key','Территория','Есть ли общие зоны для гостей соседних домов?'],
  ['table','Ужин','Можно ли привезти еду и есть ли посуда на всех?'],
  ['bed','Ночёвка','Есть ли отдельные комнаты и постельное бельё?'],
  ['check','Отмена','Как перенести встречу и когда вернут предоплату?']
] as const;
export const panels = [
  {id:'steam',image:'steam',title:'Парная и полки',alt:'Печь с камнями и деревянные полки у окна',text:'За столом могут поместиться все, а в парной придётся меняться. Уточните разницу заранее.',action:'Уточнить вместимость',question:'Сколько человек поместится за общим столом и сколько в парной за один заход?'},
  {id:'tea',image:'tea',title:'Что взять с собой',alt:'Стол с чайником, мягкий диван и вид на лес',text:'Узнайте, что выдадут на месте, а что стоит положить в сумку до поездки.',action:'Спросить о вещах',question:'Нужно ли взять свои полотенца, тапочки и веники? Что входит в стоимость?'}
] as const;
export const notes = 'Примеры интерьеров и зданий показаны для иллюстрации. Наличие и условия уточняйте у владельца.';
export const contacts: {phone:string|null, address:string|null} = {phone:null,address:null};
export function getFormat(id:string) {return formats.find(x=>x.id===id);}
export type Plan = {occasion:string;kind:string;people:string;date:string;time:string;duration:string;extra:string;asks:string[]};
export const empty:Plan = {occasion:'',kind:'',people:'',date:'',time:'',duration:'',extra:'',asks:[]};
export function formatDate(v:string){return v.split('-').reverse().join('.')}
export function draft(p:Plan){
 const kind=getFormat(p.kind),who=occasions.find(x=>x.id===p.occasion);
 return ['Здравствуйте!',who?.request, kind?'Хотим арендовать '+kind.phrase+'.':'Подскажите, какой формат аренды нам подойдёт?',
  [p.date&&'Желаемая дата: '+formatDate(p.date),p.time&&'Начало: '+p.time,p.duration&&'Срок: '+p.duration,p.people&&'Гостей: '+p.people].filter(Boolean).join(' · '),
  kind?.ask,...p.asks.map(id=>panels.find(x=>x.id===id)?.question),p.extra.trim(),'Свободно ли это время? Сколько будет стоить аренда и что входит в сумму?'].filter(Boolean).join('\n')
}
