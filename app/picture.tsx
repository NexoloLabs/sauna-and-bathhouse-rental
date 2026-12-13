'use client';
import Image, {type ImageProps} from 'next/image';
import {useState} from 'react';

// Only the chosen source is transferred. Widths include overlay bleed on narrow screens.
const layers:Record<string,{widths:number[],sizes:string}> = {
 land: {widths:[800,1280],sizes:'(max-width:699px) 163vw, (max-width:975px) 124vw, 100vw'},
 house:{widths:[480,820,1200],sizes:'(max-width:699px) 98vw, (max-width:975px) 72vw, 67.4vw'},
 pine: {widths:[320,540],sizes:'(max-width:699px) 40vw, 31vw'}
};
const editorial={widths:[415],sizes:'(max-width:699px) 90vw, (max-width:975px) 48vw, 41vw'};

export function Picture(props: ImageProps) {
 const [unavailable,fail] = useState(false);
 if(unavailable) return props.alt ? <span className="caption">{props.alt}</span> : null;
 const src=String(props.src);
 const key=src.split('/').pop()?.split('.')[0]??'';
 const known=['land','house','pine','fire','banya','sauna','home','steam','tea'].includes(key);
 const {widths,sizes}=layers[key]??editorial;
 const variants=widths.map(w=>src.replace('.webp','-'+w+'.webp')+' '+w+'w');
 return <picture>
  {known&&<source type="image/webp" sizes={sizes} srcSet={[...variants,src+' '+props.width+'w'].join(', ')}/>}
  <Image {...props} alt={props.alt} onError={()=>fail(true)}/>
 </picture>;
}
