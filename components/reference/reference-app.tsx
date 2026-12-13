'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { AedData } from '@/lib/aed-types'
import { emptyPayment, type DemoPayment, type DemoPaymentStatus, type PaymentValues } from '@/lib/payment-demo'
import { getDubaiDateKey } from '@/lib/dubai-time'
import { LoadingOverlay } from './loading-overlay'
import { useDemoTransition } from './payment-shared'
import { AccountSummary } from './account-summary'
import { HomePanel } from './home-panel'
import { LocalPaymentDialog } from './local-payment-dialog'
import { PaymentsPanel } from './payments-panel'
import { PendingActivities } from './pending-activities'
import { SiteFooter, SiteHeader, type ReferenceView } from './shell'

type PaymentSession = { reference: string; createdAt: string; initialValues?: PaymentValues; preview?: DemoPayment }

export function ReferenceApp() {
  const [view, setView] = useState<ReferenceView>('home')
  const [ready, setReady] = useState(false)
  const [aedData, setAedData] = useState<AedData | null>(null)
  const [payments, setPayments] = useState<DemoPayment[]>([])
  const [session, setSession] = useState<PaymentSession | null>(null)
  const [pendingOpen, setPendingOpen] = useState(false)
  const sequence = useRef(0)
  const { busy, run } = useDemoTransition('load')

  const refreshAedData = useCallback(async () => {
    try {
      const response = await fetch('/api/public/aed-account', { cache: 'no-store' })
      if (!response.ok) throw new Error(`AED data request failed: ${response.status}`)
      setAedData(await response.json() as AedData)
    } catch (error) {
      console.error('[customer-app] AED synchronization failed', error)
    }
  }, [])

  const refreshPayments = useCallback(async () => {
    try {
      const response = await fetch('/api/payments', { cache: 'no-store' })
      if (!response.ok) throw new Error(`Payment request failed: ${response.status}`)
      const result = await response.json() as { payments: DemoPayment[] }
      setPayments(result.payments.sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
    } catch (error) {
      console.error('[customer-app] Payment synchronization failed', error)
    }
  }, [])

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshAedData(), refreshPayments()])
  }, [refreshAedData, refreshPayments])

  useEffect(() => {
    setReady(true)
    void refreshAll()
    const timer = window.setInterval(() => void refreshAll(), 2500)
    const onFocus = () => void refreshAll()
    window.addEventListener('focus', onFocus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [refreshAll])

  function createPayment(beneficiaryId?: string, initialValues?: PaymentValues) {
    run(() => {
      const reference = String(1119131226327334 + sequence.current++)
      setSession({ reference, createdAt: new Date().toISOString(), initialValues: initialValues ? { ...initialValues, paymentDate: getDubaiDateKey() } : emptyPayment(beneficiaryId) })
    }, 'navigation')
  }

  function openPending() {
    run(() => setPendingOpen(true), 'navigation')
  }

  function viewPayment(payment: DemoPayment) {
    run(() => setSession({ reference: payment.id, createdAt: payment.createdAt, preview: payment }), 'navigation')
  }

  function savePayment(payment: DemoPayment) {
    setPayments((current) => [payment, ...current.filter((item) => item.id !== payment.id)])
    void fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment),
    }).then((response) => {
      if (!response.ok) throw new Error(`Payment save failed: ${response.status}`)
    }).catch((error) => console.error('[customer-app] Payment save failed', error))
  }

  function updatePayments(ids: string[], status: DemoPaymentStatus) {
    const selected = new Set(ids)
    setPayments((current) => current.map((payment) => selected.has(payment.id) && (payment.status === 'pending' || payment.status === 'draft') ? { ...payment, status } : payment))
    void fetch('/api/payments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids, status }),
    }).then((response) => {
      if (!response.ok) throw new Error(`Payment update failed: ${response.status}`)
    }).catch((error) => console.error('[customer-app] Payment update failed', error))
  }

  function editDraft(payment: DemoPayment) {
    setPendingOpen(false)
    run(() => setSession({ reference: payment.id, createdAt: payment.createdAt, initialValues: { ...payment.values } }), 'navigation')
  }

  return (
    <div className="reference-shell font-sans" data-ready={ready} data-mode="frontend-demo" data-loading={busy}>
      <div className="reference-app-content" aria-busy={busy} inert={busy}>
        <SiteHeader view={view} onNavigate={(next) => { if (next !== view) run(() => setView(next), 'navigation') }} />
        {view === 'home' ? <HomePanel /> : view === 'accounts' ? <AccountSummary aedData={aedData} onRefresh={refreshAedData} onCreatePayment={() => createPayment()} onPending={openPending} /> : <PaymentsPanel payments={payments} onCreate={createPayment} onPending={openPending} onView={viewPayment} onUseTemplate={(payment) => createPayment(undefined, payment.values)} />}
        <SiteFooter />
      </div>
      {busy ? <LoadingOverlay className="page-loading-overlay" /> : null}
      {session ? <LocalPaymentDialog key={session.reference} reference={session.reference} createdAt={session.createdAt} initialValues={session.initialValues} preview={session.preview} onClose={() => setSession(null)} onSave={savePayment} /> : null}
      {pendingOpen ? <PendingActivities payments={payments} onClose={() => setPendingOpen(false)} onUpdate={updatePayments} onEdit={editDraft} /> : null}
    </div>
  )
}
