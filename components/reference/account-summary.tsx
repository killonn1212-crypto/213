'use client'

import { useState } from 'react'
import { useDemoTransition } from './payment-shared'
import { ChevronDown, ChevronUp, ChevronsUpDown, EllipsisVertical, Eye, Maximize, RotateCw, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { AedData } from '@/lib/aed-types'
import { formatAmount, referenceAccounts } from '@/lib/reference-data'
import { cn } from '@/lib/utils'
import { AccountDetails } from './account-details'
import { IconButton } from './shell'

import { LoadingOverlay } from './loading-overlay'
import { AccountPaymentMenu, PaymentToolbar } from './payment-actions'

export function AccountSummary({ onCreatePayment, onPending, aedData, onRefresh }: { onCreatePayment: () => void; onPending: () => void; aedData?: AedData | null; onRefresh?: () => void | Promise<void> }) {
  const [expanded, setExpanded] = useState(true)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const { busy: loading, run } = useDemoTransition('load')

  function refresh() {
    run(() => { void onRefresh?.() }, 'refresh')
  }

  const accounts = referenceAccounts.map((account) => account.currency === 'AED' && aedData ? {
    ...account,
    number: aedData.account.number,
    name: aedData.account.name,
    available: formatAmount(aedData.account.effectiveAvailable),
    preferred: formatAmount(aedData.account.preferredAvailable),
    cif: aedData.account.cif,
    type: aedData.account.type,
    status: aedData.account.status,
    country: aedData.account.country,
  } : { ...account, cif: '59775682', type: 'CURRENT ACCOUNT', status: 'Active', country: 'UNITED ARAB EMIRATES' })

  return (
    <main className="account-page">
      <PaymentToolbar onCreate={onCreatePayment} onPending={onPending} />
      <nav className="account-tabs" aria-label="帳戶服務分頁">
        {['Account Summary', 'Deposit Inquiry', 'Download Center', 'Service Request', 'Customer Care'].map((label, index) => (
          <button type="button" key={label} aria-current={index === 0 ? 'page' : undefined} disabled={index !== 0} className={cn('account-tab', index === 0 && 'is-active')}>{label}</button>
        ))}
      </nav>
      <section className={cn('account-summary-panel', !expanded && 'is-collapsed')} aria-labelledby="account-summary-heading">
        <div className="summary-toolbar">
          <button type="button" className="section-toggle" aria-expanded={expanded} aria-controls="account-list" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
            <h1 id="account-summary-heading">Account Summary</h1>
          </button>
          <div className="summary-toolbar-actions">
            <Button variant="outline" size="reference" className="currency-select" disabled>Preferred Currency -AED <ChevronDown data-icon="inline-end" /></Button>
            <IconButton aria-label="帳戶設定" disabled><Settings aria-hidden="true" /></IconButton>
            <IconButton aria-label="重新載入帳戶" onClick={refresh} disabled={loading}><RotateCw aria-hidden="true" /></IconButton>
            <IconButton aria-label="更多帳戶選項" disabled><EllipsisVertical aria-hidden="true" /></IconButton>
            <IconButton aria-label="展開帳戶摘要" disabled><Maximize aria-hidden="true" /></IconButton>
          </div>
        </div>
        {expanded ? (
          <div id="account-list" className="account-table-region" aria-busy={loading}>
            <div className="account-table-scroll" role="region" aria-label="可橫向捲動的 AED 帳戶列表" tabIndex={0}>
              <table className="reference-table account-table">
                <caption className="sr-only">AED 帳戶</caption>
                <colgroup><col className="action-column" />{Array.from({ length: 10 }, (_, index) => <col key={index} />)}</colgroup>
                <thead><tr>
                  <th scope="col" aria-label="Actions">ACTIO…</th>
                  <th scope="col"><span className="sort-heading">CIF <ChevronsUpDown aria-hidden="true" /></span></th>
                  <th scope="col">ACCOUNT NUMBER</th><th scope="col">ACCOUNT NAME</th><th scope="col">ACCOUNT TYPE</th><th scope="col">CURRENCY</th>
                  <th scope="col" aria-label="Effective available balance">EFFECTIVE AVAI…</th><th scope="col" aria-label="Preferred currency">PREFERRED CUR…</th><th scope="col" aria-label="Effective available balance in preferred currency">EFFECTIVE AVAI…</th><th scope="col">STATUS</th><th scope="col">COUNTRY</th>
                </tr></thead>
                <tbody>
                  {loading ? <tr className="loading-row"><td /><td colSpan={10}>Loading ...</td></tr> : accounts.map((account, index) => (
                    <tr key={account.number}>
                      <td><div className="row-actions"><IconButton aria-label={`檢視帳戶 ${account.number}`} disabled={index !== 0} onClick={() => setDetailsOpen(true)}><Eye aria-hidden="true" /></IconButton><AccountPaymentMenu onCreate={onCreatePayment} onRefresh={refresh} disabled={index !== 0} /></div></td>
                      <td>{account.cif}</td><td>{account.number}</td><td>{account.name}</td><td>{account.type === 'CURRENT ACCOUNT' ? 'CURRENT ACCOU…' : account.type}</td><td>{account.currency}</td>
                      <td className={cn('amount', account.available.startsWith('(') && 'negative-amount')}>{account.available}</td><td>AED</td>
                      <td className={cn('amount', account.preferred.startsWith('(') && 'negative-amount')}>{account.preferred}</td><td>{account.status}</td><td>{account.country === 'UNITED ARAB EMIRATES' ? 'UNITED ARAB EM…' : account.country}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {loading ? <LoadingOverlay /> : null}
          </div>
        ) : null}
      </section>
      <AccountDetails open={detailsOpen} onOpenChange={setDetailsOpen} aedData={aedData} onRefresh={onRefresh} />
    </main>
  )
}
