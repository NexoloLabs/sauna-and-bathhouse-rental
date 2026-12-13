import {project} from './catalog'
const signs:Record<string,string>={
 pair:'M3 27v7q0 8 10 8t10-8v-7m-20 0a10 3.5 0 1 1 20 0a10 3.5 0 1 1-20 0m17 0 4-20q1-3 3 0l-2 7M24 24l-4-1m6 0v5q1 7 9 7t9-7v-5m-18 0a9 3.5 0 1 1 18 0a9 3.5 0 1 1-18 0m15 0 3-18m-15 32q6 4 15 0M3 45h42',
 table:'M10 19h28l6 8H4zM4 27v3h40v-3m-36 3v11h3l2-11m27 0v11h-3l-2-11M4 34h40v3H4zM6 38v5m36-5v5M19 11h10l-2 8h-6zm10 1h2a2 2 0 0 1 0 4h-3M23 8q-2-2 0-5m4 5q-2-2 0-5',
 bed:'M2 23 24 6l22 17M6 21v19m36-19v19M6 27h5v-6h10q4 0 4 6h12q5 0 5 5v4H6zm1 5h35M12 41h24M14 24h7M24 12v5',
 event:'M3 27h42v4H3zM6 31v12m36-12v12M8 36h32M3 25h18m6 0h18M5 24q1-8 7-8t7 8m10 0q1-8 7-8t7 8m-31-8v-3m24 3v-3m-12 9V12m-2-2a3 3 0 0 0 4 0q1-2-2-6q-3 4-2 6M5 8l5 2m28 0 5-2',
 key:'M21 7a10 10 0 1 1-2 16L7 35v6h6v-4h5v-5h4l3-4m-3-15a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 45h42',
 gate:'M3 41h42M7 39V13l13-5v31m8 0V8l13 5v26M14 21v6m20-6v6M3 9l21-6 21 6',
 towel:'M11 18q-5-7 2-10h22q7 1 3 11m-7 0a5 5 0 1 1 6-7m-29 7h30q7 2 1 10H9q-8-4-1-10m23 10q-5-3 0-7h6M10 29q-9 5-2 11h29q8-2 2-11m-6 10q-6-3 1-7h4',
 house:'M3 22 24 5l21 17M8 20v22h32V20M20 42V27h8v15M13 22h3m16 0h3',
 people:'M18 18a6 6 0 1 1 12 0a6 6 0 1 1-12 0M12 41v-4q0-9 12-9t12 9v4zM12 13q-7 1-6 7t7 5m23-12q7 1 6 7t-7 5M3 39v-5q0-4 7-5m35 10v-5q0-4-7-5',
 bench:'M5 24h25v6H5zm25-10h13v6H30zm0 6v20M7 30v10m34-20v20M6 40h36M10 18q4-3 0-6t0-7m7 13q4-3 0-6t0-7',
 clock:'M5 24a19 19 0 1 1 38 0a19 19 0 1 1-38 0m19-13v13l9 5',
 tag:'M4 26 24 6h18v18L22 44zm25-11a3 3 0 1 0 6 0a3 3 0 1 0-6 0M13 27l8 8',
 calendar:'M6 10h36v32H6zM6 19h36M15 5v10M33 5v10M13 26h3m6 0h4m6 0h3M13 34h3m6 0h4',
 pen:'M7 41l3-11L34 6l8 8-24 24zm5-13 8 8m8-24 8 8M23 41h19',
 copy:'M15 16h26v27H15zM7 33V6h24',
 note:'M24 4a20 20 0 1 1 0 40a20 20 0 1 1 0-40m0 9v2m-4 6h4v13m-4 0h8',
 route:'M10 19a14 14 0 1 1 28 0q0 9-14 24Q10 28 10 19zm9 0a5 5 0 1 1 10 0a5 5 0 1 1-10 0',
 chat:'M9 34a17 17 0 1 1 14 6h-3L6 44zM16 20h16m-16 7h11',
 envelope:'M5 10h38v28H5zM5 11l19 15 19-15',
 call:'M9 6q-7 11 7 25t25 8l2-7-12-5-5 5q-8-5-11-11l4-5L15 5z',
 up:'M10 38 38 10M13 10h25v25',right:'M5 24h37L28 10m14 14L28 38',left:'M43 24H6l14-14M6 24l14 14',
 menu:'M5 13h38M5 24h38M5 35h38',close:'M9 9l30 30M9 39 39 9',
 plus:'M6 24h36M24 6v36',minus:'M6 24h36',tick:'M8 24l10 10 22-22',
 download:'M24 4v26L13 19m11 11 11-11M5 30v11h38V30',
 warning:'M24 4 3 43h42zM24 17v12m0 6v1'
}
const thick=new Set(['right','left','up','close','menu','plus','minus','tick','download','warning'])
export function Icon({id,className=''}:{id:string;className?:string}){
 return <svg aria-hidden="true" focusable="false" className={'icon '+className} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={thick.has(id)?3.1:1.75} strokeLinecap="round" strokeLinejoin="round"><path d={signs[id]??signs.note}/></svg>
}
export function Arrow({straight=false}:{straight?:boolean}){return <span className="arrow"><Icon id={straight?'right':'up'}/></span>}
export function Note({id,photo=false,price=false,children}:{id:string;photo?:boolean;price?:boolean;children?:React.ReactNode}){
 return <small className="note" id={'note-'+id}>{children??project.demo}{photo?' '+project.imageNote:''}{price?' '+project.priceNote:''}</small>
}
export function Title({cap,text,id}:{cap:string;text:string;id?:string}){return <div className="title"><span className="cap">{cap}</span><h2 id={id}>{text}</h2></div>}

