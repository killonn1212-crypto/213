import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { neon } from '@neondatabase/serverless'
import { referenceTransactions } from './reference-data'
import { calculateAedData, roundMoney, transactionNet, type AedStore, type AedStoredAccount, type AedTransactionInput } from './aed-types'
import type { DemoPayment, PaymentValues } from './payment-demo'

const defaultAccount: AedStoredAccount = {
  cif: '59775682',
  number: '1015977568201',
  name: 'Aetherlink Technologies FZE',
  type: 'CURRENT ACCOUNT',
  currency: 'AED',
  effectiveAvailable: 134.76,
  preferredCurrency: 'AED',
  preferredAvailable: 134.76,
  status: 'Active',
  country: 'UNITED ARAB EMIRATES',
  nomineeDetails: '--',
  bicCode: 'EBILAEADXXX',
  iban: 'AE410260001015977568201',
  registeredAddress: '11,BUSINESSC,SPC FREE ZONESHARJAH PUBLISHING CITY FREE ZONE',
  unclearedBalance: 0,
  taxRegistrationNumber: '--',
  mailingAddress: '--',
}

const defaultTransactions: AedTransactionInput[] = referenceTransactions.map((transaction, index) => ({
  id: transaction.id,
  date: transaction.date,
  valueDate: transaction.valueDate,
  narration: transaction.narration,
  reference: transaction.reference,
  debit: Math.abs(transaction.debit),
  credit: Math.abs(transaction.credit),
  createdAt: referenceTransactions.length - index,
}))

const defaultStore: AedStore = {
  account: defaultAccount,
  // Preserve the source page's displayed current balance on first run.
  openingBalance: roundMoney(228.95 - transactionNet(defaultTransactions)),
  transactions: defaultTransactions,
  payments: [],
}

const defaultPaymentValues: PaymentValues = {
  beneficiaryId: '',
  amountMode: 'payment',
  amount: '',
  chargeType: '',
  transferPurpose: '',
  paymentDate: '',
  beneficiaryPurpose: '',
  statementReference: '',
  invoiceNumber: '',
}

function numberValue(value: unknown, fallback = 0) {
  const parsed = typeof value === 'number' ? value : Number(String(value ?? '').replaceAll(',', ''))
  return Number.isFinite(parsed) ? roundMoney(parsed) : fallback
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function normalizeTransaction(value: unknown, index: number): AedTransactionInput | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const date = String(item.date ?? '')
  if (!validDate(date)) return null
  return {
    id: String(item.id ?? `transaction-${Date.now()}-${index}`),
    date,
    valueDate: validDate(item.valueDate) ? item.valueDate : date,
    narration: String(item.narration ?? ''),
    reference: String(item.reference ?? ''),
    debit: Math.abs(numberValue(item.debit)),
    credit: Math.abs(numberValue(item.credit)),
    createdAt: Number(item.createdAt) || Date.now() + index,
  }
}

function normalizePayment(value: unknown, index: number): DemoPayment | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const values = item.values && typeof item.values === 'object' ? item.values as Record<string, unknown> : {}
  const status = item.status
  if (!['pending', 'released', 'draft', 'template', 'rejected'].includes(String(status))) return null
  return {
    id: String(item.id ?? `payment-${Date.now()}-${index}`),
    values: {
      ...defaultPaymentValues,
      ...values,
      amountMode: values.amountMode === 'debit' ? 'debit' : 'payment',
      amount: String(values.amount ?? ''),
      beneficiaryId: String(values.beneficiaryId ?? ''),
      chargeType: String(values.chargeType ?? ''),
      transferPurpose: String(values.transferPurpose ?? ''),
      paymentDate: String(values.paymentDate ?? ''),
      beneficiaryPurpose: String(values.beneficiaryPurpose ?? ''),
      statementReference: String(values.statementReference ?? ''),
      invoiceNumber: String(values.invoiceNumber ?? ''),
    },
    status: status as DemoPayment['status'],
    createdAt: String(item.createdAt ?? new Date().toISOString()),
  }
}

