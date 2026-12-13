/** @type {import('next').NextConfig} */
const config = {
  experimental:{cpus:2},
  poweredByHeader:false,
  devIndicators:false,
  images:{loader:'custom',loaderFile:'./app/loader.ts',qualities:[75,88,92,96],formats:['image/webp'],deviceSizes:[360,430,640,750,828,960,1080,1200,1440,1600,1920,2250,2560,3072,3840]},
  async headers(){return [{source:'/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'},{key:'Referrer-Policy',value:'no-referrer'},{key:'X-Content-Type-Options',value:'nosniff'}]}]}
}
export default config
