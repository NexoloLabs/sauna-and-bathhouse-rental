import {byId,currency,noteTopics,type Unit} from './catalog.ts'
export type FormState={room:string;rate:string;unit:Unit;guests:string;duration:string;date:string;time:string;notes:string;topics:string[]}
export const empty:FormState={room:'',rate:'',unit:'hour',guests:'',duration:'',date:'',time:'',notes:'',topics:[]}
export function choose(s:FormState,id:string,rateId?:string):FormState{
 const room=byId(id), rate=room?.rates.find(x=>x.id===rateId)??room?.rates[0]
 if(room?.id===s.room&&rate?.id===s.rate)return s
 return {...s,room:room?.id??'',rate:rate?.id??'',unit:rate?.unit??s.unit,duration:rate?String(rate.min):''}
}
export const toggle=(a:string[],i:string)=>a.includes(i)?a.filter(x=>x!==i):[...a,i]
export const n=(v:string)=>/^[1-9][0-9]*$/.test(v)&&Number.isSafeInteger(+v)?+v:0
export const isoDate=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
export const dateText=(s:FormState)=>!s.date&&!s.time?'Дату и время уточняем':[s.date?s.date.split('-').reverse().join('.'):'Дату уточняем',s.time||'время уточняем'].join(', ')
export const durationText=(s:FormState)=>s.duration?s.duration+(s.unit==='hour'?' ч':' сут.'):'по договорённости'
export function inspect(s:FormState,now:Date){
 const bath=byId(s.room),rate=bath?.rates.find(r=>r.id===s.rate),guests=n(s.guests),length=n(s.duration)
 const problems:Partial<Record<'date'|'guests'|'duration'|'time',string>>={}
 if(!guests||guests>999)problems.guests='Укажите число гостей от 1 до 999.'
 if(s.duration&&(!length||length>999))problems.duration='Введите целое число от 1 до 999 или оставьте поле пустым.'
 if(s.date&&(s.date<isoDate(now)||Number.isNaN(Date.parse(s.date))||s.date.length!==10))problems.date='Выберите сегодняшнюю или будущую дату.'
 if(!problems.date&&s.time&&s.date===isoDate(now)&&s.time<now.toTimeString().slice(0,5))problems.time='Выберите время позже или другую дату.'
 const notices=[]
 if(rate&&length>0&&length<rate.min)notices.push('Срок короче минимума. Возможна ли аренда на это время?')
 if(bath&&guests>bath.table)notices.push('Гостей больше, чем мест. Какой вариант подойдёт всей компании?')
 if(bath&&s.unit==='day'&&guests>bath.beds&&guests<=bath.table)notices.push('Уточните, пожалуйста, условия ночёвки: гостей больше, чем спальных мест.')
 const total=rate?.amount&&length&&guests&&!notices.length&&!Object.keys(problems).length?rate.amount*length:null
 const share=total?total/guests:null
 return {bath,rate,guests,length,problems,notices,total,share}
}
export function summary(s:FormState,now:Date){
 const {bath,total,notices,rate}=inspect(s,now)
 return [
 'Здравствуйте! '+(bath?'Хотим уточнить условия аренды: «'+bath.name+'».':'Помогите подобрать баню.'),
 'Гостей: '+(n(s.guests)?s.guests:'уточним')+'. Срок: '+durationText(s)+'.',
 'Когда: '+dateText(s)+'.',
 rate?'Вариант: '+rate.caption+'.':'',
 total?'Сумма в примере: '+currency(total)+' за весь зал. Уточните, пожалуйста, реальную стоимость.':'Сколько будет стоить аренда?',
 ...notices,
 ...s.topics.map(id=>noteTopics.find(t=>t.id===id)?.ask),
 s.notes.trim(),
 'Данные условий примерные, это не бронирование.'
 ].filter(Boolean).join('\n')
}
