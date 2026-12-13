import type {ReactNode} from 'react';
const icons:Record<string,ReactNode>={
 two:<><path d="M5 26h34l-2 7a7 7 0 0 1-7 5H14a7 7 0 0 1-7-5ZM3 26v-3h38v3zM10 38v3m24-3v3M9 22v-3a5 5 0 0 1 5-5h1.5a5 5 0 0 1 5 5v3m3 0v-3a5 5 0 0 1 5-5H30a5 5 0 0 1 5 5v3"/><circle cx="15" cy="8" r="4"/><circle cx="29" cy="8" r="4"/><path d="M13 30h18m-14 4h10"/></>,
 family:<><path d="M3 19 22 4l19 15M7 16v23h30V16M14 39v-7a8 8 0 1 1 16 0v7M22 24V10M17 33h10m-5-7v13"/><circle cx="22" cy="17" r="4"/></>,
 friends:<><path d="M19 11a5 5 0 1 1 10 0 5 5 0 1 1-10 0Zm-5 15v-1a9 9 0 0 1 16-5M4 35v-4a7 7 0 0 1 14 0v4M5 35h34M7 39h30M24 35v-4a7 7 0 0 1 14 0v4"/><circle cx="11" cy="19" r="4"/><circle cx="31" cy="19" r="4"/></>,
 party:<><path d="M22 40c-4-1 0-5-3-7s-2-3-2-6m10 11c0-5 5-4 3-10M15 5C2 4 2 22 15 26c13-4 13-21 0-21Zm-1 21-2 3h6l-2-3M11 10a6 6 0 0 0-2 6m14 7q2 5 7 6c13-4 13-21 0-21a9 9 0 0 0-6 2m4 20-1 2h6l-1-3M34 14a5 5 0 0 1 1 6"/></>,
 key:<><circle cx="15" cy="15" r="10"/><circle cx="12" cy="12" r="3"/><path d="m18 25 15 15 5-1 1-6-4-1-1-4-4-1-5-6"/></>,
 bench:<><path d="M5 33h34v5H5zm3 0V22h15v11m16 0V22H23M8 27h31M12 38v3m23-3v3M15 18c-6-5 4-6-1-13m9 13c-6-5 4-6-1-13m9 13c-6-5 4-6-1-13"/></>,
 leaf:<><path d="M37 5C28 9 3 2 9 34c25 7 26-12 28-29ZM4 40 29 15M20 24l-1-9m-4 15 11-2"/></>,
 calendar:<><rect x="5" y="9" width="34" height="30" rx="4"/><path d="M13 5v8m18-8v8M6 17h32M12 23h3m5 0h3m5 0h3M12 30h3m5 0h3"/></>,
 clock:<><circle cx="22" cy="22" r="17"/><path d="M22 11v12l7 4M10 22h1m22 0h1"/></>,
 towel:<><rect x="7" y="6" width="24" height="33" rx="3"/><path d="M31 6a6 6 0 0 1 6 6v19h-6M7 30h24M7 34h24M14 11v14"/></>,
 table:<><path d="M4 17h36v5H4zm4 5v16h4V22m20 0v16h4V22M11 10h10v7H11zm12 2h2v3h-2M5 38h34"/></>,
 bed:<><path d="M5 10v28m34-15v15M5 30h34M5 25h34v5M9 25v-6a4 4 0 0 1 8 0v6m4 0v-8h11a7 7 0 0 1 7 7"/></>,
 check:<><rect x="8" y="7" width="28" height="33" rx="4"/><path d="m15 23 5 5 9-11M18 5h8v6h-8z"/></>,
 arrow:<path d="M10 34 34 10M12 10h22v22"/>,
 right:<path d="M4 22h35M28 11l11 11-11 11"/>,
 tick:<path d="m9 22 8 8 18-18"/>,
 close:<path d="M9 9l26 26M9 35 35 9"/>,
 menu:<path d="M6 15h32M6 29h32"/>,
};
export function Icon({id}:{id:string}){
 const small=['arrow','right','close','menu','tick'].includes(id);
 return <svg className={'icon i-'+id} viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth={small?2.45:1.55} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[id]}</svg>
}
export function Disk(){return <span className="disk"><Icon id="arrow"/></span>}
