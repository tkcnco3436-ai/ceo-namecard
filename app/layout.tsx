import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Instrument_Serif } from 'next/font/google'
import { CARD } from '@/data/card'

const instrument = Instrument_Serif({ weight: '400', style: ['normal', 'italic'], subsets: ['latin'], variable: '--f-instrument' })
const bodoni = Bodoni_Moda({ weight: 'variable', style: ['normal', 'italic'], axes: ['opsz'], subsets: ['latin'], variable: '--f-bodoni' })

const host = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || 'http://localhost:3450'
const title = `${CARD.name} ${CARD.role} · 태경씨앤코`
const description = '해결하고 싶은 문제가 보이면 직접 만들어 보는 김태경입니다. 테블러 · 요즘곡간 · 테블러렌탈서비스를 운영합니다.'

export const metadata: Metadata = {
  metadataBase: new URL(host),
  title,
  description,
  openGraph: { type: 'profile', locale: 'ko_KR', siteName: '태경씨앤코', title, description, url: '/', images: [{ url: '/img/og.jpg', width: 1200, height: 630, alt: title }] },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${instrument.variable} ${bodoni.variable}`} data-scroll-behavior="smooth">
      <body>
        <noscript>
          <style>{'.intro{display:none!important}.rv{opacity:1!important;transform:none!important}body{overflow:auto!important}.gt{color:inherit!important;background:none!important}'}</style>
        </noscript>
        {children}
      </body>
    </html>
  )
}
