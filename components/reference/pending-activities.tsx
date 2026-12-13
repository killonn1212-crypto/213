'use client'

import { useState } from 'react'
import { Files, FolderUp, ReceiptText, ShoppingBasket, Upload, UserRoundPlus, UsersRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { getBeneficiary, paymentAmount, type DemoPayment, type DemoPaymentStatus } from '@/lib/payment-demo'
import { formatAmount } from '@/lib/reference-data'
import { formatDubaiDateTime } from '@/lib/dubai-time'
import { cn } from '@/lib/utils'
import { LoadingOverlay } from './loading-overlay'
import { PaymentPreConfirmation, PaymentResult } from './payment-confirmation'
import { PanelControls, PaymentDialogHeader, useDemoTransition } from './payment-shared'

const activitySections = [
  { label: 'Transactions', icon: ReceiptText }, { label: 'File Upload', icon: FolderUp }, { label: 'Host Upload', icon: Upload }, { label: 'Split File Upload', icon: Files },
  { label: 'Beneficiaries', icon: UsersRound }, { label: 'Utility Beneficiaries', icon: ReceiptText }, { label: 'Beneficiary Upload', icon: UserRoundPlus }, { label: 'Basket Payments', icon: ShoppingBasket },
]
const activityTabs = ['Pending Accept', 'Pending Authorization', 'Saved As Drafts', 'Rejected Transactions', 'Rolled Back Queue']

export function PendingActivities({ payments, onClose, onUpdate, onEdit }: { payments: DemoPayment[]; onClose: () => void; onUpdate: (ids: string[], status: DemoPaymentStatus) => void; onEdit: (payment: DemoPayment) => void }) {
  const [tab, setTab] = useState('Pending Accept')
  const [section, setSection] = useState('Transactions')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [confirmation, setConfirmation] = useState<DemoPayment[] | null>(null)
  const [result, setResult] = useState<{ references: string[]; message: string } | null>(null)
  const [maximized, setMaximized] = useState(false)
  const { busy, run } = useDemoTransition('load')
  const status = tab === 'Pending Authorization' ? 'pending' : tab === 'Saved As Drafts' ? 'draft' : tab === 'Rejected Transactions' ? 'rejected' : null
  const rows = section === 'Transactions' ? payments.filter((payment) => payment.status === status) : []
  const selected = rows.filter((payment) => selectedIds.has(payment.id))

  function changeTab(next: string) {
    if (next !== tab) run(() => { setTab(next); setSelectedIds(new Set()) }, 'query')
  }
  function selectRow(id: string, checked: boolean) {
    setSelectedIds((current) => { const next = new Set(current); if (checked && next.size < 60) next.add(id); else next.delete(id); return next })
  }
  function release() {
    if (!confirmation) return
    const references = confirmation.map((payment) => payment.id)
    onUpdate(references, 'released')
    setConfirmation(null)
    setSelectedIds(new Set())
    setResult({ references, message: 'Transaction released successfully.' })
  }
  function reject() {
    if (!selected.length) return
    const references = selected.map((payment) => payment.id)
    run(() => { onUpdate(references, 'rejected'); setSelectedIds(new Set()); setResult({ references, message: 'Transaction rejected.' }) })
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose() }}>
      <DialogContent className={cn('account-dialog pending-activities-dialog font-sans', maximized && 'pending-maximized')} showCloseButton={false}>
        <PaymentDialogHeader busy={busy} title="Pending Activities" actions={<PanelControls onRefresh={() => run(() => {}, 'refresh')} busy={busy} onMaximize={() => setMaximized(!maximized)} />} />
        <div className="pending-activities-body">
          <nav className="pending-sidebar" aria-label="待辦活動類別">
            {activitySections.map(({ label, icon: Icon }) => <button key={label} type="button" className={cn(section === label && 'is-active')} aria-current={section === label ? 'page' : undefined} disabled={busy} onClick={() => { if (section !== label) run(() => { setSection(label); setSelectedIds(new Set()) }, 'query') }}><Icon aria-hidden="true" /><span>{label}</span></button>)}
          </nav>
          <div className="pending-activities-main">
            <nav className="payment-underline-tabs pending-tabs" aria-label="待辦狀態">{activityTabs.map((label) => <button key={label} type="button" className={cn(tab === label && 'is-active')} aria-current={tab === label ? 'page' : undefined} disabled={busy} onClick={() => changeTab(label)}>{label}</button>)}</nav>
            <div className="pending-table-region" aria-busy={busy}>
              <div className="pending-table-scroll" inert={busy}>
                <table className="reference-table pending-table">
                  <caption className="sr-only">頁面內的測試待辦項目，勾選後可演示確認或拒絕。</caption>
                  <colgroup><col className="pending-checkbox-column" />{Array.from({ length: 12 }, (_, index) => <col key={index} />)}</colgroup>
                  <thead><tr><th scope="col"><Checkbox aria-label="選取所有待辦交易" checked={rows.length > 0 && selected.length === Math.min(rows.length, 60)} indeterminate={selected.length > 0 && selected.length < Math.min(rows.length, 60)} disabled={!rows.length || busy} onCheckedChange={(checked) => setSelectedIds(new Set(checked ? rows.slice(0, 60).map((payment) => payment.id) : []))} /></th>
                    {['TRANSACTION REFERENCE', 'CUSTOMER REFERENCE', 'TRANSACTION TYPE', 'PAYMENT CURRENCY', 'PAYMENT AMOUNT', 'LOCAL CURRENCY', 'AMOUNT IN LOCAL CURRENCY', 'CREATED BY', 'TRANSACTION INITIATED', 'BENEFICIARY NAME', 'DEBIT ACCOUNT', 'STATUS'].map((label) => <th key={label} title={label} scope="col">{label}</th>)}
                  </tr></thead>
                  <tbody>{rows.length ? rows.map((payment) => {
                    const amount = paymentAmount(payment.values.amount)
                    return <tr key={payment.id} className={cn(selectedIds.has(payment.id) && 'is-selected')}>
                      <td><Checkbox aria-label={`選取交易 ${payment.id}`} checked={selectedIds.has(payment.id)} disabled={busy} onCheckedChange={(checked) => selectRow(payment.id, checked)} /></td>
                      <td>{payment.status === 'draft' ? <button type="button" className="payment-text-link" onClick={() => onEdit(payment)}>{payment.id}</button> : payment.id}</td>
                      <td>{payment.values.statementReference || '--'}</td><td>Local Currency Payment</td><td>AED</td><td className="amount">{Number.isFinite(amount) ? formatAmount(amount) : '--'}</td><td>AED</td><td className="amount">{Number.isFinite(amount) ? formatAmount(amount) : '--'}</td><td title="MOHD ADNAN Bin Ahmad">MOHD ADNAN Bin Ahmad</td><td title={formatDubaiDateTime(payment.createdAt)}>{formatDubaiDateTime(payment.createdAt)}</td><td>{getBeneficiary(payment.values.beneficiaryId)?.name ?? '--'}</td><td>1015977568201</td><td>{tab}</td>
                    </tr>
                  }) : <tr><td colSpan={13} className="pending-empty">{tab === 'Pending Authorization' ? 'No transactions to display.' : 'Data not available.'}</td></tr>}</tbody>
                </table>
              </div>
              {busy ? <LoadingOverlay /> : null}
            </div>
            <p className="pending-disclaimer">Disclaimer: Transactions pending in the {tab === 'Pending Accept' ? 'accept' : 'authorization'} queue for more than 30 days would be auto rejected.<br />{`"Select all" checkbox will allow user to submit only 60 records at a time.`}</p>
          </div>
        </div>
        <footer className="account-dialog-footer payment-dialog-footer">
          <Button type="button" variant="outline" size="reference" disabled={busy} onClick={onClose}>Close</Button>
          <div className="payment-footer-right">
            <Button type="button" variant="outline" size="reference" disabled={!selected.length || busy || status === 'rejected'} onClick={reject}>Reject</Button>
            <Button type="button" size="reference" disabled={!selected.length || busy || status !== 'pending'} onClick={() => run(() => setConfirmation(selected), 'navigation')}>{tab === 'Pending Accept' ? 'Accept' : 'Authorize'}</Button>
          </div>
        </footer>
        {confirmation ? <PaymentPreConfirmation payments={confirmation} onClose={() => setConfirmation(null)} onComplete={release} /> : null}
        {result ? <PaymentResult references={result.references} message={result.message} onClose={() => setResult(null)} /> : null}
      </DialogContent>
    </Dialog>
  )
}
