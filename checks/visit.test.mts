import {test} from 'node:test'
import assert from 'node:assert/strict'
import {collection,currency,project,slots} from '../app/catalog.ts'
import {choose,empty,inspect,isoDate,summary,toggle} from '../app/logic.ts'

const clock=new Date(2028,10,12,10,30)
const chosen=(guests='8',duration='3',room='kamen')=>({...choose(empty,room),guests,duration})
test('example totals and rounding',()=>{
 const s=chosen()
 assert.equal(inspect(s,clock).total,7800)
 assert.equal(inspect(s,clock).share,975)
 assert.equal(inspect(chosen('4','2','lipa'),clock).total,3600)
 assert.equal(inspect(chosen('6','2','bor'),clock).total,36000)
 const fractional=inspect(chosen('7'),clock)
 assert.equal(currency(fractional.share!),'1 114,29 ₽')
 assert.match(summary(s,clock),/7.800 ₽/)
})
test('over capacity, short duration, missing price or invalid input cannot create a quote',()=>{
 for(const s of [chosen('9'),chosen('1','1'),chosen('7','1','bor'),chosen('0'),chosen('1.5'),chosen('-1'),chosen('1',''),chosen('1','0'),chosen('1','1.25'),empty]){
  assert.equal(inspect(s,clock).total,null)
  assert.equal(inspect(s,clock).share,null)
  assert.ok(!summary(s,clock).includes('Сумма в примере:'))
 }
 assert.match(summary(chosen('9'),clock),/больше, чем мест/)
 assert.match(summary(chosen('1','1'),clock),/короче минимума/)
})
test('date and time express preferences only',()=>{
 assert.ok(inspect({...chosen(),date:'2027-01-01'},clock).problems.date)
 assert.ok(inspect({...chosen(),date:isoDate(clock),time:'09:45'},clock).problems.time)
 assert.deepEqual(inspect({...chosen(),date:isoDate(clock),time:'11:00'},clock).problems,{})
 assert.deepEqual(inspect({...chosen(),date:'',time:''},clock).problems,{})
})
test('room change clears old tariff and preserves user values',()=>{
 const a={...chosen(),notes:'Будем с детьми.',topics:['children'],date:'2028-12-30'}
 const b=choose(a,'bor')
 assert.equal(b.duration,'1');assert.equal(b.unit,'day');assert.equal(b.rate,'bor-day')
 assert.equal(b.notes,a.notes);assert.equal(b.date,a.date)
 assert.deepEqual(b.topics,a.topics)
 assert.ok(!summary(b,clock).includes('Камень'))
 const c=choose(b,'')
 assert.equal(c.rate,'');assert.equal(c.duration,'')
})
test('the draft includes only the selected questions, never presumed extras',()=>{
 const state=chosen()
 assert.deepEqual(toggle(toggle([],'children'),'children'),[])
 assert.deepEqual(Object.keys(state).sort(),['date','duration','guests','notes','rate','room','time','topics','unit'])
 const request=summary({...state,notes:'Пожелание',topics:['road','children']},clock)
 assert.match(request,/Пожелание/);assert.match(request,/навигаторе/);assert.match(request,/детей/)
 assert.ok(!summary(state,clock).includes('навигаторе'))
 assert.equal(summary(state,clock).split('\n').length,6)
})
test('example messages have no external destination',()=>{
 assert.ok(project.contacts.channels.every(c=>c.destination===null))
})
test('fill and overflow maintain identity and provenance',()=>{
 for(const c of new Set(Object.values(slots)))for(const v of [0,1,Math.max(0,c-1),c,c+1,15]){
  const fixtures=Array.from({length:c},(_,i)=>({id:'s'+i,origin:'illustrative' as const}))
  const verified=Array.from({length:v},(_,i)=>({id:'r'+i,origin:'verified' as const}))
  const out=collection<{id:string;origin:'verified'|'illustrative'}>(verified,fixtures,c)
  assert.equal(out.length,Math.max(c,v));assert.equal(out.filter(r=>r.origin==='verified').length,v)
  assert.equal(new Set(out.map(e=>e.id)).size,out.length)
 }
})
