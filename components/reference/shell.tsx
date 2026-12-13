import Image from 'next/image'
import { Bell, ChevronDown, UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ComponentProps } from 'react'

export type ReferenceView = 'home' | 'accounts' | 'payments'

export function IconButton({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return <button type={type} className={cn('reference-icon-button', className)} {...props} />
}

export function DocumentIcon() {
  return <Image src="/reference-document.png" width={24} height={29} alt="" className="document-icon" />
}

export function SiteHeader({ view, onNavigate }: { view: ReferenceView; onNavigate: (view: ReferenceView) => void }) {
  return (
    <header className="site-header">
      <Image src="/reference-mark.png" width={36} height={50} alt="Emirates NBD" className="header-mark" priority />
      <nav aria-label="主要導覽" className="primary-navigation">
        <button type="button" className={cn('navigation-item', view === 'home' && 'is-active')} aria-current={view === 'home' ? 'page' : undefined} onClick={() => onNavigate('home')}>Home</button>
        <button type="button" className="navigation-item" disabled>Dashboard</button>
        <button type="button" className="navigation-item" disabled>Administration</button>
        <button type="button" className={cn('navigation-item', view === 'accounts' && 'is-active')} aria-current={view === 'accounts' ? 'page' : undefined} onClick={() => onNavigate('accounts')}>Account Services</button>
        <button type="button" className={cn('navigation-item', view === 'payments' && 'is-active')} aria-current={view === 'payments' ? 'page' : undefined} onClick={() => onNavigate('payments')}>Payments</button>
        <button type="button" className="navigation-item" disabled>Services</button>
        <button type="button" className="navigation-item more-navigation" disabled>More <ChevronDown aria-hidden="true" /></button>
      </nav>
      <div className="header-utilities">
        <IconButton aria-label="通知" disabled><Bell aria-hidden="true" /></IconButton>
        <IconButton aria-label="使用者" disabled><UserRound aria-hidden="true" /></IconButton>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>Copyright © 2025 businessONLINE. All rights reserved.</p>
      <Image src="/reference-footer.png" width={132} height={40} alt="Emirates NBD" className="footer-mark" />
    </footer>
  )
}
