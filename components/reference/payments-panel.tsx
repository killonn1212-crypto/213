'use client'

import { useRef, useState } from 'react'
import { formatDubaiDateTime } from '@/lib/dubai-time'
import { ChevronDown, ChevronUp, EllipsisVertical, Eye } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { demoBeneficiaries, demoTransactionHistory, getBeneficiary, paymentAmount, paymentStatusLabel, type DemoPayment } from '@/lib/payment-demo'
import { formatAmount, formatReferenceDate } from '@/lib/reference-data'
import { cn } from '@/lib/utils'
import { LoadingOverlay } from './loading-overlay'
import { PaymentToolbar } from './payment-actions'
import { PanelControls, useDemoTransition } from './payment-shared'
import { IconButton } from './shell'

export function PaymentsPanel({ payments, onCreate, onPending, onView, onUseTemplate }: {
  payments: DemoPayment[]
  onCreate: (beneficiaryId?: string) => void
  onPending: () => void
  onView: (payment: DemoPayment) => void
  onUseTemplate: (payment: DemoPayment) => void
}) {
  const [expanded, setExpanded] = useState(true)
  const [quickExpanded, setQuickExpanded] = useState(true)
  const [summaryTab, setSummaryTab] = useState('Transaction Summary')
  const [quickTab, setQuickTab] = useState('Beneficiaries - Authorized')
  const [maximizedPanel, setMaximizedPanel] = useState<'transactions' | 'quick-pay' | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { busy: loading, run } = useDemoTransition('load')
  const { busy: quickLoading, run: runQuickRefresh } = useDemoTransition('load')

  function toggleMaximized(panel: 'transactions' | 'quick-pay') {
    if (panel === 'transactions') setExpanded(true)
    else setQuickExpanded(true)
    setMaximizedPanel((current) => current === panel ? null : panel)
  }

  function trackPayments() {
    setMaximizedPanel(null)
    setSummaryTab('Transaction Summary')
    setExpanded(true)
    requestAnimationFrame(() => {
      headingRef.current?.scrollIntoView({ block: 'nearest' })
      headingRef.current?.focus({ preventScroll: true })
    })
  }
  const submitted = payments.filter((payment) => ['pending', 'released', 'rejected'].includes(payment.status)).map((payment) => {
    const beneficiary = getBeneficiary(payment.values.beneficiaryId)
    return { id: payment.id, date: formatReferenceDate(payment.values.paymentDate), type: 'Local Currency Payment', account: '1015977568201', beneficiaryAccount: beneficiary?.account ?? '--', beneficiaryName: beneficiary?.name ?? '--', currency: 'AED', amount: paymentAmount(payment.values.amount), status: paymentStatusLabel(payment.status), reference: payment.values.statementReference, payment }
  })
  const rows = [...submitted, ...demoTransactionHistory.map((row) => ({ ...row, payment: undefined as DemoPayment | undefined }))]
  const quickBeneficiaries = [...demoBeneficiaries].sort((a, b) => (a.id === 'rain' ? -1 : b.id === 'rain' ? 1 : 0))
  const templates = payments.filter((payment) => payment.status === 'template')

  return (
    <main className="account-page payments-page">
      <PaymentToolbar onCreate={() => onCreate()} onPending={onPending} onTrack={trackPayments} />
      <nav className="account-tabs" aria-label="付款服務分頁">
        {['Payments', 'File Uploads', 'Utility Payments', 'Basket Payment', 'Host Uploads'].map((label, index) => <button key={label} type="button" className={cn('account-tab', index === 0 && 'is-active')} aria-current={index === 0 ? 'page' : undefined} disabled={index !== 0}>{label}</button>)}
      </nav>
      <div className="payment-panels">
        <section className={cn('payment-panel', maximizedPanel === 'transactions' && 'payment-panel-expanded')} hidden={maximizedPanel === 'quick-pay'} aria-labelledby="transaction-inquiries-heading">
          <div className="summary-toolbar">
            <button type="button" className="section-toggle" aria-expanded={expanded} aria-controls="payment-transactions" onClick={() => setExpanded(!expanded)}>{expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}<h1 ref={headingRef} tabIndex={-1} id="transaction-inquiries-heading">Transaction Inquiries</h1></button>
            <PanelControls label="交易查詢" onRefresh={() => run(() => {}, 'refresh')} busy={loading} onMaximize={() => toggleMaximized('transactions')} maximized={maximizedPanel === 'transactions'} />
          </div>
          {expanded ? <div id="payment-transactions">
            <nav className="payment-underline-tabs" aria-label="交易查詢分頁">{['Transaction Summary', 'Standing Instructions', 'Instruments'].map((label) => <button key={label} type="button" className={cn(summaryTab === label && 'is-active')} aria-current={summaryTab === label ? 'page' : undefined} disabled={loading} onClick={() => { if (summaryTab !== label) run(() => setSummaryTab(label), 'query') }}>{label}</button>)}</nav>
            <div className="payment-table-region" aria-busy={loading}>
              <div className="payment-transactions-scroll" inert={loading} role="region" aria-label="可橫向及縱向捲動的付款交易列表" tabIndex={0}>
                <table className="reference-table payment-transactions-table">
                  <caption className="sr-only">前端演示交易列表，顯示測試操作後的狀態。</caption>
                  <colgroup><col className="payment-table-actions" />{Array.from({ length: 12 }, (_, index) => <col key={index} />)}</colgroup>
                  <thead><tr>{['ACTIO…', 'INITIATION DATE', 'PAYMENT DATE', 'PAYMENT TYPE', 'DEBIT ACCOUNT NUMBER', 'DEBIT ACCOUNT NAME', 'BENEFICIARY ACCOUNT', 'BENEFICIARY NAME', 'PAYMENT CURRENCY', 'PAYMENT AMOUNT', 'STATUS', 'CUSTOMER REFERENCE', 'TRANSACTION REFERENCE'].map((label) => <th key={label} scope="col" title={label}>{label}</th>)}</tr></thead>
                  <tbody>{summaryTab !== 'Transaction Summary' ? <tr><td colSpan={13}>Data not available.</td></tr> : loading ? <tr><td colSpan={13}>Loading ...</td></tr> : rows.map((row) => <tr key={row.id} data-payment-id={row.id}>
                    <td><div className="row-actions"><IconButton aria-label={`檢視付款 ${row.id}`} disabled={!row.payment} onClick={() => { if (row.payment) onView(row.payment) }}><Eye aria-hidden="true" /></IconButton><IconButton aria-label="更多交易操作" disabled><EllipsisVertical aria-hidden="true" /></IconButton></div></td>
                    <td title={row.payment ? formatDubaiDateTime(row.payment.createdAt) : row.date}>{row.payment ? formatDubaiDateTime(row.payment.createdAt) : row.date}</td><td>{row.date}</td><td title={row.type}>{row.type}</td><td className="payment-account-number">{row.account}</td><td title="Aetherlink Technologies FZE">Aetherlink Technologies FZE</td><td title={row.beneficiaryAccount}>{row.beneficiaryAccount}</td><td title={row.beneficiaryName}>{row.beneficiaryName}</td><td>{row.currency}</td><td className="amount">{formatAmount(row.amount)}</td><td title={row.status}>{row.status}</td><td>{row.reference}</td><td>{row.payment?.id ?? '--'}</td>
                  </tr>)}</tbody>
                </table>
              </div>
              {loading ? <LoadingOverlay /> : null}
            </div>
          </div> : null}
        </section>
        <section className={cn('payment-panel quick-pay-panel', maximizedPanel === 'quick-pay' && 'payment-panel-expanded')} hidden={maximizedPanel === 'transactions'} aria-labelledby="quick-pay-heading">
          <div className="summary-toolbar">
            <button type="button" className="section-toggle" aria-expanded={quickExpanded} aria-controls="quick-pay-content" onClick={() => setQuickExpanded(!quickExpanded)}>{quickExpanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}<h2 id="quick-pay-heading">Quick Pay</h2></button>
            <PanelControls label="快速付款" onRefresh={() => runQuickRefresh(() => {}, 'refresh')} busy={quickLoading} onMaximize={() => toggleMaximized('quick-pay')} maximized={maximizedPanel === 'quick-pay'} />
          </div>
          {quickExpanded ? <div id="quick-pay-content">
            <nav className="payment-underline-tabs quick-pay-tabs" aria-label="快速付款分頁">{['Beneficiaries - Authorized', 'Beneficiaries - Pending Authorization', 'Utility Beneficiaries - Authorized', 'Utility Beneficiaries - Pending Authorization', 'Templates', 'Basket Templates'].map((label) => <button key={label} type="button" className={cn(quickTab === label && 'is-active')} aria-current={quickTab === label ? 'page' : undefined} disabled={quickLoading} onClick={() => { if (quickTab !== label) runQuickRefresh(() => setQuickTab(label), 'query') }}>{label}</button>)}</nav>
            <div className="payment-table-region" aria-busy={quickLoading}>
            <div className="quick-pay-table-scroll" inert={quickLoading} role="region" aria-label="可橫向捲動的快速付款列表" tabIndex={0}>
              {quickTab === 'Templates' ? <table className="reference-table"><thead><tr><th>TEMPLATE</th><th>BENEFICIARY NAME</th><th>PAYMENT AMOUNT</th></tr></thead><tbody>{templates.length ? templates.map((template) => <tr key={template.id}><td><button type="button" className="payment-text-link" onClick={() => onUseTemplate(template)}>{template.values.statementReference || template.id}</button></td><td>{getBeneficiary(template.values.beneficiaryId)?.name ?? '--'}</td><td>{Number.isFinite(paymentAmount(template.values.amount)) ? formatAmount(paymentAmount(template.values.amount)) : '--'}</td></tr>) : <tr><td colSpan={3}>Data not available.</td></tr>}</tbody></table> : <table className="reference-table quick-pay-table">
                <colgroup><col className="payment-table-actions" />{Array.from({ length: 13 }, (_, index) => <col key={index} />)}</colgroup>
                <thead><tr>{['ACTIO…', 'BENEFICIARY NICKNAME', 'BENEFICIARY NAME', 'BENEFICIARY ACCOUNT', 'BENEFICIARY BANK', 'PAYMENT TYPE', 'TRANSACTION REFERENCE', 'BANK COUNTRY', 'BENEFICIARY TYPE', 'BENEFICIARY PURPOSE', 'ACTIVATION STATUS', 'ACTIVATION DATE', 'MAKER', 'STATUS'].map((label) => <th key={label} title={label} scope="col">{label}</th>)}</tr></thead>
                <tbody>{quickTab === 'Beneficiaries - Authorized' ? quickBeneficiaries.map((beneficiary) => <tr key={beneficiary.id}>
                  <td><div className="row-actions"><IconButton aria-label={`檢視 ${beneficiary.nickname}`} disabled><Eye aria-hidden="true" /></IconButton><DropdownMenu><DropdownMenuTrigger render={<IconButton aria-label={`付款給 ${beneficiary.nickname}`} />}><EllipsisVertical aria-hidden="true" /></DropdownMenuTrigger><DropdownMenuContent className="payment-action-menu"><DropdownMenuGroup><DropdownMenuItem onClick={() => onCreate(beneficiary.id)}>Initiate Payment</DropdownMenuItem></DropdownMenuGroup></DropdownMenuContent></DropdownMenu></div></td>
                  <td title={beneficiary.nickname}>{beneficiary.nickname}</td><td title={beneficiary.name}>{beneficiary.name}</td><td title={beneficiary.account}>{beneficiary.account}</td><td title={beneficiary.bank}>{beneficiary.bank}</td><td>Local Currency Payment</td><td>{beneficiary.reference}</td><td>{beneficiary.country}</td><td>Account</td><td>Vendor</td><td>Activated</td><td>14-09-2026 17:30:00</td><td>MOHD ADNAN Bin Ahmad</td><td>Authorized</td>
                </tr>) : <tr><td colSpan={14}>Data not available.</td></tr>}</tbody>
              </table>}
            </div>
            {quickLoading ? <LoadingOverlay /> : null}
            </div>
          </div> : null}
        </section>
      </div>
    </main>
  )
}
