import { getDubaiDateKey } from './dubai-time'

export type DemoBeneficiary = {
  id: string
  nickname: string
  name: string
  account: string
  bank: string
  country: string
  swift: string
  branch: string
  reference: string
}

export const demoBeneficiaries: readonly DemoBeneficiary[] = [
  { id: 'aetherlink', nickname: 'Rain Business Aether', name: 'Aetherlink Technologies FZE', account: 'AE800960000127020020215', bank: 'ZAND BANK P J S C', country: 'UNITED ARAB EMIRATES', swift: '--', branch: 'AL HAIL HOLD…', reference: 'BE1312263364490' },
  { id: 'coinmena', nickname: 'COINMENA FZE', name: 'COINMENAFZE', account: 'AE93096000209010000003', bank: 'ZAND BANK P J S C', country: 'UNITED ARAB EMIRATES', swift: '--', branch: 'AL HAIL HOLD…', reference: '--' },
  { id: 'adnan', nickname: 'Adnan Mash', name: 'Mohd Adnan Bin Ahmad', account: 'AE580330000019102187577', bank: 'MASHREQBANK PSC', country: 'UNITED ARAB EMIRATES', swift: 'BOMLAEADXXX', branch: 'UMNIYATI ST AL ASAYEL STREET 345', reference: 'BE131226327334' },
  { id: 'rain', nickname: 'Rain Business Aetherlink', name: 'Rain Business', account: 'AE800960000127020020215', bank: 'ZAND BANK P J S C', country: 'UNITED ARAB EMIRATES', swift: '--', branch: 'AL HAIL HOLD…', reference: 'BE1409262991037' },
]

export const chargeOptions = [
  { value: 'SHA', label: 'SHA-Charges will be shared' },
  { value: 'OUR', label: 'OUR-Remitter to pay charges' },
  { value: 'BEN', label: 'BEN-Beneficiary to pay charges' },
]

