'use client';

import {useEffect} from 'react';

// The subject, contact shadow and type stay put. Only the two nearer boughs move.
const clamp = (x:number) => Math.min(1,Math.max(0,x));
const ease = (x:number) => x*x*(3-2*x);

// Entries are tied to the photograph, not its order in the collection.
// Initial overscan, frame fraction to reveal, minimum approach in CSS px.
const windows:Record<string,[number,number,number]> = {
 fire:  [.084, .91, 158],
 banya: [.070, .72, 136],
 sauna: [.053, .88, 160],
 home:  [.064, .99, 174],
 steam: [.066, .82, 122],
 tea:   [.047, .97, 146],
};

export function Motion(){
 useEffect(()=>{
  const stage=document.querySelector<HTMLElement>('.hero');
  if(!stage||!window.matchMedia||!window.requestAnimationFrame) return;

  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(min-width:976px) and (hover:hover) and (pointer:fine)');
  const html=document.documentElement;
  const controller=new AbortController();
  const options={signal:controller.signal,passive:true};
  const sheet=document.querySelector<HTMLDialogElement>('.sheet');
  const left=stage.querySelector<HTMLImageElement>('.pine-left');
  const right=stage.querySelector<HTMLImageElement>('.pine-right');
  const near=stage.querySelector<HTMLImageElement>('.house img');
  const land=stage.querySelector<HTMLImageElement>('.land');
  const layers=[left,right,land,near];
  const frames=Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'),frame=>({
   frame, img:frame.querySelector('img'),
   window:windows[frame.dataset.scene!]??[.045,.84,145],
  }));
  const ready=new WeakMap<HTMLImageElement,string>();
  const loaded=(el:HTMLImageElement|null):el is HTMLImageElement=>
   !!el && el.isConnected && el.complete && el.naturalWidth>0 && ready.get(el)===el.currentSrc;

  let pointer=0, layout=0, last=0;
  let x=0, y=0, goalX=0, goalY=0;
  let suspended=false;
  const enabled=()=>!media.matches&&!suspended&&!document.hidden&&!controller.signal.aborted;
  function reset(){
   cancelAnimationFrame(pointer);
   x=y=goalX=goalY=pointer=last=0;
   left?.style.removeProperty('translate');
   right?.style.removeProperty('translate');
  }
  function stop(){
   reset();cancelAnimationFrame(layout);layout=0;
   delete html.dataset.hvMouse;
   for(const {img} of frames) img?.style.removeProperty('scale');
  }
  function step(now:number){
   pointer=0;
   if(!enabled()||!fine.matches||!layers.every(loaded)){reset();return}
   const easeBy=1-Math.exp(-Math.min(50,last?now-last:16)/92);
   x+=(goalX-x)*easeBy;y+=(goalY-y)*easeBy;last=now;
   const close=Math.max(Math.abs(x-goalX),Math.abs(y-goalY)) < .003;
   if(close){x=goalX;y=goalY;last=0}
   if(close&&x===0&&y===0){reset();return}
   left!.style.translate=(8*x).toFixed(2)+'px '+(5*y).toFixed(2)+'px';
   right!.style.translate=(14*x).toFixed(2)+'px '+(8*y).toFixed(2)+'px';
   if(!close) pointer=requestAnimationFrame(step);
  }
  function recenter(){
   goalX=goalY=0;
   if(pointer===0&&(x||y)) pointer=requestAnimationFrame(step);
  }
  function input(e:PointerEvent){
   if(!enabled()){stop();return}
   if(e.pointerType!=='mouse'||!fine.matches){
    delete html.dataset.hvMouse;
    reset();return
   }
   if(!html.dataset.hvMouse) html.dataset.hvMouse='true';
   if(sheet?.open||!stage!.contains(e.target as Node)||!layers.every(loaded)){
    recenter();return
   }
   const b=stage!.getBoundingClientRect();
   goalX=2*clamp((e.clientX-b.left)/b.width)-1;
   goalY=2*clamp((e.clientY-b.top)/b.height)-1;
   if(!pointer)pointer=requestAnimationFrame(step);
  }

  // Local scroll windows. Read geometry together, then write only the image scale;
  // an interrupted scroll, anchor jump or reverse reaches the matching pose directly.
  function present(){
   layout=0;
   if(!enabled()){stop();return}
   const vh=innerHeight;
   const extent=document.documentElement.scrollHeight;
   const hidden=stage!.getBoundingClientRect().bottom<=0;
   const work=frames.map(({frame,img,window:settings})=>{
    if(!loaded(img)) return {img,value:''};
    const b=frame.getBoundingClientRect();
    const [amount,windowSize,minimum]=settings;
    const available=Math.max(1,extent-scrollY-b.top-8);
    const reach=Math.min(available,vh*.62,Math.max(b.height*windowSize,minimum));
    const remaining=1-ease(clamp((vh-b.top)/reach));
    const ratio=fine.matches?1:.53;
    return {img,value:remaining>.0001?(1+remaining*amount*ratio).toFixed(5):''};
   });
   if(hidden||!fine.matches||!layers.every(loaded)) reset();
   for(const {img,value} of work) if(img&&img.style.scale!==value) img.style.scale=value;
  }
  function refresh(){
   if(!enabled()){stop();return}
   if(!layout)layout=requestAnimationFrame(present);
  }
  function resetProfile(){stop();refresh()}
  function decode(img:HTMLImageElement){
   const src=img.currentSrc;
   if(!src||!img.complete||!img.naturalWidth||ready.get(img)===src)return;
   const done=()=>{
    if(!controller.signal.aborted&&img.isConnected&&img.currentSrc===src){
     ready.set(img,src);refresh()
    }
   };
   if(img.decode) void img.decode().then(done,()=>{if(!controller.signal.aborted)refresh()});
   else done();
  }
  for(const img of [...layers,...frames.map(f=>f.img)]){
   if(!img) continue;
   img.addEventListener('load',()=>decode(img),options);
   img.addEventListener('error',()=>{ready.delete(img);resetProfile()},options);
   decode(img);
  }
  window.addEventListener('pointermove',input,options);
  window.addEventListener('pointerdown',input,options);
  stage.addEventListener('pointerleave',recenter,options);
  window.addEventListener('pointercancel',recenter,options);
  window.addEventListener('blur',recenter,options);
  document.addEventListener('visibilitychange',resetProfile,options);
  window.addEventListener('pagehide',()=>{suspended=true;stop()},options);
  window.addEventListener('pageshow',()=>{suspended=false;resetProfile()},options);
  window.addEventListener('scroll',refresh,options);
  window.addEventListener('resize',resetProfile,options);
  window.visualViewport?.addEventListener('resize',resetProfile,options);
  media.addEventListener('change',resetProfile,options);
  fine.addEventListener('change',resetProfile,options);
  const resize=window.ResizeObserver?new ResizeObserver(refresh):null;
  resize?.observe(document.body);
  const modal=new MutationObserver(()=>{if(sheet?.open)recenter()});
  if(sheet)modal.observe(sheet,{attributes:true,attributeFilter:['open']});
  void document.fonts?.ready.then(refresh);
  refresh();
  return()=>{controller.abort();resize?.disconnect();modal.disconnect();stop()};
 },[]);
 return null;
}
