'use client'

import { Info } from 'lucide-react'
import { FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { chargeOptions, getBeneficiary, paymentAmount, transferOptions, type PaymentValues } from '@/lib/payment-demo'
import { formatAmount, formatReferenceDate, referenceAccounts } from '@/lib/reference-data'
import { formatDubaiDateTime, getDemoValueDate } from '@/lib/dubai-time'
import { PaymentInformationNote, PaymentReadout, PaymentSection } from './payment-shared'

export function PaymentReview({ values, reference, createdAt, status = 'Pending Confirmation' }: { values: PaymentValues; reference: string; createdAt: string; status?: string }) {
  const beneficiary = getBeneficiary(values.beneficiaryId)
  const amount = paymentAmount(values.amount)
  return (
    <div className="payment-review">
      <PaymentSection title="TRANSACTION DETAILS">
        <FieldGroup className="payment-grid review-transaction-grid">
          <PaymentReadout label="Transaction Reference Number">{reference}</PaymentReadout>
          <PaymentReadout label="Transaction Status">{status}</PaymentReadout>
          <PaymentReadout label="Initiator Date And Time"><time dateTime={createdAt} title="迪拜時間 (UTC+4)">{formatDubaiDateTime(createdAt)}</time></PaymentReadout>
          <PaymentReadout label="Initiated By">MOHD ADNAN Bin Ahmad</PaymentReadout>
        </FieldGroup>
      </PaymentSection>
      <PaymentSection title="Debit Information">
        <FieldGroup className="payment-grid review-debit-grid">
          <PaymentReadout label="Debit Account Number"><span className="payment-text-link">{referenceAccounts[0].number}</span></PaymentReadout>
          <PaymentReadout label="Currency">AED</PaymentReadout>
          <PaymentReadout label="Account Name">Aetherlink Technologies FZE</PaymentReadout>
          <PaymentReadout label="Account Type">CURRENT ACCOUNT</PaymentReadout>
        </FieldGroup>
      </PaymentSection>
      <PaymentSection title="Beneficiary Information">
        <div className="review-beneficiary-type">
          <PaymentReadout label="Select Beneficiary Type">Existing</PaymentReadout>
          <PaymentReadout label="Beneficiary Type">Account</PaymentReadout>
        </div>
        <FieldGroup className="payment-grid beneficiary-primary-grid">
          <PaymentReadout label="Beneficiary Account/IBAN Number">{beneficiary?.account}</PaymentReadout>
          <PaymentReadout label="Beneficiary Name">{beneficiary?.name}</PaymentReadout>
          <PaymentReadout label={<span className="beneficiary-validation-label">Beneficiary Name Validation <Info aria-hidden="true" /></span>}>--</PaymentReadout>
        </FieldGroup>
        <p className="beneficiary-validation-note">Beneficiary name validation is unavailable for IBAN.</p>
        <FieldGroup className="payment-grid beneficiary-bank-grid">
          <PaymentReadout label="Beneficiary Bank Country">{beneficiary?.country}</PaymentReadout>
          <PaymentReadout label="Beneficiary Bank">{beneficiary?.bank}</PaymentReadout>
          <PaymentReadout label="Swift/BIC Code">{beneficiary?.swift}</PaymentReadout>
          <PaymentReadout label="Beneficiary Nickname">{beneficiary?.nickname}</PaymentReadout>
          <PaymentReadout label="Branch Name">{beneficiary?.branch}</PaymentReadout>
          <PaymentReadout label="Email ID">--</PaymentReadout>
          <PaymentReadout label="Invoice Number">{values.invoiceNumber || '--'}</PaymentReadout>
        </FieldGroup>
      </PaymentSection>
      <PaymentSection title="Payment Information">
        <div className="review-payment-fields">
          <p>You selected {values.amountMode === 'debit' ? 'Debit Amount' : 'Payment Amount'}</p>
          <div className="review-amount-row"><span className="review-radio" aria-hidden="true" /><span>{values.amountMode === 'debit' ? 'Debit Amount' : 'Payment Amount'}</span><span>AED</span><span>{Number.isFinite(amount) ? formatAmount(amount) : '--'}</span></div>
          <PaymentReadout label="Charge Type">{chargeOptions.find((option) => option.value === values.chargeType)?.label}</PaymentReadout>
          <PaymentReadout label="Purpose Of Transfer">{transferOptions.find((option) => option.value === values.transferPurpose)?.label}</PaymentReadout>
          <FieldGroup className="payment-dates-grid">
            <PaymentReadout label="Payment Date"><Input className="payment-control review-date" aria-label="Payment Date" value={formatReferenceDate(values.paymentDate)} readOnly /></PaymentReadout>
            <PaymentReadout label="Value Date">{formatReferenceDate(getDemoValueDate(values.paymentDate))}</PaymentReadout>
            <PaymentInformationNote />
          </FieldGroup>
          <PaymentReadout label="Purpose Of Payment To Beneficiary">{values.beneficiaryPurpose || '--'}</PaymentReadout>
          <PaymentReadout label="Reference In Your Statement">{values.statementReference || '--'}</PaymentReadout>
          <PaymentReadout label="Applicable Charges(In AED And Inclusive Of VAT)">0.00</PaymentReadout>
          <details className="payment-invoice-details"><summary className="payment-text-link">View Invoice Details</summary><PaymentReadout label="Invoice Number">{values.invoiceNumber || '--'}</PaymentReadout></details>
        </div>
      </PaymentSection>
    </div>
  )
}
