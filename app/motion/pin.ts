/* This entire module (including GSAP) is a desktop-only import.
   The stage is native sticky. A single scroll signal evaluates object tracks;
   no scroll capture, snapping, scrub delay or whole-section transforms. */
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

export type Held={at:(node:Element)=>number|null;read:()=>number;dispose:()=>void}
const view=(node:Element,q:string)=>Array.from(node.querySelectorAll<HTMLElement>(q))
const shift=(x=0,y=0)=>({x,y,opacity:0})
const settled={x:0,y:0,opacity:1}
function build(catalog:HTMLElement,example:HTMLElement,rates:HTMLElement,range:number[]){
 const [start,examplesIn,examplesOut,end]=range
 const first=(p:number)=>gsap.utils.mapRange(.19,.43,start,examplesIn,p)
 const last=(p:number)=>gsap.utils.mapRange(.54,.79,examplesOut,end,p)
 const line=gsap.timeline({paused:true,defaults:{ease:'sine.inOut',lazy:false}})
 // Normalized master length. Holds are deliberately empty of active tweens.
 line.to({p:0},{p:1,duration:1,ease:'none'},0)
 function leave(node:Element,sel:string,a:number,b:number,x:number,y:number){
  const targets=view(node,sel)
  if(targets.length)line.to(targets,{...shift(x,y),duration:first(b)-first(a)},first(a))
 }
 function arrive(node:Element,sel:string,a:number,b:number,x:number,y:number){
  const targets=view(node,sel)
  if(targets.length)line.fromTo(targets,shift(x,y),{...settled,duration:last(b)-last(a)},last(a))
 }
 leave(catalog,'.title',.19,.268,0,-12)
 leave(catalog,'.section-lead .pill',.207,.276,10,-3)
 leave(catalog,'.note',.232,.303,0,6)
 const cards=view(catalog,'.bath-card')
 cards.forEach((card,i)=>{
  const house=card.querySelector<HTMLElement>('.facade')!
  const stagger=(cards.length<=1?0:i/(cards.length-1))*.026
  const side=house.classList.contains('kamen')?-1:1
  // Always interpolate in one polygon coordinate system; zero without
  // a percent unit would make intermediate polygons invalid in Chromium.
  const peak=house.classList.contains('lipa')?40:58
  const path=(x:number,y:number,z:number)=>
   'polygon(0% 0%, '+peak+'% 0%, 100% 0%, 100% '+x+'%, '+peak+'% '+y+'%, 0% '+z+'%)'
  const middle=peak===40?path(72,32,68):side===1?path(51,51,51):path(65,52,32)
  line.fromTo(house,{clipPath:path(100,100,100)},{clipPath:middle,duration:first(.264)-first(.206),ease:'sine.in'},first(.206+stagger))
  line.fromTo(house,{clipPath:middle},{immediateRender:false,clipPath:path(0,0,0),duration:first(.327)-first(.264),ease:'sine.out'},first(.264+stagger))
  line.to(card,{backgroundColor:'rgba(238,235,230,0)',duration:first(.311)-first(.221)},first(.221+stagger))
  const edge=house.querySelector('.edge')!
  line.to(edge,{x:-side*11,y:3,duration:first(.292)-first(.205)},first(.205+stagger))
  line.to(house.querySelector('.tree'),{x:side*6,duration:first(.31)-first(.21)},first(.21+stagger))
  leave(card,'.room-name',.225+stagger,.302+stagger,-side*9,0)
  leave(card,'.capacity',.228+stagger,.303+stagger,0,5)
  leave(card,'.card-price',.238+stagger,.31+stagger,side*8,3)
  leave(card,':scope > small',.24+stagger,.313+stagger,0,3)
 })
 line.to(catalog,{borderTopColor:'transparent',duration:first(.28)-first(.191)},first(.191))
 // A stationary paper plane is common to all three approved compositions.
 // The charcoal example ribbon is a separate foreground object.
 const stripe=example.querySelector<HTMLElement>('.example')!
 line.fromTo(stripe,{'--spread':0},{'--spread':1,duration:first(.361)-first(.274)},first(.274))
 line.to(stripe,{'--spread':0,duration:last(.692)-last(.599)},last(.599))
 const units=view(stripe,'dl>div')
 units.forEach((unit,i)=>{
  const offset=i/Math.max(units.length-1,1)*.036
  line.fromTo(unit,{opacity:0},{opacity:1,duration:first(.381)-first(.337)},first(.337+offset))
  line.fromTo(unit.querySelector('svg'),{y:9,x:-3},{y:0,x:0,duration:first(.395)-first(.337)},first(.337+offset))
  line.fromTo(view(unit,'dt,dd'),{x:8,opacity:0},{x:0,opacity:1,duration:first(.394)-first(.35)},first(.35+offset))
  line.to(unit.querySelector('svg'),{y:-4,x:-7,duration:last(.601)-last(.54)},last(.54+offset))
  line.to(view(unit,'dt,dd'),{x:-7,duration:last(.61)-last(.553)},last(.553+offset))
  line.to(unit,{opacity:0,duration:last(.607)-last(.55)},last(.55+offset))
 })
 line.fromTo(view(example,'small'),{opacity:0},{opacity:1,duration:first(.356)-first(.322)},first(.322))
 line.to(view(example,'small'),{opacity:0,duration:last(.656)-last(.608)},last(.608))
 line.fromTo(rates,{borderTopColor:'transparent'},{borderTopColor:'#e1dcd6',duration:last(.65)-last(.569)},last(.569))
 arrive(rates,'.title',.552,.621,-14,0)
 const rows=view(rates,'.rate')
 rows.forEach((row,i)=>{
  const offset=i/Math.max(rows.length-1,1)*.042
  line.fromTo(row,{borderTopColor:'transparent'},{borderTopColor:'#e1dcd6',duration:last(.72)-last(.66)},last(.66+offset))
  arrive(row,'h3',.61+offset,.69+offset,-11,0)
  arrive(row,'.term',.645+offset,.723+offset,0,6)
  arrive(row,'.fee',.68+offset,.735+offset,0,-5)
  arrive(row,'.pill',.693+offset,.748+offset,-9,0)
 })
 arrive(rates,'.tail,.note',.726,.787,0,4)
 return line
}
export function attach(wrapper:HTMLElement):Held{
 const stage=wrapper.querySelector<HTMLElement>('.compare-stage')!
 // We may arrive from the unfolded choreography while this area is
 // below the fold. Disarm those local CSS channels before GSAP records
 // its baselines, otherwise a first render can inherit a dimmed CTA.
 for(const node of view(stage,'[data-flow]')){
  node.style.removeProperty('--pass')
  node.removeAttribute('data-flow')
 }
 const sections=view(stage,':scope > section')
 const [c,e,r]=sections
 const [a,b,z]=sections.map(s=>s.offsetHeight)
 const pad=Math.min(84,Math.round(innerHeight*.08))
 const shell=Math.max(Math.max(a,b,z)+pad,Math.floor(Math.min(innerHeight,window.visualViewport?.height||innerHeight))-28)
 const travel=Math.round(a*1.25+b*.9+z*1.15)
 const cuts=[a*.49/travel,b*.77/travel,z*.62/travel]
 const p1=gsap.utils.clamp(.165,.23,cuts[0]), p4=1-gsap.utils.clamp(.17,.234,cuts[2])
 const mid=gsap.utils.clamp(.09,.145,cuts[1])
 const p2=p1+(p4-p1-mid)*.4898,p3=p2+mid
 const range=[p1,p2,p3,p4]
 const stops=[p1*.54,(p2+p3)/2,(p4+1)/2]
 const active=(i:number,yes:boolean)=>{
  if(sections[i].inert===yes)sections[i].inert=!yes
 }
 let phase=''
 function handle(p:number){
  const tag=p<=p1?'baths':p<p2?'compare':p<=p3?'example':p<p4?'prices':'rates'
  if(tag===phase)return
  phase=tag
  wrapper.dataset.phase=tag
  active(0,tag==='baths')
  active(1,tag==='example')
  active(2,tag==='rates')
 }
 wrapper.style.setProperty('--extent',shell+travel+'px')
 wrapper.style.setProperty('--stage',shell+'px')
 wrapper.dataset.held='true'
 wrapper.dataset.intervals=range.map(n=>n.toFixed(5)).join(',')
 wrapper.dataset.travel=String(travel)
 let controller:ScrollTrigger
 const origin=()=>wrapper.getBoundingClientRect().top+scrollY-14
 let start=origin()
 const ctx=gsap.context(()=>{
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.enable()
  const line=build(c,e,r,range)
  // Initialize the independent paths once in the same JS task; this
  // ensures the very first reading pose uses the same layer ownership
  // and rasterization as returning to it after a full reverse.
  line.progress(1,true).progress(0,true)
  controller=ScrollTrigger.create({
   id:'comparison',trigger:wrapper,start:()=>start=origin(),end:()=>origin()+travel,
   animation:line,scrub:true,onUpdate:self=>handle(self.progress),
   onRefresh:self=>handle(self.progress)
  })
  controller.refresh()
  line.progress(controller.progress)
  handle(controller.progress)
 },stage)
 return {
  at(node){
   const n=sections.findIndex(el=>el.contains(node))
   return n<0?null:start+travel*stops[n]
  },
  read:()=>controller.progress,
  dispose(){
   controller.kill()
   ctx.revert()
   if(!ScrollTrigger.getAll().length)ScrollTrigger.disable(false)
   for(const s of sections)s.inert=false
   wrapper.style.removeProperty('--extent')
   wrapper.style.removeProperty('--stage')
   delete wrapper.dataset.held;delete wrapper.dataset.phase;delete wrapper.dataset.travel;delete wrapper.dataset.intervals
  }
 }
}