function normalizeStore(value: unknown): AedStore {
  if (!value || typeof value !== 'object') return structuredClone(defaultStore)
  const record = value as Record<string, unknown>
  const account = record.account && typeof record.account === 'object' ? record.account as Record<string, unknown> : {}
  const transactions = Array.isArray(record.transactions)
    ? record.transactions.map(normalizeTransaction).filter((item): item is AedTransactionInput => Boolean(item))
    : defaultTransactions
  const payments = Array.isArray(record.payments)
    ? record.payments.map(normalizePayment).filter((item): item is DemoPayment => Boolean(item))
    : []

  return {
    account: {
      ...defaultAccount,
      ...account,
      currency: 'AED',
      preferredCurrency: 'AED',
      cif: String(account.cif ?? defaultAccount.cif),
      number: String(account.number ?? defaultAccount.number),
      name: String(account.name ?? defaultAccount.name),
      type: String(account.type ?? defaultAccount.type),
      status: String(account.status ?? defaultAccount.status),
      country: String(account.country ?? defaultAccount.country),
      nomineeDetails: String(account.nomineeDetails ?? defaultAccount.nomineeDetails),
      bicCode: String(account.bicCode ?? defaultAccount.bicCode),
      iban: String(account.iban ?? defaultAccount.iban),
      registeredAddress: String(account.registeredAddress ?? defaultAccount.registeredAddress),
      taxRegistrationNumber: String(account.taxRegistrationNumber ?? defaultAccount.taxRegistrationNumber),
      mailingAddress: String(account.mailingAddress ?? defaultAccount.mailingAddress),
      effectiveAvailable: numberValue(account.effectiveAvailable, defaultAccount.effectiveAvailable),
      preferredAvailable: numberValue(account.preferredAvailable, defaultAccount.preferredAvailable),
      unclearedBalance: numberValue(account.unclearedBalance, defaultAccount.unclearedBalance),
    },
    openingBalance: numberValue(record.openingBalance, defaultStore.openingBalance),
    transactions,
    payments,
  }
}

async function postgres() {
  const connectionString = process.env.DATABASE_URL?.trim()
  if (!connectionString) {
    if (process.env.VERCEL) throw new Error('DATABASE_URL is required on Vercel')
    return null
  }
  const sql = neon(connectionString)
  await sql`CREATE TABLE IF NOT EXISTS aed_account_data (id INTEGER PRIMARY KEY, payload JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`
  await sql`INSERT INTO aed_account_data (id, payload) VALUES (1, ${JSON.stringify(defaultStore)}::jsonb) ON CONFLICT (id) DO NOTHING`
  return sql
}

const localFolder = join(process.cwd(), 'data')
const localFile = join(localFolder, 'aed-account.json')

export async function readAedStore(): Promise<AedStore> {
  const sql = await postgres()
  if (sql) {
    const rows = await sql`SELECT payload FROM aed_account_data WHERE id = 1`
    return normalizeStore(rows[0]?.payload)
  }
  try {
    return normalizeStore(JSON.parse(await readFile(localFile, 'utf8')))
  } catch {
    await mkdir(localFolder, { recursive: true })
    await writeFile(localFile, JSON.stringify(defaultStore, null, 2), 'utf8')
    return structuredClone(defaultStore)
  }
}

export async function writeAedStore(store: AedStore) {
  const normalized = normalizeStore(store)
  const sql = await postgres()
  if (sql) {
    await sql`UPDATE aed_account_data SET payload = ${JSON.stringify(normalized)}::jsonb, updated_at = NOW() WHERE id = 1`
    return calculateAedData(normalized)
  }
  await mkdir(localFolder, { recursive: true })
  await writeFile(localFile, JSON.stringify(normalized, null, 2), 'utf8')
  return calculateAedData(normalized)
}

export { defaultStore }
