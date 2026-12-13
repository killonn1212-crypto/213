import { NextResponse } from 'next/server'
import { calculateAedData, roundMoney } from '@/lib/aed-types'
import { readAedStore, writeAedStore } from '@/lib/aed-store'
import type { DemoPayment, DemoPaymentStatus } from '@/lib/payment-demo'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

function isStatus(value: unknown): value is DemoPaymentStatus {
  return ['pending', 'released', 'draft', 'template', 'rejected'].includes(String(value))
}

function normalizeIncoming(value: unknown, fallbackId?: string): DemoPayment | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const values = item.values
  if (!values || typeof values !== 'object' || !isStatus(item.status)) return null
  return {
    id: String(item.id ?? fallbackId ?? crypto.randomUUID()),
    values: values as DemoPayment['values'],
    status: item.status,
    createdAt: String(item.createdAt ?? new Date().toISOString()),
  }
}

export async function GET() {
  try {
    const store = await readAedStore()
    return NextResponse.json({ payments: [...store.payments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[payments-api] Read failed', error)
    return NextResponse.json({ error: 'Unable to read payments' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const incoming = normalizeIncoming(await request.json())
    if (!incoming) return NextResponse.json({ error: 'A valid payment is required' }, { status: 400 })
    const store = await readAedStore()
    store.payments = [incoming, ...store.payments.filter((item) => item.id !== incoming.id)]
    await writeAedStore(store)
    return NextResponse.json(incoming, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[payments-api] Create failed', error)
    return NextResponse.json({ error: 'Unable to create payment' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as { id?: string; ids?: string[]; status?: DemoPaymentStatus; action?: 'authorize' | 'reject' }
    const store = await readAedStore()
    const ids = new Set(body.ids?.length ? body.ids : body.id ? [body.id] : [])
    if (!ids.size) return NextResponse.json({ error: 'Payment id is required' }, { status: 400 })

    const nextStatus = body.action === 'authorize' ? 'released' : body.action === 'reject' ? 'rejected' : body.status
    if (!isStatus(nextStatus)) return NextResponse.json({ error: 'Payment status is invalid' }, { status: 400 })
    let changed = 0
    store.payments = store.payments.map((payment) => {
      if (!ids.has(payment.id)) return payment
      changed += 1
      return { ...payment, status: nextStatus }
    })
    if (!changed) return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    await writeAedStore(store)
    return NextResponse.json({ payments: store.payments, currentBalance: roundMoney(calculateAedData(store).account.currentBalance) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[payments-api] Update failed', error)
    return NextResponse.json({ error: 'Unable to update payment' }, { status: 500 })
  }
}
