'use client'

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { getDemoDelay, type DemoOperation } from '@/lib/demo-timing'
import { ChevronDown, ChevronUp, EllipsisVertical, Maximize, RotateCw, Settings, X } from 'lucide-react'
import { DialogClose, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { IconButton } from './shell'

export function PaymentDialogHeader({ title, description, actions, busy = false }: { title: string; description?: string; actions?: ReactNode; busy?: boolean }) {
  return (
    <header className="account-dialog-header">
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription className="sr-only">{description ?? '參考影片的純前端測試畫面，不連接真實銀行或付款服務。'}</DialogDescription>
      <div className="dialog-header-actions">
        {actions}
        <DialogClose disabled={busy} render={<IconButton aria-label={`關閉 ${title}`} />}><X aria-hidden="true" /></DialogClose>
      </div>
    </header>
  )
}

export function PaymentSection({ title, children, defaultOpen = true, className }: { title: string; children: ReactNode; defaultOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section className={cn('payment-section', className)}>
      <button type="button" className="statement-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>{title}</span>{open ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
      </button>
      <div id={id} hidden={!open} className="payment-section-body">{children}</div>
    </section>
  )
}

export function PaymentReadout({ label, children, className }: { label: ReactNode; children?: ReactNode; className?: string }) {
  return <dl className={cn('payment-readout', className)}><dt>{label}</dt><dd>{children ?? '--'}</dd></dl>
}

export function PaymentField({ id, label, error, children, className }: { id: string; label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <Field className={cn('payment-field', className)} data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </Field>
  )
}

export function PaymentSelect({ id, value, onChange, options, error, disabled = false, ariaLabel, includeEmpty = false, optionsClassName }: {
  id: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  error?: string
  disabled?: boolean
  ariaLabel?: string
  includeEmpty?: boolean
  optionsClassName?: string
}) {
  const items = includeEmpty ? [{ value: '', label: 'Select' }, ...options] : options

  return (
    <Select items={items} value={value || null} onValueChange={(next) => onChange(next ?? '')} disabled={disabled}>
      <SelectTrigger id={id} className="payment-select" title={options.find((option) => option.value === value)?.label} aria-label={ariaLabel} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}>
        <SelectValue placeholder="Select" />
      </SelectTrigger>
      <SelectContent className={cn('payment-select-options', optionsClassName)} alignItemWithTrigger={false} align="start" sideOffset={2}>
        <SelectGroup>{items.map((option) => <SelectItem key={option.value} value={option.value} title={option.label}>{option.label}</SelectItem>)}</SelectGroup>
      </SelectContent>
    </Select>
  )
}

export function PanelControls({ onRefresh, busy = false, onMaximize, maximized, label }: { onRefresh: () => void; busy?: boolean; onMaximize?: () => void; maximized?: boolean; label?: string }) {
  return (
    <div className="summary-toolbar-actions">
      <IconButton aria-label={label ? `${label}設定` : '設定'} disabled><Settings aria-hidden="true" /></IconButton>
      <IconButton aria-label={label ? `重新載入${label}` : '重新載入'} onClick={onRefresh} disabled={busy}><RotateCw aria-hidden="true" /></IconButton>
      <IconButton aria-label={label ? `${label}更多選項` : '更多選項'} disabled><EllipsisVertical aria-hidden="true" /></IconButton>
      <IconButton aria-label={label ? `切換${label}展開檢視` : '切換展開檢視'} aria-pressed={onMaximize ? maximized : undefined} disabled={!onMaximize} onClick={onMaximize}><Maximize aria-hidden="true" /></IconButton>
    </div>
  )
}

export function PaymentInformationNote() {
  return (
    <aside className="payment-information-note" aria-label="Important Information">
      <h3>Important Information:</h3>
      <p>The value date is calculated automatically and will change based on the</p>
      <ul>
        <li>- currency cutoff time</li>
        <li>- country holiday</li>
        <li>- date and time when the payment is authorized or released to the bank for processing</li>
      </ul>
    </aside>
  )
}

export function useDemoTransition(initialOperation?: DemoOperation) {
  const [busy, setBusy] = useState(Boolean(initialOperation))
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const running = useRef(Boolean(initialOperation))

  useEffect(() => {
    if (initialOperation) {
      running.current = true
      setBusy(true)
      timer.current = setTimeout(() => {
        timer.current = null
        running.current = false
        setBusy(false)
      }, getDemoDelay(initialOperation))
    }
    return () => {
      if (timer.current !== null) clearTimeout(timer.current)
      timer.current = null
      running.current = false
    }
  }, [initialOperation])

  const cancel = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    running.current = false
    setBusy(false)
  }, [])

  const run = useCallback((complete: () => void, operation: DemoOperation = 'submit') => {
    if (running.current) return
    running.current = true
    setBusy(true)
    timer.current = setTimeout(() => {
      timer.current = null
      running.current = false
      setBusy(false)
      complete()
    }, getDemoDelay(operation))
  }, [])

  return { busy, run, cancel }
}
