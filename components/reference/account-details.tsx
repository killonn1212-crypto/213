'use client'

import { useRef, useState, type FormEvent } from 'react'
import { getDubaiToday } from '@/lib/dubai-time'
import type { AedData } from '@/lib/aed-types'
import { useDemoTransition } from './payment-shared'
import { ChevronDown, ChevronUp, CircleHelp, Printer, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { transactionsInRange } from '@/lib/reference-data'
import { AccountInformation } from './account-information'
import { LoadingOverlay } from './loading-overlay'
import { ReferenceDatePicker } from './date-picker'
import { DocumentIcon, IconButton } from './shell'
import { TransactionTable } from './transaction-table'
import { useCurrentDate } from './use-current-date'

export function AccountDetails({ open, onOpenChange, aedData, onRefresh }: { open: boolean; onOpenChange: (open: boolean) => void; aedData?: AedData | null; onRefresh?: () => void | Promise<void> }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="account-dialog font-sans" showCloseButton={false} aria-modal="true">
        <header className="account-dialog-header">
          <DialogTitle>Account Details</DialogTitle>
          <DialogDescription className="sr-only">帳戶資訊、餘額，以及影片中的交易紀錄。</DialogDescription>
          <div className="dialog-header-actions">
            <IconButton aria-label="說明" disabled><CircleHelp aria-hidden="true" /></IconButton>
            <IconButton aria-label="帳戶文件" disabled><DocumentIcon /></IconButton>
            <IconButton aria-label="列印" disabled><Printer aria-hidden="true" /></IconButton>
            <DialogClose render={<IconButton aria-label="關閉帳戶詳情" />}><X aria-hidden="true" /></DialogClose>
          </div>
        </header>
        {open ? <AccountDetailsBody aedData={aedData} onRefresh={onRefresh} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function AccountDetailsBody({ aedData, onRefresh }: { aedData?: AedData | null; onRefresh?: () => void | Promise<void> }) {
  const [mode, setMode] = useState<'current' | 'custom'>('current')
  const [selectedFrom, setFrom] = useState<Date | undefined>(() => getDubaiToday())
  const [selectedTo, setTo] = useState<Date | undefined>(() => getDubaiToday())
  const [range, setRange] = useState<{ from: Date; to: Date } | null>(null)
  const [expanded, setExpanded] = useState(true)
  const { busy: initialLoading } = useDemoTransition('load')
  const { busy: queryLoading, run, cancel } = useDemoTransition()
  const tableScroll = useRef<HTMLDivElement>(null)
  const todayKey = useCurrentDate()
  const today = new Date(`${todayKey}T00:00:00`)
  const from = mode === 'current' ? today : selectedFrom
  const to = mode === 'current' ? today : selectedTo
  const rows = transactionsInRange(range?.from ?? today, range?.to ?? today, aedData?.transactions)
  const validRange = from && to && from <= to && to <= today

  function changeMode(value: unknown) {
    if (value === 'current') {
      const today = getDubaiToday()
      setMode('current')
      setFrom(today)
      setTo(today)
    } else if (value === 'custom') {
      setMode('custom')
      setFrom(undefined)
      setTo(undefined)
    }
  }

  function runQuery(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    if (!from || !to || !validRange || queryLoading || initialLoading) return
    const nextRange = mode === 'current' ? { from: getDubaiToday(), to: getDubaiToday() } : { from, to }
    setFrom(nextRange.from)
    setTo(nextRange.to)
    run(() => {
      setRange(mode === 'current' ? null : nextRange)
      if (tableScroll.current) tableScroll.current.scrollTop = 0
    }, 'query')
  }

  function reset() {
    cancel()
    const today = getDubaiToday()
    setMode('current')
    setFrom(today)
    setTo(today)
    setRange(null)
    if (tableScroll.current) tableScroll.current.scrollTop = 0
  }

  return (
    <>
      <div className="account-details-scroll" data-testid="details-scroll" aria-busy={queryLoading || initialLoading} inert={queryLoading}>
        <AccountInformation account={aedData?.account} />
        <button type="button" className="statement-toggle" aria-expanded={expanded} aria-controls="statement-content" onClick={() => setExpanded(!expanded)}>
          <span>View Statement</span>{expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
        </button>
        {expanded ? (
          <div id="statement-content">
            <form className="statement-filter" onSubmit={runQuery}>
              <FieldGroup className="statement-field-group">
                <p id="date-range-label" className="date-range-label">Date Range</p>
                <RadioGroup value={mode} onValueChange={changeMode} aria-labelledby="date-range-label" className="date-mode-group">
                  <Field orientation="horizontal" className="current-date-option">
                    <RadioGroupItem value="current" id="current-range" aria-label="Current Day" />
                    <div className="reference-select-wrap">
                      <select className="reference-select" aria-label="預設日期期間" value={mode === 'current' ? 'current' : ''} onChange={() => changeMode('current')}>
                        {mode === 'custom' ? <option value="" /> : null}<option value="current">Current Day</option>
                      </select><ChevronDown aria-hidden="true" />
                    </div>
                  </Field>
                  <Field orientation="horizontal" className="custom-date-option">
                    <RadioGroupItem value="custom" id="custom-range" aria-label="自訂日期範圍" />
                    <FieldLabel htmlFor="from-date">From</FieldLabel>
                    <ReferenceDatePicker id="from-date" label="選擇起始日期" value={from} onChange={(date) => { setFrom(date); if (date && to && to < date) setTo(undefined) }} disabled={mode !== 'custom'} />
                    <FieldLabel htmlFor="to-date">To</FieldLabel>
                    <ReferenceDatePicker id="to-date" label="選擇結束日期" value={to} onChange={setTo} minimumDate={from} disabled={mode !== 'custom'} />
                  </Field>
                </RadioGroup>
                <div className="filter-submit-actions">
                  <Button size="reference-action" type="submit" disabled={!validRange || queryLoading || initialLoading}>Go</Button>
                  <Button variant="outline" size="reference-action" type="button" onClick={reset}>Reset</Button>
                </div>
              </FieldGroup>
            </form>
            <TransactionTable rows={rows} loading={initialLoading} scrollRef={tableScroll} onRefresh={() => { void onRefresh?.(); runQuery() }} />
          </div>
        ) : null}
      </div>
      <footer className="account-dialog-footer"><DialogClose render={<Button variant="outline" size="reference" />}>Close</DialogClose></footer>
      {queryLoading ? <LoadingOverlay className="query-loading-overlay" /> : null}
    </>
  )
}