// Preserve the recording's labels; remaining codes follow the published AED purpose-code catalogue.
export const transferOptions = [
  ['ACM', 'Agency Commissions'],
  ['AES', 'Advance payment against EOS'],
  ['AFA', 'Receipts or payments from personal residents bank account or deposits abroad'],
  ['AFL', 'Receipts or payments from personal non-resident bank account in the UAE'],
  ['ALB', 'for Beneficiaries Allowance'],
  ['ALM', 'Alimony'],
  ['ALW', 'Allowance'],
  ['ATS', 'Air transport'],
  ['BMB', 'Beneficiary Marriage Benefit'],
  ['BON', 'Bonus'],
  ['CEA', 'Equity and investment fund shares for the establishment of new company abroad, mergers, acquisitions and capital increases of related companies abroad'],
  ['CEL', 'Equity and investment fund shares for the establishment of new company in the UAE, mergers, acquisitions and capital increases of related companies in the UAE'],
  ['CHC', 'Charitable Contributions'],
  ['CIN', 'Commercial Investments'],
  ['COM', 'Commission'],
  ['COP', 'Compensation'],
  ['DBS', 'Death Benefit Support'],
  ['DIF', 'Debt instruments intragroup loans, securities and deposits foreign'],
  ['DIV', 'Dividend Payouts From FI'],
  ['DLA', 'Purchases and sales of foreign debt securities in not related companies - More than a year'],
  ['DLF', 'Debt instruments intragroup loans, deposits foreign (above 10% share)'],
  ['DLL', 'Purchases and sales of securities issued by residents in not related companies - More than a year'],
  ['DOE', 'Dividends on equity not intra group'],
  ['DSA', 'Purchases and sales of foreign debt securities in not related companies - Less than a year'],
  ['DSF', 'Debt instruments intragroup foreign securities'],
  ['DSL', 'Purchases and sales of securities issued by residents in not related companies - Less than a year'],
  ['EDU', 'Educational Support'],
  ['EMI', 'Equated Monthly Installments'],
  ['EOS', 'End of Service Final Settlement'],
  ['FAM', "Family Support (Workers' remittances)"],
  ['FDA', 'Financial derivatives foreign'],
  ['FDL', 'Financial derivatives in the UAE'],
  ['FIA', 'Investment fund shares foreign'],
  ['FIL', 'Investment fund shares in the UAE'],
  ['FIS', 'Financial services'],
  ['FSA', 'Equity other than investment fund shares in not related companies abroad'],
  ['FSL', 'Equity other than investment fund shares in not related companies in the UAE'],
  ['GDE', 'Goods sold (Exports in fob value)'],
  ['GDI', 'Goods bought (Imports in cif value)'],
  ['GMS', 'Processing repair and maintenance services on goods'],
  ['GOS', 'Government goods and services embassies etc.'],
  ['GRI', 'Government related income taxes tariffs capital transfers etc.'],
  ['IFS', 'Information services'],
  ['IGD', 'Dividends intragroup'],
  ['IGT', 'INTER GROUP TRANSFER'],
  ['IID', 'Interest on debt intragroup'],
  ['INS', 'Insurance services'],
  ['IOD', 'Income on deposits'],
  ['IOL', 'Income on loans'],
  ['IPC', 'Charges for the use of intellectual property royalties'],
  ['IPO', 'IPO Subscriptions'],
  ['IRP', 'INTEREST RATE SWAP PAYMENTS'],
  ['IRW', 'INTEREST RATE UNWIND PAYMENTS'],
  ['ISH', 'Income on investment funds shares'],
  ['ISL', 'Interest on securities more than a year'],
  ['ISS', 'Interest on securities less than a year'],
  ['ITS', 'Computer services'],
  ['LAS', 'Leave Salary'],
  ['LDL', 'Debt instruments intragroup loans, deposits in the UAE (above 10% share)'],
  ['LDS', 'Debt instruments intragroup securities in the UAE'],
  ['LEA', 'Leasing abroad'],
  ['LEL', 'Leasing in the UAE'],
  ['LIP', 'Loan Interest Payments'],
  ['LLA', 'Loans - Drawings or Repayments on loans extended to non-residents - Long term'],
  ['LLL', 'Loans - Drawings or Repayments on foreign loans extended to residents - Long term'],
  ['LNC', 'Loan Charges'],
  ['LND', 'Loan Disbursements From FI'],
  ['LSG', 'Long Service Gratuity'],
  ['MCR', 'Monetary Claim Reimbursements'],
  ['MWI', 'MOBILE WALLET CARD CASH-IN'],
  ['MWO', 'MOBILE WALLET CARD CASH-OUT'],
  ['MWP', 'MOBILE WALLET CARD PAYMENTS'],
  ['OAT', 'OWN ACCOUNT TRANSFER'],
  ['OTS', 'Other modes of transport'],
  ['OVT', 'Overtime'],
  ['PEB', 'Pension for Beneficiary'],
  ['PEN', 'Pension'],
  ['PIN', 'Personal Investments'],
  ['PIP', 'Profits on Islamic products'],
  ['PMS', 'Professional and management consulting services'],
  ['POD', 'Placement of Deposits'],
  ['POR', 'Refunds/Reversals on IPO subscriptions'],
  ['POS', 'POS Merchant Settlement - Merchant Acquiring Settlement'],
  ['PPA', 'Purchase of real estate abroad from residents'],
  ['PPL', 'Purchase of real estate in the UAE from non-residents'],
  ['PRP', 'PROFIT RATE SWAP PAYMENTS'],
  ['PRR', 'Profits or rents on real estate'],
  ['PRS', 'Personal cultural audio visual and recreational services'],
  ['PRW', 'PROFIT RATE UNWIND PAYMENTS'],
  ['RDA', 'Reverse debt instruments abroad'],
  ['RDL', 'Reverse debt instruments in the UAE'],
  ['RDS', 'Research and development services'],
  ['REA', 'Reverse equity share abroad'],
  ['REG', 'Registration Penalty'],
  ['REL', 'Reverse equity share in the UAE'],
  ['RFS', 'Repos on foreign securities'],
  ['RLS', 'Repos on securities issued by residents'],
  ['RNT', 'Rent Payments'],
  ['SAA', 'Salary Advance'],
  ['SAL', 'Salary'],
  ['SCO', 'Construction'],
  ['SLA', 'Loans - Drawings or Repayments on loans extended to non-residents - Short term'],
  ['SLL', 'Loans - Drawings or Repayments on foreign loans extended to residents - Short term'],
  ['STR', 'Travel'],
  ['STS', 'Sea transport'],
  ['SVI', 'STORED VALUE CARD CASH-IN'],
  ['SVO', 'STORED VALUE CARD CASH-OUT'],
  ['SVP', 'STORED VALUE CARD PAYMENTS'],
  ['TAX', 'TAX Payment'],
  ['TCP', 'Trade credits and advances payable'],
  ['TCR', 'Trade credits and advances receivable'],
  ['TCS', 'Telecommunication services'],
  ['TKT', 'Tickets'],
  ['TOF', 'Transfer of funds between persons Normal and Juridical'],
  ['TTS', 'Technical trade-related and other business services'],
  ['UFP', 'Unclaimed Funds Placement'],
  ['UTL', 'Utility Bill Payments'],
  ['WIB', 'Work Injury Benefit'],
  ['XAT', 'TAX Refund'],
].map(([value, description]) => ({ value, label: `${value}-${description}` }))

export type PaymentValues = {
  beneficiaryId: string
  amountMode: 'payment' | 'debit'
  amount: string
  chargeType: string
  transferPurpose: string
  paymentDate: string
  beneficiaryPurpose: string
  statementReference: string
  invoiceNumber: string
}

