import type {Metadata} from 'next'
import localFont from 'next/font/local'
import './base.css'
import './scenes.css'
import './responsive.css'
import './motion/stills.css'
import './motion/motion.css'
import './motion/optics.css'
import {ArrivalScript,Airlock} from './motion/Airlock'
import {Motion} from './motion/Motion'
import {project} from './catalog'

const onest=localFont({src:'./fonts/onest.woff2',variable:'--display',display:'swap',weight:'400 500',adjustFontFallback:false})
const golos=localFont({src:'./fonts/golostext.woff2',variable:'--body',display:'swap',weight:'400 600',adjustFontFallback:false})

export const metadata:Metadata={
 title:project.brand+' | '+project.heading,
 description:'Пример выбора бани для вашей компании. Сравните парные, места за столом и условия ночёвки, подготовьте запрос.',
 robots:{index:false,follow:false}
}
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="ru" className={onest.variable+' '+golos.variable} suppressHydrationWarning>
  <head><ArrivalScript/></head><body><Airlock/>{children}<Motion/></body>
 </html>
}
