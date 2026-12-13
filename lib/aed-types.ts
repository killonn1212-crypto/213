import type { DemoPayment } from './payment-demo'

export type AedAccount = {
  cif: string
  number: string
  name: string
  type: string
  currency: 'AED'
  effectiveAvailable: number
  preferredCurrency: 'AED'
  preferredAvailable: number
  status: string
  country: string
  nomineeDetails: string
  bicCode: string
  iban: string
  registeredAddress: string
  currentBalance: number
  unclearedBalance: number
  taxRegistrationNumber: string
  mailingAddress: string
}

export type AedStoredAccount = Omit<AedAccount, 'currentBalance'>

export type AedTransactionInput = {
  id: string
  date: string
  valueDate: string
  narration: string
  reference: string
  debit: number
  credit: number
  createdAt: number
}

export type AedTransaction = AedTransactionInput & { balance: number }

export type AedStore = {
  account: AedStoredAccount
  openingBalance: number
  transactions: AedTransactionInput[]
  payments: DemoPayment[]
}

export type AedData = {
  account: AedAccount
  openingBalance: number
  transactions: AedTransaction[]
  updatedAt: string
}

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function transactionNet(transactions: readonly AedTransactionInput[]) {
  return roundMoney(transactions.reduce((total, item) => total + item.credit - Math.abs(item.debit), 0))
}

/**
 * Running balances are calculated from the oldest transaction forward. The
 * API always sends the rendered list newest-first, while the balance itself
 * remains deterministic when records share a date.
 */
export function calculateAedData(store: AedStore): AedData {
  let runningBalance = roundMoney(store.openingBalance)
  const balances = new Map<string, number>()
  const chronological = [...store.transactions].sort((a, b) => {
    return a.date.localeCompare(b.date) || a.createdAt - b.createdAt || a.id.localeCompare(b.id)
  })

  for (const transaction of chronological) {
    runningBalance = roundMoney(runningBalance + transaction.credit - Math.abs(transaction.debit))
    balances.set(transaction.id, runningBalance)
  }

  const transactions = [...store.transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt || b.id.localeCompare(a.id))
    .map((transaction) => ({
      ...transaction,
      balance: balances.get(transaction.id) ?? roundMoney(store.openingBalance),
    }))

  return {
    account: {
      ...store.account,
      currentBalance: roundMoney(store.openingBalance + transactionNet(store.transactions)),
    },
    openingBalance: roundMoney(store.openingBalance),
    transactions,
    updatedAt: new Date().toISOString(),
  }
}
