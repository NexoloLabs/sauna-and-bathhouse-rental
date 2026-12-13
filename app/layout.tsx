import type {Metadata} from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/unbounded';
import './style.css';
import {brand,description,headline} from './model';
export const metadata:Metadata={
 title: brand+' — '+headline.join(' '),
 description, robots:{index:false,follow:false}
};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="ru"><body>{children}</body></html>
}
