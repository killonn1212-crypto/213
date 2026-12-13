'use client'

import Image from 'next/image'
import { useRef, type RefObject } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { IconButton } from './shell'

export function BeneficiaryConfirmation({ open, onOpenChange, onConfirm, returnFocus }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  returnFocus: RefObject<HTMLButtonElement | null>
}) {
  const contentRef = useRef<HTMLDivElement>(null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange} disablePointerDismissal>
      <DialogContent
        ref={contentRef}
        className="account-dialog beneficiary-confirmation-dialog font-sans"
        overlayClassName="beneficiary-confirmation-overlay"
        showCloseButton={false}
        initialFocus={contentRef}
        finalFocus={returnFocus}
      >
        <header className="account-dialog-header beneficiary-confirmation-header">
          <DialogClose render={<IconButton aria-label="關閉收款人確認" />}><X aria-hidden="true" /></DialogClose>
        </header>
        <div className="beneficiary-confirmation-body">
          <Image src="/reference-beneficiary-verification.png" width={70} height={71} alt="" className="beneficiary-confirmation-icon" />
          <DialogTitle className="beneficiary-confirmation-title">Do you know this beneficiary/supplier?</DialogTitle>
          <DialogDescription className="beneficiary-confirmation-warning">Beneficiary name validation is unavailable for IBAN.</DialogDescription>
          <p className="beneficiary-confirmation-statement">I confirm this beneficiary/supplier is someone I know</p>
          <p className="beneficiary-confirmation-notice">Scammers may pose as representatives of suppliers, government entities, or Emirates NBD, persuading you to send money to unverified accounts.</p>
          <p className="beneficiary-confirmation-guidance">{"Always use UAE IBAN validation feature under Services>>UAE IBAN Validation and/or request IBAN confirmation letter from the Beneficiary's Bank."}</p>
        </div>
        <footer className="account-dialog-footer beneficiary-confirmation-footer">
          <div className="beneficiary-confirmation-actions">
            <DialogClose render={<Button type="button" variant="outline" size="reference" />}>Cancel</DialogClose>
            <Button type="button" size="reference" onClick={onConfirm}>Confirm</Button>
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  )
}
