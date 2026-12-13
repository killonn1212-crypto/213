import { NextResponse } from 'next/server'
import { calculateAedData, roundMoney, transactionNet, type AedAccount, type AedTransactionInput } from '@/lib/aed-types'
import { readAedStore, writeAedStore } from '@/lib/aed-store'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type LegacyRecord = Record<string, unknown>

function numberValue(value: unknown, fallback = 0) {
  const parsed = typeof value === 'number' ? value : Number(String(value ?? '').replaceAll(',', ''))
  return Number.isFinite(parsed) ? roundMoney(parsed) : fallback
}

function isoDate(value: unknown, fallback: string) {
  const text = String(value ?? '')
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(text)
  return match ? `${match[3]}-${match[2]}-${match[1]}` : fallback
}

function displayDate(value: string) {
  return value.split('-').reverse().join('-')
}

function toLegacy(data: ReturnType<typeof calculateAedData>) {
  return {
    accounts: [{ ...data.account, currentBalance: data.account.currentBalance.toFixed(2), effectiveAvailable: data.account.effectiveAvailable.toFixed(2), preferredAvailable: data.account.preferredAvailable.toFixed(2), unclearedBalance: data.account.unclearedBalance.toFixed(2) }],
    transactions: data.transactions.map((item) => ({
      id: item.id,
      accountNumber: data.account.number,
      transactionDate: displayDate(item.date),
      valueDate: displayDate(item.valueDate),
      narration: item.narration,
      reference: item.reference,
      debit: item.debit.toFixed(2),
      credit: item.credit.toFixed(2),
      balance: item.balance.toFixed(2),
      createdAt: item.createdAt,
      transferType: '',
      bankReference: '',
      channelReference: '',
      customerReference: '',
    })),
  }
}

export async function GET() {
  try {
    return NextResponse.json(toLegacy(calculateAedData(await readAedStore())), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[account-services-compat] Read failed', error)
    return NextResponse.json({ error: 'Account Services data is unavailable' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json() as { accounts?: LegacyRecord[]; transactions?: LegacyRecord[] }
    if (!Array.isArray(body.accounts) || !Array.isArray(body.transactions)) return NextResponse.json({ error: 'Invalid data' }, { status: 400 })
    const store = await readAedStore()
    const incomingAccount = body.accounts.find((item) => String(item.currency ?? 'AED') === 'AED') ?? body.accounts[0]
    const existing = calculateAedData(store).account
    const currentBalance = numberValue(incomingAccount?.currentBalance, existing.currentBalance)
    const nextAccount: AedAccount = {
      ...existing,
      ...incomingAccount,
      currency: 'AED',
      preferredCurrency: 'AED',
      currentBalance,
      effectiveAvailable: numberValue(incomingAccount?.effectiveAvailable, existing.effectiveAvailable),
      preferredAvailable: numberValue(incomingAccount?.preferredAvailable, existing.preferredAvailable),
      unclearedBalance: numberValue(incomingAccount?.unclearedBalance, existing.unclearedBalance),
    }
    const now = Date.now()
    const transactions: AedTransactionInput[] = body.transactions.map((item, index) => {
      const date = isoDate(item.transactionDate, new Date().toISOString().slice(0, 10))
      return {
        id: String(item.id ?? `transaction-${now}-${index}`),
        date,
        valueDate: isoDate(item.valueDate, date),
        narration: String(item.narration ?? ''),
        reference: String(item.reference ?? ''),
        debit: Math.abs(numberValue(item.debit)),
        credit: Math.abs(numberValue(item.credit)),
        createdAt: Number(item.createdAt) || now - index,
      }
    })

    store.account = { ...store.account, ...nextAccount }
    delete (store.account as Partial<AedAccount>).currentBalance
    store.transactions = transactions
    store.openingBalance = roundMoney(currentBalance - transactionNet(transactions))
    return NextResponse.json(toLegacy(await writeAedStore(store)), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[account-services-compat] Update failed', error)
    return NextResponse.json({ error: 'Unable to save Account Services data' }, { status: 500 })
  }
}
