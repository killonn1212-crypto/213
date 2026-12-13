import { EllipsisVertical, Eye, RotateCw } from 'lucide-react'
import type { RefObject } from 'react'
import { formatAmount, formatReferenceDate, type ReferenceTransaction } from '@/lib/reference-data'
import { DocumentIcon, IconButton } from './shell'
import { LoadingOverlay } from './loading-overlay'

export function TransactionTable({ rows, loading, scrollRef, onRefresh }: {
  rows: readonly ReferenceTransaction[]
  loading: boolean
  scrollRef: RefObject<HTMLDivElement | null>
  onRefresh: () => void
}) {
  return (
    <section className="transaction-section" aria-labelledby="transaction-heading">
      <div className="transaction-toolbar">
        <h2 id="transaction-heading">Transaction Summary</h2>
        <div className="transaction-toolbar-actions">
          <IconButton aria-label="重新載入交易" onClick={onRefresh} disabled={loading}><RotateCw aria-hidden="true" /></IconButton>
          <IconButton aria-label="交易文件" disabled><DocumentIcon /></IconButton>
          <IconButton aria-label="更多交易選項" disabled><EllipsisVertical aria-hidden="true" /></IconButton>
        </div>
      </div>
      <div className="transaction-table-region" aria-busy={loading}>
        <div ref={scrollRef} className="transaction-table-scroll" tabIndex={0} aria-label="可捲動的交易紀錄" data-testid="transaction-scroll">
          <table className="reference-table transaction-table">
            <caption className="sr-only">影片中的交易紀錄</caption>
            <colgroup><col className="action-column" /><col /><col /><col /><col className="reference-column" /><col /><col /><col /></colgroup>
            <thead><tr><th scope="col" aria-label="Actions">ACTIO…</th><th scope="col">TRANSACTION DATE</th><th scope="col">VALUE DATE</th><th scope="col">NARRATION</th><th scope="col">TRANSACTION REFERENCE</th><th scope="col" className="amount">DEBIT</th><th scope="col" className="amount">CREDIT</th><th scope="col" className="amount">RUNNING BALANCE</th></tr></thead>
            <tbody>
              {loading ? <tr className="loading-row"><td /><td colSpan={7}>Loading ...</td></tr> : rows.map((transaction) => (
                <tr key={transaction.id}>
                  <td><div className="row-actions"><IconButton aria-label="檢視交易" disabled><Eye aria-hidden="true" /></IconButton><IconButton aria-label="更多交易操作" disabled><EllipsisVertical aria-hidden="true" /></IconButton></div></td>
                  <td>{formatReferenceDate(transaction.date)}</td><td>{formatReferenceDate(transaction.valueDate)}</td><td>{transaction.narration}</td><td>{transaction.reference}</td>
                  <td className="amount">{formatAmount(transaction.debit)}</td><td className="amount">{formatAmount(transaction.credit)}</td><td className="amount">{formatAmount(transaction.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && rows.length === 0 ? <p className="sr-only" role="status">選取的期間沒有影片中的交易紀錄。</p> : null}
        </div>
        {loading ? <LoadingOverlay /> : null}
      </div>
    </section>
  )
}
