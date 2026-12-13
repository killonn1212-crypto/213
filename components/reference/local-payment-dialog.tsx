'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { emptyPayment, paymentStatusLabel, validatePayment, type DemoPayment, type DemoPaymentStatus, type PaymentErrors, type PaymentValues } from '@/lib/payment-demo'
import { BeneficiaryConfirmation } from './beneficiary-confirmation'
import { LoadingOverlay } from './loading-overlay'
import { PaymentForm, type ChangePayment } from './payment-form'
import { PaymentReview } from './payment-review'
import { PaymentDialogHeader, useDemoTransition } from './payment-shared'
import { useCurrentDate } from './use-current-date'

export function LocalPaymentDialog({ reference, createdAt, initialValues, preview, onClose, onSave }: {
  reference: string
  createdAt: string
  initialValues?: PaymentValues
  preview?: DemoPayment
  onClose: () => void
  onSave: (payment: DemoPayment) => void
}) {
  const [values, setValues] = useState<PaymentValues>(() => initialValues ?? preview?.values ?? emptyPayment())
  const [reviewing, setReviewing] = useState(Boolean(preview))
  const [confirmingBeneficiary, setConfirmingBeneficiary] = useState(false)
  const [errors, setErrors] = useState<PaymentErrors>({})
  const scrollRef = useRef<HTMLDivElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)
  const completed = useRef(false)
  const { busy, run } = useDemoTransition()
  const today = useCurrentDate()

  useEffect(() => {
    if (preview) return
    setValues((current) => current.paymentDate && current.paymentDate !== today ? { ...current, paymentDate: today } : current)
  }, [today, preview])

  const change: ChangePayment = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || reviewing || confirmingBeneficiary) return
    const nextErrors = validatePayment(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      requestAnimationFrame(() => {
        const invalid = scrollRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
        invalid?.scrollIntoView({ block: 'center' })
        invalid?.focus({ preventScroll: true })
      })
      return
    }
    setConfirmingBeneficiary(true)
  }

  function confirmBeneficiary() {
    if (busy || !confirmingBeneficiary) return
    setConfirmingBeneficiary(false)
    run(() => { setReviewing(true); scrollRef.current?.scrollTo(0, 0) }, 'submit')
  }

  function save(status: DemoPaymentStatus) {
    if (busy || completed.current) return
    if (status === 'pending' && Object.keys(validatePayment(values)).length) return
    completed.current = true
    run(() => { onSave({ id: reference, values: { ...values }, status, createdAt }); onClose() }, 'submit')
  }

  function reset() {
    setValues(emptyPayment())
    setErrors({})
    scrollRef.current?.scrollTo(0, 0)
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy && !confirmingBeneficiary) onClose() }}>
      <DialogContent className="account-dialog payment-dialog font-sans" showCloseButton={false}>
        <PaymentDialogHeader busy={busy} title={preview ? 'Local Currency Payment - Transaction Details' : reviewing ? 'Review And Confirmation - Local Currency Payment' : 'Local Currency Payment'} />
        <div ref={scrollRef} className="payment-scroll" aria-busy={busy} inert={busy} data-testid="payment-scroll">
          {reviewing ? <PaymentReview values={values} reference={reference} createdAt={createdAt} status={preview ? paymentStatusLabel(preview.status) : undefined} /> : <PaymentForm values={values} onChange={change} errors={errors} onSubmit={submit} />}
        </div>
        <footer className="account-dialog-footer payment-dialog-footer">
          <div className="payment-footer-left">
            <Button type="button" variant="outline" size="reference" disabled={busy} onClick={onClose}>{preview ? 'Close' : 'Cancel'}</Button>
            {!preview ? <Button type="button" variant="outline" size="reference" disabled={busy} onClick={reviewing ? () => { setReviewing(false); scrollRef.current?.scrollTo(0, 0) } : reset}>{reviewing ? 'Back' : 'Clear'}</Button> : null}
          </div>
          {!preview ? <div className="payment-footer-right">
            {!reviewing ? <>
              <Button type="button" variant="outline" size="reference" disabled={busy} onClick={() => save('draft')}>Save As Draft</Button>
              <Button type="button" variant="outline" size="reference" disabled={busy} onClick={() => save('template')}>Save As Template</Button>
              <Button ref={submitRef} type="submit" form="local-payment-form" size="reference" disabled={busy}>Submit</Button>
            </> : <Button type="button" size="reference" disabled={busy} onClick={() => save('pending')}>Confirm</Button>}
          </div> : null}
        </footer>
        {busy ? <LoadingOverlay className="query-loading-overlay" /> : null}
        <BeneficiaryConfirmation open={confirmingBeneficiary} onOpenChange={setConfirmingBeneficiary} onConfirm={confirmBeneficiary} returnFocus={submitRef} />
      </DialogContent>
    </Dialog>
  )
}
