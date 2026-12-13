export const referenceAccounts = [
  { number: '1015977568201', name: 'Aetherlink Tech…', currency: 'AED', available: '134.76', preferred: '134.76' },
] as const

const narrations = {
  vat: 'VALUE ADDE…',
  charge: 'CHARGESDT…',
  debit: 'DFT-DTB TT R…',
  transfer: 'TRANSFER-D…',
  ipp: 'IPP Customer …',
  transferVat: 'TRANSFERVal…',
  transferPayment: 'TRANSFERPa…',
  transferFee: 'TRANSFERFin…',
  transferNo: 'TRANSFERNO…',
} as const

export type ReferenceTransaction = {
  id: string
  date: string
  valueDate: string
  narration: string
  reference: string
  debit: number
  credit: number
  balance: number
}

function entry(
  date: string,
  narration: keyof typeof narrations,
  reference: string,
  debit: number,
  credit: number,
  balance: number,
  valueDate = date,
): Omit<ReferenceTransaction, 'id'> {
  return { date, valueDate, narration: narrations[narration], reference, debit, credit, balance }
}

export const referenceTransactions: readonly ReferenceTransaction[] = [
  entry('2026-12-13', 'vat', '25-399342420-1-151', 0.05, 0, 228.95),
  entry('2026-12-13', 'charge', '25-399342420-1-151', 1, 0, 229),
  entry('2026-12-13', 'debit', '25-399342420-1-151', 50, 0, 230),
  entry('2026-12-13', 'ipp', '1625-208138448-1-421', 0, 280, 280),
  entry('2026-12-02', 'transferVat', '--', 0.46, 0, 0, '2026-11-30'),
  entry('2026-12-02', 'transferPayment', '--', 9.3, 0, 0.46, '2026-11-30'),
  entry('2026-12-02', 'transferVat', '--', 7.5, 0, 9.76, '2026-11-30'),
  entry('2026-12-02', 'transferNo', '--', 150, 0, 17.26, '2026-11-30'),
  entry('2026-11-23', 'transfer', '25-393983830-1-151', 0, 18.27, 167.26),
  entry('2026-11-20', 'vat', '25-393631151-1-151', 0.05, 0, 148.99),
  entry('2026-11-20', 'charge', '25-393631151-1-151', 1, 0, 149.04),
  entry('2026-11-20', 'debit', '25-393631151-1-151', 42300, 0, 150.04),
  entry('2026-11-20', 'transfer', '25-393630217-1-151', 0, 42374.8, 42450.04),
  entry('2026-11-20', 'transfer', '25-393569777-1-151', 30, 0, 75.24),
  entry('2026-11-16', 'transfer', '25-392829309-1-151', 50, 0, 105.24),
  entry('2026-11-12', 'transfer', '25-392237753-1-151', 0, 7.31, 155.24),
  entry('2026-11-11', 'transfer', '25-392096266-1-151', 0, 19.74, 147.93),
  entry('2026-11-10', 'vat', '25-391871118-1-151', 0.05, 0, 128.19),
  entry('2026-11-10', 'charge', '25-391871118-1-151', 1, 0, 128.24),
  entry('2026-11-10', 'debit', '25-391871118-1-151', 37200, 0, 129.24),
  entry('2026-11-10', 'transfer', '25-391870387-1-151', 0, 37278.87, 37329.24),
  entry('2026-11-09', 'vat', '25-391761196-1-151', 0.05, 0, 50.37),
  entry('2026-11-09', 'charge', '25-391761196-1-151', 1, 0, 50.42),
  entry('2026-11-09', 'debit', '25-391761196-1-151', 56600, 0, 51.42),
  entry('2026-11-09', 'transfer', '25-391760858-1-151', 0, 56584.97, 56651.42),
  entry('2026-11-09', 'transfer', '25-391650638-1-151', 50, 0, 66.45),
  entry('2026-11-04', 'vat', '25-390748519-1-151', 0.05, 0, 116.45),
  entry('2026-11-04', 'charge', '25-390748519-1-151', 1, 0, 116.5),
  entry('2026-11-04', 'debit', '25-390748519-1-151', 35600, 0, 117.5),
  entry('2026-11-04', 'transfer', '25-390747264-1-151', 0, 35635.02, 35717.5),
  entry('2026-11-04', 'transferVat', '--', 7.5, 0, 82.48),
  entry('2026-11-04', 'transferFee', '--', 150, 0, 89.98),
  entry('2026-11-04', 'transferVat', '--', 1.71, 0, 239.98),
  entry('2026-11-04', 'transferFee', '--', 34.3, 0, 241.69),
  entry('2026-11-03', 'vat', '25-390454648-1-151', 0.05, 0, 275.99),
  entry('2026-11-03', 'charge', '25-390454648-1-151', 1, 0, 276.04),
  entry('2026-11-03', 'debit', '25-390454648-1-151', 36600, 0, 277.04),
  entry('2026-11-03', 'transfer', '25-390452504-1-151', 0, 36877.04, 36877.04),
  entry('2026-11-03', 'transferVat', '--', 1.74, 0, 0),
  entry('2026-11-03', 'transferPayment', '--', 34.79, 0, 1.74),
  entry('2026-11-02', 'transfer', '25-390380147-1-151', 0, 36.53, 36.53),
  entry('2026-11-02', 'transferVat', '--', 1.5, 0, 0, '2026-10-31'),
  entry('2026-11-02', 'transferPayment', '--', 29.91, 0, 1.5, '2026-10-31'),
  entry('2026-10-29', 'vat', '25-388894846-1-151', 0.05, 0, 31.41),
  entry('2026-10-29', 'charge', '25-388894846-1-151', 1, 0, 31.46),
  entry('2026-10-29', 'debit', '25-388894846-1-151', 36500, 0, 32.46),
  entry('2026-10-29', 'transfer', '25-388893298-1-151', 0, 36511.74, 36532.46),
  entry('2026-10-29', 'transfer', '25-388873067-1-151', 20, 0, 20.72),
  entry('2026-10-27', 'vat', '25-388165671-1-151', 0.05, 0, 40.72),
  entry('2026-10-27', 'charge', '25-388165671-1-151', 1, 0, 40.77),
  entry('2026-10-27', 'debit', '25-388165671-1-151', 36550, 0, 41.77),
  entry('2026-10-27', 'transfer', '25-388163689-1-151', 0, 36566.53, 36591.77),
  entry('2026-10-26', 'transfer', '25-387894165-1-151', 30, 0, 25.24),
  entry('2026-10-23', 'vat', '25-387278637-1-151', 0.05, 0, 55.24),
  entry('2026-10-23', 'charge', '25-387278637-1-151', 1, 0, 55.29),
  entry('2026-10-23', 'debit', '25-387278637-1-151', 102310, 0, 56.29),
  entry('2026-10-23', 'transfer', '25-387277911-1-151', 0, 102320.53, 102366.29),
  entry('2026-10-22', 'vat', '25-386955318-1-151', 0.05, 0, 45.76),
  entry('2026-10-22', 'charge', '25-386955318-1-151', 1, 0, 45.81),
  entry('2026-10-22', 'debit', '25-386955318-1-151', 92250, 0, 46.81),
  entry('2026-10-22', 'transfer', '25-386954323-1-151', 0, 92274.78, 92296.81),
  entry('2026-10-22', 'transfer', '25-386934377-1-151', 20, 0, 22.03),
  entry('2026-10-14', 'transferVat', '--', 7.5, 0, 42.03),
  entry('2026-10-14', 'transferFee', '--', 150, 0, 49.53),
  entry('2026-10-14', 'transferVat', '--', 3.54, 0, 199.53),
  entry('2026-10-14', 'transferFee', '--', 70.85, 0, 203.07),
  entry('2026-10-13', 'vat', '25-385452191-1-151', 0.05, 0, 273.92),
  entry('2026-10-13', 'charge', '25-385452191-1-151', 1, 0, 273.97),
  entry('2026-10-13', 'debit', '25-385452191-1-151', 348550, 0, 274.97),
  entry('2026-10-13', 'transfer', '25-385394025-1-151', 0, 348824.97, 348824.97),
  entry('2026-10-02', 'transferVat', '--', 1.41, 0, 0, '2026-09-30'),
  entry('2026-10-02', 'transferPayment', '--', 28.15, 0, 1.41, '2026-09-30'),
].map((transaction, index) => ({ ...transaction, id: `reference-${index + 1}` }))

const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatAmount(amount: number): string {
  return amountFormatter.format(amount)
}

export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function formatReferenceDate(date: Date | string | undefined): string {
  if (!date) return ''
  return (typeof date === 'string' ? date : dateKey(date)).split('-').reverse().join('-')
}

export function transactionsInRange(from: Date, to: Date, source: readonly ReferenceTransaction[] = referenceTransactions): readonly ReferenceTransaction[] {
  const start = dateKey(from)
  const end = dateKey(to)
  return source.filter((transaction) => transaction.date >= start && transaction.date <= end)
}
