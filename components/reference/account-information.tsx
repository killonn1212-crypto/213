import type { ReactNode } from 'react'
import type { AedAccount } from '@/lib/aed-types'

function InformationField({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <div className={className}><dt>{label}</dt><dd>{children}</dd></div>
}

export function AccountInformation({ account }: { account?: AedAccount | null } = {}) {
  const current = account?.currentBalance ?? 228.95
  const available = account?.effectiveAvailable ?? 134.76
  const registeredAddress = account?.registeredAddress ?? '11,BUSINESSC,SPC FREE ZONESHARJAH PUBLISHING CITY FREE ZONE'
  const addressSuffix = registeredAddress.match(/^(.*)\s+(FREE ZONE)$/)
  return (
    <div className="information-columns">
      <section aria-labelledby="account-information-heading">
        <h2 className="information-heading" id="account-information-heading">Account Information</h2>
        <dl className="account-information-grid">
          <InformationField label="Account Number">{account?.number ?? '1015977568201'}</InformationField>
          <InformationField label="Account Name">{account?.name ?? 'Aetherlink Technologies FZE'}</InformationField>
          <InformationField label="Nominee Details">{account?.nomineeDetails ?? '--'}</InformationField>
          <InformationField label="Currency" className="information-currency">{account?.currency ?? 'AED'}</InformationField>
          <InformationField label="BIC Code" className="information-bic">{account?.bicCode ?? 'EBILAEADXXX'}</InformationField>
          <InformationField label="Account Type" className="information-type">{account?.type ?? 'CURRENT ACCOUNT'}</InformationField>
          <InformationField label="IBAN" className="information-iban">{account?.iban ?? 'AE410260001015977568201'}</InformationField>
          <InformationField label="Registered Address" className="information-address">{addressSuffix ? <>{addressSuffix[1]}<br />{addressSuffix[2]}</> : registeredAddress}</InformationField>
        </dl>
      </section>
      <section aria-labelledby="balance-information-heading">
        <h2 className="information-heading" id="balance-information-heading">Balance Information</h2>
        <dl className="balance-information-grid">
          <InformationField label="Current Balance">{current.toFixed(2)}</InformationField>
          <InformationField label="Effective Available Balance">{available.toFixed(2)}</InformationField>
          <InformationField label="Uncleared Balance" className="information-uncleared">{(account?.unclearedBalance ?? 0).toFixed(2)}</InformationField>
          <InformationField label="Account Status" className="information-status">{account?.status ?? 'Active'}</InformationField>
          <InformationField label="Tax Registration Number" className="information-tax">{account?.taxRegistrationNumber ?? '--'}</InformationField>
          <InformationField label="Mailing Address" className="information-mailing">{account?.mailingAddress ?? '--'}</InformationField>
        </dl>
      </section>
    </div>
  )
}
