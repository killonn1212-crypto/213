'use client'

import { useState, type ComponentProps } from 'react'
import { CalendarDays, ChevronDown } from 'lucide-react'
import type { CaptionLabel } from 'react-day-picker'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { formatReferenceDate } from '@/lib/reference-data'
import { useCurrentDate } from './use-current-date'

function ReferenceCaption({ children, ...props }: ComponentProps<typeof CaptionLabel>) {
  return <span {...props} className="reference-month-caption">{children}<ChevronDown aria-hidden="true" /></span>
}

export function ReferenceDatePicker({ id, label, value, onChange, disabled, minimumDate }: {
  id: string
  label: string
  value: Date | undefined
  onChange: (date: Date | undefined) => void
  disabled?: boolean
  minimumDate?: Date
}) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState<Date>()
  const todayKey = useCurrentDate()
  const today = new Date(`${todayKey}T00:00:00`)

  return (
    <Popover open={open} onOpenChange={(nextOpen) => { setOpen(nextOpen); if (nextOpen) setMonth(undefined) }}>
      <PopoverTrigger id={id} disabled={disabled} className="reference-date-trigger" aria-label={label}>
        <span>{formatReferenceDate(value)}</span><CalendarDays aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent className="reference-datepicker font-sans" align="start" sideOffset={1} aria-label={label}>
        <Calendar
          mode="single"
          month={month ?? value ?? today}
          onMonthChange={setMonth}
          selected={value}
          today={today}
          onSelect={(date) => { onChange(date); setOpen(false) }}
          disabled={minimumDate ? [{ after: today }, { before: minimumDate }] : { after: today }}
          showOutsideDays
          fixedWeeks
          className="reference-calendar"
          components={{ CaptionLabel: ReferenceCaption }}
          formatters={{ formatWeekdayName: (day) => ['S', 'M', 'T', 'W', 'T', 'F', 'S'][day.getDay()] }}
          labels={{ labelPrevious: () => '上一個月', labelNext: () => '下一個月' }}
        />
        <div className="calendar-footer"><Button size="reference-small" onClick={() => { onChange(undefined); setOpen(false) }}>Clear</Button></div>
      </PopoverContent>
    </Popover>
  )
}
