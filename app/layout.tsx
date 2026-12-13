import type { Metadata, Viewport } from 'next'
import { Roboto, Noto_Sans_Arabic } from 'next/font/google'
import './globals.css'

const referenceSans = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-reference-sans',
  display: 'swap',
})

const arabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-arabic',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '前端互動展示',
  description: '依照參考影片製作的客戶服務展示頁面；AED 帳戶資料由獨立管理後台同步。',
  robots: { index: false, follow: false },
  icons: { icon: '/reference-mark.png' },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#edf1f7',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${referenceSans.variable} ${arabic.variable} light bg-background`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
