'use client'
import {useSyncExternalStore} from 'react'
import {empty,choose,toggle,type FormState} from './logic'
import {byId} from './catalog'
type Panel={id:'details';room:string;index:number}|{id:'menu'}|{id:'message';channel:string}|{id:'invitation'}
type Store={fields:FormState;panel:Panel|null}
const initial:Store={fields:empty,panel:null}
let current=initial
const subs=new Set<()=>void>()
function listen(fn:()=>void){subs.add(fn);return ()=>{subs.delete(fn)}}
function apply(patch:Partial<Store>){current={...current,...patch};subs.forEach(f=>f())}
export const useFields=()=>useSyncExternalStore(listen,()=>current.fields,()=>initial.fields)
export const usePanel=()=>useSyncExternalStore(listen,()=>current.panel,()=>initial.panel)
export const setFields=(patch:Partial<FormState>)=>apply({fields:{...current.fields,...patch}})
export const setRoom=(id:string,rate?:string)=>apply({fields:choose(current.fields,id,rate)})
export const toggleField=(key:'topics'|'packed',id:string)=>setFields({[key]:toggle(current.fields[key],id)})
let origin:HTMLElement|null=null
let pending:(()=>void)|undefined
let waiting=false
function finish(){
 const last=origin,go=pending
 origin=null;pending=undefined;waiting=false
 apply({panel:null})
 window.removeEventListener('popstate',finish)
 requestAnimationFrame(()=>{if(go)go();else last?.focus({preventScroll:true})})
}
export function show(p:Panel){
 if(!current.panel){
  origin=document.activeElement as HTMLElement
  try{
   history.pushState({sheet:true},'',location.href)
   window.addEventListener('popstate',finish,{once:true})
  }catch{ /* The dialog still has dedicated Close and Back controls. */ }
 }
 apply({panel:p})
}
export function hide(then?:()=>void){
 if(waiting)return
 if(!current.panel){then?.();return}
 pending=then
 if(history.state?.sheet){
  waiting=true
  history.back()
  window.setTimeout(()=>{if(waiting)finish()},650)
 }else finish()
}
export function jump(id:string){
 const target=document.getElementById(id)
 if(!target)return
 if(target instanceof HTMLDetailsElement)target.open=true
 if(!document.dispatchEvent(new CustomEvent('stay:navigate',{cancelable:true,detail:target})))return
 if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1')
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'start'})
}
export function select(id:string,rate?:string){
 setRoom(id,rate)
 hide(()=>jump('visit-request'))
}
export function occasion(target:string){
 if(byId(target))show({id:'details',room:target,index:0})
 else hide(()=>jump('faq-'+target))
}

