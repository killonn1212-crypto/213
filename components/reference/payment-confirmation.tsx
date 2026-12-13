'use client'

import { useRef, useState, type FormEvent } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { paymentAmount, type DemoPayment } from '@/lib/payment-demo'
import { formatAmount } from '@/lib/reference-data'
import { LoadingOverlay } from './loading-overlay'
import { PaymentDialogHeader, PaymentField, useDemoTransition } from './payment-shared'
import { IconButton } from './shell'

export function PaymentPreConfirmation({ payments, onClose, onComplete }: { payments: DemoPayment[]; onClose: () => void; onComplete: () => void }) {
  const [demoCode, setDemoCode] = useState('')
  const [comments, setComments] = useState('')
  const [error, setError] = useState('')
  const submitted = useRef(false)
  const { busy, run } = useDemoTransition()
  const total = payments.reduce((sum, payment) => sum + paymentAmount(payment.values.amount), 0)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || submitted.current) return
    if (demoCode !== '000000') {
      setError('此為前端演示，請使用測試值 000000，不要輸入真實 Token。')
      return
    }
    if (!payments.length || !Number.isFinite(total)) return
    submitted.current = true
    run(() => { setDemoCode(''); onComplete() }, 'submit')
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose() }}>
      <DialogContent className="account-dialog payment-preconfirmation-dialog font-sans" showCloseButton={false}>
        <PaymentDialogHeader busy={busy} title="Payment Pre-Confirmation" description="純前端流程演示。Token 僅接受測試值 000000，不驗證身份，不發出付款。" actions={<IconButton aria-label="列印" disabled><Printer aria-hidden="true" /></IconButton>} />
        <form id="demo-preconfirmation" className="payment-scroll preconfirmation-body" aria-busy={busy} inert={busy} onSubmit={submit} onKeyDown={(event) => { if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)) event.preventDefault() }}>
          <section className="preconfirmation-summary" aria-labelledby="preconfirmation-summary-heading">
            <h2 id="preconfirmation-summary-heading" className="information-heading">Transaction Summary</h2>
            <table className="reference-table"><thead><tr><th scope="col">NUMBER OF TRANSACTIONS</th><th scope="col">DEBIT CURRENCY</th><th scope="col">NET DEBIT AMOUNT</th></tr></thead><tbody><tr><td>{payments.length}</td><td>AED</td><td>{formatAmount(total)}</td></tr></tbody></table>
          </section>
          <section className="preconfirmation-disclaimer" aria-label="Disclaimer">
            <h3>Disclaimer</h3>
            <p>For payments involving currency conversion, the displayed exchange rates will only be applicable if the transaction is authorized and released within the cut off time, on the same day.<br />If the payment is released on another day or after the cut-off time, the exchange rates are subject to change.</p>
          </section>
          <FieldGroup className="preconfirmation-fields">
            <PaymentField id="payment-comments" label="User Comments" className="preconfirmation-comments"><Textarea id="payment-comments" className="payment-control" maxLength={500} value={comments} onChange={(event) => setComments(event.target.value)} /></PaymentField>
            <PaymentField id="demo-token" label="Token*" error={error} className="preconfirmation-token">
              <Input id="demo-token" className="payment-control" type="text" inputMode="numeric" autoComplete="off" maxLength={6} value={demoCode} aria-invalid={Boolean(error)} aria-describedby={error ? 'demo-token-error' : 'demo-token-description'} title="純前端演示，僅接受測試值 000000，請勿輸入真實 Token。" onChange={(event) => { setDemoCode(event.target.value.replace(/\D/g, '').slice(0, 6)); setError('') }} />
              <span id="demo-token-description" className="sr-only">純前端演示，請使用 000000，不要輸入真實 Token。</span>
            </PaymentField>
          </FieldGroup>
        </form>
        <footer className="account-dialog-footer payment-dialog-footer">
          <Button type="button" variant="outline" size="reference" disabled={busy} onClick={onClose}>Close</Button>
          <Button type="submit" form="demo-preconfirmation" size="reference" disabled={busy || !payments.length}>Authorize</Button>
        </footer>
        {busy ? <LoadingOverlay className="query-loading-overlay" /> : null}
      </DialogContent>
    </Dialog>
  )
}

export function PaymentResult({ references, message, onClose }: { references: string[]; message: string; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="account-dialog payment-result-dialog font-sans" showCloseButton={false}>
        <PaymentDialogHeader title="Confirmation Window" description="影片中的結果視窗，僅更新本頁測試資料，沒有真實付款。" />
        <div className="payment-scroll payment-result-body" role="status">
          <table className="reference-table payment-result-table"><colgroup><col /><col /><col /></colgroup><thead><tr><th scope="col">TRANSACTION REFERENCE</th><th scope="col">SUCCESS</th><th scope="col">STATUS</th></tr></thead><tbody>{references.map((reference) => <tr key={reference}><td>{reference}</td><td>Yes</td><td>{message}</td></tr>)}</tbody></table>
        </div>
        <footer className="account-dialog-footer"><Button type="button" variant="outline" size="reference" onClick={onClose}>Close</Button></footer>
      </DialogContent>
    </Dialog>
  )
}
