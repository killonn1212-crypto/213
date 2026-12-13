'use client'

import { useState, type FormEvent } from 'react'
import { Info, Search } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { chargeOptions, getBeneficiary, paymentAmount, transferOptions, type PaymentErrors, type PaymentValues } from '@/lib/payment-demo'
import { dateKey, formatAmount, formatReferenceDate, referenceAccounts } from '@/lib/reference-data'
import { getDemoValueDate, getDubaiToday } from '@/lib/dubai-time'
import { BeneficiaryLookup } from './beneficiary-lookup'
import { ReferenceDatePicker } from './date-picker'
import { PaymentDialogHeader, PaymentField, PaymentInformationNote, PaymentReadout, PaymentSection, PaymentSelect } from './payment-shared'

export type ChangePayment = <K extends keyof PaymentValues>(key: K, value: PaymentValues[K]) => void

type FormProps = { values: PaymentValues; onChange: ChangePayment; errors: PaymentErrors; onSubmit: (event: FormEvent<HTMLFormElement>) => void }

export function PaymentForm({ values, onChange, errors, onSubmit }: FormProps) {
  return (
    <form id="local-payment-form" className="payment-form" onSubmit={onSubmit} noValidate onKeyDown={(event) => { if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)) event.preventDefault() }}>
      <DebitFields />
      <BeneficiaryFields values={values} onChange={onChange} error={errors.beneficiaryId} />
      <PaymentSection title="Deal Details" defaultOpen={false}>
        <PaymentReadout label="Deal Number">--</PaymentReadout>
      </PaymentSection>
      <PaymentSection title="Payment Information">
        <PaymentInformation values={values} onChange={onChange} errors={errors} />
      </PaymentSection>
    </form>
  )
}

function DebitFields() {
  const [lookup, setLookup] = useState(false)
  const [balance, setBalance] = useState(false)
  return (
    <PaymentSection title="Debit Information">
      <FieldGroup className="payment-grid debit-grid">
        <PaymentField id="debit-account" label="Debit Account Number*">
          <InputGroup className="payment-search-control">
            <InputGroupInput id="debit-account" value={referenceAccounts[0].number} readOnly />
            <InputGroupAddon align="inline-end"><InputGroupButton size="icon-sm" aria-label="查詢扣款帳戶" onClick={() => setLookup(true)}><Search aria-hidden="true" /></InputGroupButton></InputGroupAddon>
          </InputGroup>
        </PaymentField>
        <PaymentReadout label="Currency">AED</PaymentReadout>
        <PaymentReadout label="Account Name">Aetherlink Technologies FZE</PaymentReadout>
        <PaymentReadout label="Account Type">CURRENT ACCOUNT</PaymentReadout>
        <div className="payment-balance-link">
          <button type="button" className="payment-text-link" aria-expanded={balance} onClick={() => setBalance(!balance)}>View Balance</button>
          {balance ? <PaymentReadout label="Effective Available Balance">AED {referenceAccounts[0].available}</PaymentReadout> : null}
        </div>
      </FieldGroup>
      <Dialog open={lookup} onOpenChange={setLookup}>
        <DialogContent className="account-dialog debit-lookup-dialog font-sans" showCloseButton={false}>
          <PaymentDialogHeader title="Debit Account Lookup" />
          <div className="lookup-table-scroll">
            <table className="reference-table"><thead><tr><th>ACCOUNT NUMBER</th><th>ACCOUNT NAME</th><th>CURRENCY</th></tr></thead>
              <tbody><tr><td><button type="button" className="payment-text-link" onClick={() => setLookup(false)}>{referenceAccounts[0].number}</button></td><td>Aetherlink Technologies FZE</td><td>AED</td></tr></tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </PaymentSection>
  )
}

