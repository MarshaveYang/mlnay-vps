import type { Metadata, Viewport } from 'next'
import { Inter, Noto_Sans_SC } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const notoSansSC = Noto_Sans_SC({
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sc',
  preload: false,
})

const title = 'VPS 精选 · mlnay 慕岚奈｜三网优化线路定时库存监控'
const description = '查看搬瓦工、DMIT 与 V.PS 的三网优化线路套餐，按地区、线路和库存筛选，并排比较配置。库存每 30 分钟检查一次，以商家结算页为准。'
export const metadata: Metadata = {
  metadataBase: new URL('https://vps.mlnay.com'),
  title,
  description,
  openGraph: { title, description, url: 'https://vps.mlnay.com', locale: 'zh_CN', type: 'website' },
  icons: { icon: '/logo-mark.png' },
}
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
}

const themeScript = `(function(){try{var t=localStorage.getItem('mlnay-theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})()`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${inter.variable} ${notoSansSC.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script defer src="https://stats.mlnay.com/script.js" data-website-id="c73e141b-c3a7-47b3-94db-f874ae4c8487"></script>
        {children}
      </body>
    </html>
  )
}
