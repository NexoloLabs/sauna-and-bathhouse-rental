'use client'
import type {ImageLoaderProps} from 'next/image'
import {artSizes} from './art-sizes'

export default function loader({src,width}:ImageLoaderProps){
 const sizes=artSizes[src.slice(5,-5)]
 const found=sizes?.slice(2).find(w=>w>=width)
 return found?src.slice(0,-5)+'-'+found+'w'+src.slice(-5):src
}