function BeneficiaryFields({ values, onChange, error }: { values: PaymentValues; onChange: ChangePayment; error?: string }) {
  const [lookup, setLookup] = useState(false)
  const beneficiary = getBeneficiary(values.beneficiaryId)
  return (
    <PaymentSection title="Beneficiary Information">
      <FieldSet className="beneficiary-type-fieldset">
        <FieldLegend>Select Beneficiary Type</FieldLegend>
        <RadioGroup value="existing" className="beneficiary-mode-options" aria-label="Select Beneficiary Type">
          <Field orientation="horizontal" className="payment-radio-field"><RadioGroupItem value="existing" id="existing-beneficiary" /><FieldLabel htmlFor="existing-beneficiary">Existing</FieldLabel></Field>
          <Field orientation="horizontal" className="payment-radio-field"><RadioGroupItem value="new" id="new-beneficiary" disabled /><FieldLabel htmlFor="new-beneficiary">New</FieldLabel></Field>
        </RadioGroup>
      </FieldSet>
      <FieldGroup className="beneficiary-fields">
        <PaymentField id="beneficiary-type" label="Beneficiary Type **" className="beneficiary-type-select">
          <PaymentSelect id="beneficiary-type" value="account" onChange={() => {}} options={[{ value: 'account', label: 'Account' }]} />
        </PaymentField>
        <FieldGroup className="payment-grid beneficiary-primary-grid">
          <PaymentField id="beneficiary-account" label="Beneficiary Account/IBAN Number *" error={error}>
            <InputGroup className="payment-search-control">
              <InputGroupInput id="beneficiary-account" value={beneficiary?.account ?? ''} readOnly aria-invalid={Boolean(error)} aria-describedby={error ? 'beneficiary-account-error' : undefined} onClick={() => setLookup(true)} />
              <InputGroupAddon align="inline-end"><InputGroupButton size="icon-sm" aria-label="查詢收款人" onClick={() => setLookup(true)}><Search aria-hidden="true" /></InputGroupButton></InputGroupAddon>
            </InputGroup>
          </PaymentField>
          <PaymentReadout label="Beneficiary Name">{beneficiary?.name}</PaymentReadout>
          <PaymentReadout label={<span className="beneficiary-validation-label">Beneficiary Name Validation <Info aria-hidden="true" /></span>}>--</PaymentReadout>
        </FieldGroup>
        {beneficiary ? <p className="beneficiary-validation-note" role="status">Beneficiary name validation is unavailable for IBAN.</p> : null}
        <FieldGroup className="payment-grid beneficiary-bank-grid">
          <PaymentReadout label="Beneficiary Bank Country">{beneficiary?.country}</PaymentReadout>
          <PaymentReadout label="Beneficiary Bank">{beneficiary?.bank}</PaymentReadout>
          <PaymentReadout label="Swift/BIC Code">{beneficiary?.swift}</PaymentReadout>
          <PaymentReadout label="Beneficiary Nickname">{beneficiary?.nickname}</PaymentReadout>
          <PaymentReadout label="Branch Name">{beneficiary?.branch}</PaymentReadout>
          <PaymentReadout label="Email ID">--</PaymentReadout>
        </FieldGroup>
      </FieldGroup>
      <BeneficiaryLookup open={lookup} onOpenChange={setLookup} onSelect={(id) => onChange('beneficiaryId', id)} />
    </PaymentSection>
  )
}