export type DemoPaymentStatus = 'pending' | 'released' | 'draft' | 'template' | 'rejected'
export type DemoPayment = { id: string; values: PaymentValues; status: DemoPaymentStatus; createdAt: string }
export type PaymentErrors = Partial<Record<keyof PaymentValues, string>>

export function emptyPayment(beneficiaryId = ''): PaymentValues {
  return {
    beneficiaryId,
    amountMode: 'payment',
    amount: '',
    chargeType: '',
    transferPurpose: '',
    paymentDate: getDubaiDateKey(),
    beneficiaryPurpose: '',
    statementReference: '',
    invoiceNumber: '',
  }
}

export function paymentAmount(value: string): number {
  const normalized = value.replaceAll(',', '').trim()
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Number(normalized) : Number.NaN
}

export function validatePayment(values: PaymentValues): PaymentErrors {
  const errors: PaymentErrors = {}
  const amount = paymentAmount(values.amount)
  if (!demoBeneficiaries.some((beneficiary) => beneficiary.id === values.beneficiaryId)) errors.beneficiaryId = '請選擇影片中的測試收款人。'
  if (!Number.isFinite(amount) || amount <= 0 || amount > 999999999.99) errors.amount = '請輸入大於 0 的金額，最多兩位小數。'
  if (!chargeOptions.some((option) => option.value === values.chargeType)) errors.chargeType = '請選擇費用承擔方式。'
  if (!transferOptions.some((option) => option.value === values.transferPurpose)) errors.transferPurpose = '請選擇匯款用途。'
  if (values.paymentDate !== getDubaiDateKey()) errors.paymentDate = '請選擇迪拜當地的今日日期。'
  if (!values.beneficiaryPurpose.trim() || values.beneficiaryPurpose.length > 140) errors.beneficiaryPurpose = '請輸入付款用途，最多 140 個字元。'
  if (!values.statementReference.trim() || values.statementReference.length > 35) errors.statementReference = '請輸入交易附言，最多 35 個字元。'
  return errors
}

export function getBeneficiary(id: string) {
  return demoBeneficiaries.find((beneficiary) => beneficiary.id === id)
}

export const demoTransactionHistory = [
  { id: 'history-1', date: '13-12-2026', type: 'Local Currency Payment', account: '1015977568201', beneficiaryAccount: 'AE8009600001…', beneficiaryName: 'Aetherlink Technologies FZE', currency: 'AED', amount: 10000, status: 'Ready for Rollback', reference: 'Payment' },
  { id: 'history-2', date: '13-12-2026', type: 'Local Currency Payment', account: '1015977568201', beneficiaryAccount: 'AE8009600001…', beneficiaryName: 'Aetherlink Technologies FZE', currency: 'AED', amount: 50, status: 'Credited to Beneficiary', reference: 'Paayment' },
  { id: 'history-3', date: '13-12-2026', type: 'Local Currency Payment', account: '1015977568201', beneficiaryAccount: 'AE8009600001…', beneficiaryName: 'Rain Business', currency: 'AED', amount: 50, status: 'Credited to Beneficiary', reference: 'Payment' },
  { id: 'history-4', date: '23-11-2026', type: 'Own Account Payment', account: '1025977568202', beneficiaryAccount: '1015977568201', beneficiaryName: 'Aetherlink Technologies FZE', currency: 'AED', amount: 18.27, status: 'Processed by Bank', reference: 'Payment' },
  { id: 'history-5', date: '20-11-2026', type: 'Local Currency Payment', account: '1015977568201', beneficiaryAccount: 'AE9309600002…', beneficiaryName: 'COINMENAFZE', currency: 'AED', amount: 42300, status: 'Credited to Beneficiary', reference: 'Payment' },
  { id: 'history-6', date: '20-11-2026', type: 'Own Account Payment', account: '1025977568202', beneficiaryAccount: '1015977568201', beneficiaryName: 'Aetherlink Technologies FZE', currency: 'AED', amount: 42374.8, status: 'Processed by Bank', reference: 'Payment' },
  { id: 'history-7', date: '20-11-2026', type: 'Own Account Payment', account: '1015977568201', beneficiaryAccount: '1025977568202', beneficiaryName: 'Aetherlink Technologies FZE', currency: 'USD', amount: 8.14, status: 'Processed by Bank', reference: 'Payment' },
  { id: 'history-8', date: '16-11-2026', type: 'Local Currency Payment', account: '1015977568201', beneficiaryAccount: 'AE8009600001…', beneficiaryName: 'Rain Business', currency: 'AED', amount: 50, status: 'Processed by Bank', reference: 'Payment' },
] as const

export function paymentStatusLabel(status: DemoPaymentStatus) {
  const labels = { pending: 'Ready for Authorization', released: 'Ready for Authorization', draft: 'Saved As Draft', template: 'Template', rejected: 'Rejected' }
  return labels[status]
}
