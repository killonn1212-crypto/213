'use client'

import { ChevronDown, EllipsisVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { ReactElement } from 'react'
import { IconButton } from './shell'

const paymentTypes = ['Own Account Payment', 'Within Bank Payment', 'Local Currency Payment', 'Foreign Currency Payment', 'Managers Cheque', 'Cash Pickup', 'Cardless Cash Withdrawal']

function PaymentMenuItems({ onCreate }: { onCreate: () => void }) {
  return <DropdownMenuGroup>{paymentTypes.map((label) => <DropdownMenuItem key={label} disabled={label !== 'Local Currency Payment'} onClick={label === 'Local Currency Payment' ? onCreate : undefined}>{label}</DropdownMenuItem>)}</DropdownMenuGroup>
}

export function AccountPaymentMenu({ onCreate, onRefresh, disabled = false }: { onCreate: () => void; onRefresh: () => void; disabled?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger disabled={disabled} render={<IconButton aria-label="更多帳戶操作" />}><EllipsisVertical aria-hidden="true" /></DropdownMenuTrigger>
      <DropdownMenuContent className="payment-action-menu" align="start" alignOffset={20} sideOffset={-10}>
        <DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Initiate Payment</DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="payment-action-menu payment-type-menu"><PaymentMenuItems onCreate={onCreate} /></DropdownMenuSubContent>
          </DropdownMenuSub>
          {['Make Card Payment', 'Pay Utility Bill', 'Deposit Request', 'Enhanced CSV Statement Request', 'MT940 Download'].map((label) => <DropdownMenuItem key={label} disabled>{label}</DropdownMenuItem>)}
          <DropdownMenuItem onClick={onRefresh}>Refresh Balance</DropdownMenuItem>
          <DropdownMenuItem disabled>Payment Tracker Unitary</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function InitiateMenu({ onCreate, trigger, children }: { onCreate: () => void; trigger: ReactElement; children: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger}>{children}</DropdownMenuTrigger>
      <DropdownMenuContent className="payment-action-menu payment-type-menu"><PaymentMenuItems onCreate={onCreate} /></DropdownMenuContent>
    </DropdownMenu>
  )
}

export function PaymentToolbar({ onCreate, onPending, onTrack }: { onCreate: () => void; onPending: () => void; onTrack?: () => void }) {
  return (
    <div className="account-actions">
      <div className="account-primary-actions">
        <InitiateMenu onCreate={onCreate} trigger={<Button variant="outline" size="reference-toolbar" />}>Initiate <ChevronDown data-icon="inline-end" /></InitiateMenu>
        <Button variant="outline" size="reference-toolbar" onClick={onPending}>Pending Activities</Button>
        {onTrack ? <Button variant="outline" size="reference-toolbar" onClick={onTrack}>Track your Payments</Button> : null}
      </div>
      <div className="account-secondary-actions">
        <InitiateMenu onCreate={onCreate} trigger={<Button variant="outline" size="reference" className="initiate-select" />}>I would like to initiate a... <ChevronDown data-icon="inline-end" /></InitiateMenu>
        <span className="fx-symbol" aria-hidden="true">fₓ</span>
      </div>
    </div>
  )
}