function PaymentInformation({ values, onChange, errors }: Pick<FormProps, 'values' | 'onChange' | 'errors'>) {
  const amount = paymentAmount(values.amount)
  const hasValueDate = Boolean(values.chargeType && Number.isFinite(amount) && amount > 0)
  const [readMore, setReadMore] = useState(false)
  function formatEnteredAmount() {
    if (Number.isFinite(amount)) onChange('amount', formatAmount(amount))
  }

  return (
    <FieldGroup className="payment-information-fields">
      <FieldSet className="payment-amount-fieldset">
        <FieldLegend>Please enter either Debit or Payment Amount</FieldLegend>
        <RadioGroup value={values.amountMode} onValueChange={(next) => { if (next === 'payment' || next === 'debit') onChange('amountMode', next) }} className="payment-amount-options" aria-label="Amount type">
          {(['payment', 'debit'] as const).map((mode) => (
            <Field key={mode} orientation="horizontal" className="payment-amount-option" data-invalid={Boolean(errors.amount)}>
              <RadioGroupItem id={`${mode}-mode`} value={mode} />
              <FieldLabel htmlFor={`${mode}-mode`}>{mode === 'payment' ? 'Payment Amount' : 'Debit Amount'}</FieldLabel>
              <div className="payment-amount-currency">{mode === 'payment' ? <PaymentSelect id="payment-currency" ariaLabel="付款幣別" value="AED" onChange={() => {}} options={[{ value: 'AED', label: 'AED' }]} disabled={values.amountMode !== 'payment'} /> : 'AED'}</div>
              {values.amountMode === mode ? <Input id="payment-amount" className="payment-control amount-control" inputMode="decimal" autoComplete="off" aria-label={mode === 'payment' ? 'Payment Amount' : 'Debit Amount'} value={values.amount} maxLength={18} aria-invalid={Boolean(errors.amount)} onChange={(event) => onChange('amount', event.target.value)} onBlur={formatEnteredAmount} /> : <span className="payment-converted-amount">{Number.isFinite(amount) ? formatAmount(amount) : ''}</span>}
            </Field>
          ))}
        </RadioGroup>
        {errors.amount ? <p className="payment-field-error" role="alert">{errors.amount}</p> : null}
      </FieldSet>
      <PaymentField id="charge-type" label="Charge Type*" error={errors.chargeType} className="charge-type-field">
        <PaymentSelect id="charge-type" value={values.chargeType} onChange={(value) => onChange('chargeType', value)} options={chargeOptions} error={errors.chargeType} includeEmpty optionsClassName="reference-payment-options" />
      </PaymentField>
      <PaymentField id="transfer-purpose" label="Purpose Of Transfer **" error={errors.transferPurpose} className="transfer-purpose-field">
        <PaymentSelect id="transfer-purpose" value={values.transferPurpose} onChange={(value) => onChange('transferPurpose', value)} options={transferOptions} error={errors.transferPurpose} includeEmpty optionsClassName="reference-payment-options" />
      </PaymentField>
      <FieldGroup className="payment-dates-grid">
        <PaymentField id="payment-date" label="Payment Date*" error={errors.paymentDate}>
          <ReferenceDatePicker id="payment-date" label="選擇付款日期" value={new Date(`${values.paymentDate}T00:00:00`)} onChange={(date) => { if (date) onChange('paymentDate', dateKey(date)) }} minimumDate={getDubaiToday()} />
        </PaymentField>
        <PaymentReadout label="Value Date">{hasValueDate ? formatReferenceDate(getDemoValueDate(values.paymentDate)) : '--'}</PaymentReadout>
        {hasValueDate ? <PaymentInformationNote /> : null}
      </FieldGroup>
      <PaymentField id="beneficiary-purpose" label="Purpose Of Payment To Beneficiary*" error={errors.beneficiaryPurpose} className="beneficiary-purpose-field">
        <Textarea id="beneficiary-purpose" className="payment-control" value={values.beneficiaryPurpose} maxLength={140} aria-invalid={Boolean(errors.beneficiaryPurpose)} aria-describedby={errors.beneficiaryPurpose ? 'beneficiary-purpose-error' : undefined} onChange={(event) => onChange('beneficiaryPurpose', event.target.value)} />
      </PaymentField>
      <PaymentField id="statement-reference" label="Reference In Your Statement*" error={errors.statementReference} className="statement-reference-field">
        <Input id="statement-reference" className="payment-control" value={values.statementReference} maxLength={35} aria-invalid={Boolean(errors.statementReference)} aria-describedby={errors.statementReference ? 'statement-reference-error' : undefined} onChange={(event) => onChange('statementReference', event.target.value)} />
      </PaymentField>
      <PaymentReadout label="Applicable Charges(In AED And Inclusive Of VAT)">0.00</PaymentReadout>
      <div className="payment-disclaimers">
        <div>
          <h3>Disclaimer:</h3>
          <p>Kindly ensure accurate and valid beneficiary details are updated before initiating a transfer or else your transfer will be rejected and funds credited back in 3 to 5 working days based on confirmation from <button type="button" className="payment-text-link" aria-expanded={readMore} onClick={() => setReadMore(!readMore)}>Read More...</button></p>
          {readMore ? <p>the beneficiary bank.</p> : null}
        </div>
        <div lang="ar" dir="rtl">
          <h3>تنصل:</h3>
          <p>يرجى التأكد من تحديث تفاصيل المستفيد الدقيقة والصحيحة قبل الشروع في التحويل وإلا سيتم رفض التحويل الخاص بك ، وإعادة الأموال في غضون 3 إلى 5 أيام عمل بناءً على تأكيد <button type="button" className="payment-text-link" aria-expanded={readMore} onClick={() => setReadMore(!readMore)}>اقرأ أكثر</button></p>
        </div>
      </div>
      <details className="payment-invoice-details">
        <summary className="payment-text-link">Add/View Invoice Details</summary>
        <PaymentField id="invoice-number" label="Invoice Number"><Input id="invoice-number" className="payment-control" maxLength={35} value={values.invoiceNumber} onChange={(event) => onChange('invoiceNumber', event.target.value)} /></PaymentField>
      </details>
    </FieldGroup>
  )
}
