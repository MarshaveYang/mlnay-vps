import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-sc'
import './globals.css'
const title = 'VPS 精选 · mlnay 慕岚奈｜三网优化线路实时库存监控'
const description = '查看搬瓦工、DMIT 与 V.PS 的三网优化线路套餐，按地区、月费和库存筛选，并排比较配置。'
export const metadata: Metadata = {metadataBase:new URL('https://vps.mlnay.com'),title,description,openGraph:{title,description,url:'https://vps.mlnay.com',locale:'zh_CN',type:'website'},icons:{icon:'/logo-mark.png'}}
export const viewport:Viewport = {themeColor:'#123f32',width:'device-width',initialScale:1}
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="zh-CN" className="bg-background"><body className="font-sans antialiased">{children}</body></html>}
