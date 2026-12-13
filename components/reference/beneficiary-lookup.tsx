'use client'

import { useState } from 'react'
import { LoadingOverlay } from './loading-overlay'
import { useDemoTransition } from './payment-shared'
import { ChevronsUpDown, EllipsisVertical, X } from 'lucide-react'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { demoBeneficiaries } from '@/lib/payment-demo'
import { IconButton } from './shell'

export function BeneficiaryLookup({ open, onOpenChange, onSelect }: { open: boolean; onOpenChange: (open: boolean) => void; onSelect: (id: string) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="account-dialog beneficiary-lookup-dialog font-sans" showCloseButton={false}>
        <header className="lookup-header">
          <div className="lookup-title-row">
            <DialogTitle>Beneficiary Lookup</DialogTitle>
            <div className="dialog-header-actions">
              <IconButton aria-label="更多收款人選項" disabled><EllipsisVertical aria-hidden="true" /></IconButton>
              <DialogClose render={<IconButton aria-label="關閉收款人查詢" />}><X aria-hidden="true" /></DialogClose>
            </div>
          </div>
          <DialogDescription>Note : Only authorized and active beneficiaries will be listed here.</DialogDescription>
        </header>
        {open ? <BeneficiaryRows onSelect={(id) => { onSelect(id); onOpenChange(false) }} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function BeneficiaryRows({ onSelect }: { onSelect: (id: string) => void }) {
  const [ascending, setAscending] = useState(true)
  const { busy, run } = useDemoTransition('lookup')
  const rows = ascending ? demoBeneficiaries : [...demoBeneficiaries].reverse()
  return (
    <div className="lookup-table-scroll" aria-busy={busy}>
        <table className="reference-table lookup-table" inert={busy}>
          <caption className="sr-only">影片中的測試收款人，點選名稱填入付款表單。</caption>
          <thead><tr>
            <th scope="col">BENEFICIARY NICKNAME</th>
            <th scope="col" aria-sort={ascending ? 'ascending' : 'descending'}><button type="button" className="sort-heading" onClick={() => setAscending(!ascending)}>BENEFICIARY NAME <ChevronsUpDown aria-hidden="true" /></button></th>
            <th scope="col">ACCOUNT NUMBER</th><th scope="col">BANK NAME</th><th scope="col">BRANCH NAME</th><th scope="col">BENEFICIARY BANK COUNTRY</th>
          </tr></thead>
          <tbody>{rows.map((beneficiary) => (
            <tr key={beneficiary.id} className="lookup-select-row" onClick={() => run(() => onSelect(beneficiary.id), 'lookup')}>
              <td><button type="button" className="lookup-select-button" aria-label={`選擇 ${beneficiary.nickname}`}>{beneficiary.nickname}</button></td>
              <td title={beneficiary.name}>{beneficiary.name}</td><td>{beneficiary.account}</td><td>{beneficiary.bank}</td><td title={beneficiary.branch}>{beneficiary.branch}</td><td>{beneficiary.country}</td>
            </tr>
          ))}</tbody>
        </table>
      {busy ? <LoadingOverlay /> : null}
    </div>
  )
}
