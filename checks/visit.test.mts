import {test} from 'node:test'
import assert from 'node:assert/strict'
import {baths,collection,items,project,slots} from '../app/catalog.ts'
import {choose,empty,inspect,invitation,isoDate,kit,summary,toggle} from '../app/logic.ts'

const clock=new Date(2028,10,12,10,30)
const chosen=(guests='8',duration='3',room='kamen')=>({...choose(empty,room),guests,duration})
test('example totals and rounding',()=>{
 const s=chosen()
 assert.equal(inspect(s,clock).total,7800)
 assert.equal(inspect(s,clock).share,975)
 assert.equal(inspect(chosen('4','2','lipa'),clock).total,3600)
 assert.equal(inspect(chosen('6','2','bor'),clock).total,36000)
 const fractional=invitation(chosen('7'),clock)
 assert.match(fractional.per,/около 1.114,29 ₽/)
 assert.match(invitation(s,clock).text,/975 ₽/)
})
test('over capacity, short duration, missing price or invalid input cannot create a quote',()=>{
 for(const s of [chosen('9'),chosen('1','1'),chosen('7','1','bor'),chosen('0'),chosen('1.5'),chosen('-1'),chosen('1',''),chosen('1','0'),chosen('1','1.25'),empty]){
  assert.equal(inspect(s,clock).total,null)
  assert.equal(inspect(s,clock).share,null)
  assert.equal(invitation(s,clock).cost,'Стоимость уточняем')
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
 const a={...chosen(),notes:'Будем с детьми.',packed:['slides'],topics:['children'],date:'2028-12-30'}
 const b=choose(a,'bor')
 assert.equal(b.duration,'1');assert.equal(b.unit,'day');assert.equal(b.rate,'bor-day')
 assert.equal(b.notes,a.notes);assert.equal(b.date,a.date)
 assert.deepEqual(b.topics,a.topics);assert.deepEqual(b.packed,a.packed)
 assert.ok(!summary(b,clock).includes('Камень'))
 const c=choose(b,'')
 assert.equal(c.rate,'');assert.equal(c.duration,'')
})
test('all subsets of the four-item bag form disjoint partitions at all baths',()=>{
 for(const room of baths.map(b=>b.id).concat(''))for(let i=0;i<16;i++){
  const packed=items.filter((_,idx)=>Boolean(i & 1<<idx)).map(x=>x.id)
  const {own,onSite,ask}=kit({...choose(empty,room),packed})
  assert.deepEqual(own.map(x=>x.id),packed)
  assert.equal(own.length+onSite.length+ask.length,items.length)
  assert.equal(new Set([...own,...onSite,...ask].map(x=>x.id)).size,items.length)
 }
 assert.deepEqual(toggle(toggle([],'kit'),'kit'),[])
})
test('private inquiry fields do not leak to the printable invitation',()=>{
 const s={...chosen(),notes:'private wish',packed:['towel','birch'],topics:['road','kit']}
 const request=summary(s,clock)
 assert.match(request,/private wish/);assert.match(request,/навигаторе/);assert.match(request,/полотенце, веник/)
 const card=invitation(s,clock).text
 assert.ok(!card.includes('private wish'));assert.ok(!card.includes('навигаторе'))
 assert.ok(card.includes('Бронь не подтверждена.'))
 assert.ok(card.includes('полотенце, веник'))
 assert.equal(project.contacts.channels.filter(c=>c.destination!==null).length,0)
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

