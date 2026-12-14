import {project} from '../catalog'

/* With scripting disabled (or this script blocked), there is no barrier.
   A failed bundle cannot strand an otherwise readable server page. */
const begin=`(function(){
 var d=document.documentElement;
 var nav=performance.getEntriesByType('navigation')[0];
 if(nav&&nav.type==='back_forward')return;
 d.dataset.arrival='preparing';
 // Begin decoding the actual, responsive hero while React is in flight.
 // The hydrated coordinator still verifies every resource and font.
 var decoded=window.entryDecoded=new WeakMap();
 document.addEventListener('DOMContentLoaded',function(){
  if(window.entryDecoded!==decoded)return;
  document.querySelectorAll('#hero img').forEach(function(img){
   if(!img.decode)return;
   var src=img.currentSrc||img.src;
   var ready=img.decode().then(function(){return true},function(){return false});
   decoded.set(img,{src:src,ready:ready});
  });
 },{once:true});
 window.entryLimit=setTimeout(function(){
  if(d.dataset.arrival==='preparing'){
   delete window.entryDecoded;
   delete d.dataset.arrival;
   d.dataset.arrivalResult='fallback_ready';
  }
 },12000);
})();`
export function ArrivalScript(){
 return <script dangerouslySetInnerHTML={{__html:begin}}/>
}
export function Airlock(){
 return <div id="airlock" role="region" aria-label={project.brand}>
  <div className="arrival-mark" aria-hidden="true"/>
  <span className="waiting" role="status" aria-busy="true">Загружаем первый экран</span>
  <div className="retry">
   <p role="alert">Не удалось загрузить первый экран.</p>
   <button type="button" className="pill light">Повторить</button>
   <button type="button" className="pill light continue">Открыть доступную часть</button>
  </div>
 </div>
}
