import { NextResponse } from 'next/server'
import { calculateAedData, roundMoney, transactionNet, type AedAccount, type AedTransactionInput } from '@/lib/aed-types'
import { readAedStore, writeAedStore } from '@/lib/aed-store'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

function numberValue(value: unknown, fallback = 0) {
  const parsed = typeof value === 'number' ? value : Number(String(value ?? '').replaceAll(',', ''))
  return Number.isFinite(parsed) ? roundMoney(parsed) : fallback
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export async function GET() {
  try {
    return NextResponse.json(calculateAedData(await readAedStore()), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[aed-admin-api] Read failed', error)
    return NextResponse.json({ error: 'Unable to read AED data' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>
    const store = await readAedStore()

    if (body.type === 'account') {
      const incoming = body.account as Partial<AedAccount> | undefined
      if (!incoming) return NextResponse.json({ error: 'Account data is required' }, { status: 400 })
      const currentBeforeEdit = calculateAedData(store).account.currentBalance
      const desiredCurrent = incoming.currentBalance === undefined ? currentBeforeEdit : numberValue(incoming.currentBalance)
      store.account = {
        ...store.account,
        ...incoming,
        currency: 'AED',
        preferredCurrency: 'AED',
        effectiveAvailable: numberValue(incoming.effectiveAvailable, store.account.effectiveAvailable),
        preferredAvailable: numberValue(incoming.preferredAvailable, store.account.preferredAvailable),
        unclearedBalance: numberValue(incoming.unclearedBalance, store.account.unclearedBalance),
      }
      delete (store.account as Partial<AedAccount>).currentBalance
      // Current balance is a display field derived from the opening balance and
      // transactions, so editing it adjusts the opening value automatically.
      store.openingBalance = roundMoney(desiredCurrent - transactionNet(store.transactions))
    } else if (body.type === 'transaction') {
      const incoming = body.transaction as Partial<AedTransactionInput> | undefined
      if (!incoming || !validDate(incoming.date)) {
        return NextResponse.json({ error: 'A valid transaction date is required' }, { status: 400 })
      }
      const id = String(incoming.id || crypto.randomUUID())
      const transaction: AedTransactionInput = {
        id,
        date: incoming.date,
        valueDate: validDate(incoming.valueDate) ? incoming.valueDate : incoming.date,
        narration: String(incoming.narration ?? '').trim(),
        reference: String(incoming.reference ?? '').trim(),
        debit: Math.abs(numberValue(incoming.debit)),
        credit: Math.abs(numberValue(incoming.credit)),
        createdAt: Number(incoming.createdAt) || Date.now(),
      }
      const index = store.transactions.findIndex((item) => item.id === id)
      if (index >= 0) store.transactions[index] = transaction
      else store.transactions.push(transaction)
      const currentBalance = calculateAedData(store).account.currentBalance
      store.account.effectiveAvailable = currentBalance
      store.account.preferredAvailable = currentBalance
    } else if (body.type === 'delete-transaction') {
      const id = String(body.id ?? '')
      store.transactions = store.transactions.filter((item) => item.id !== id)
      const currentBalance = calculateAedData(store).account.currentBalance
      store.account.effectiveAvailable = currentBalance
      store.account.preferredAvailable = currentBalance
    } else {
      return NextResponse.json({ error: 'Unsupported operation' }, { status: 400 })
    }

    return NextResponse.json(await writeAedStore(store), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[aed-admin-api] Update failed', error)
    return NextResponse.json({ error: 'Unable to update AED data' }, { status: 500 })
  }
}
