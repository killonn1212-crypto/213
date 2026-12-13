import type { Metadata } from 'next'
import './style.css'
import './improvements.css'

export const metadata: Metadata = {
  title: 'AED Account 管理後台',
  description: '管理 AED 餘額資料與交易流水',
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
