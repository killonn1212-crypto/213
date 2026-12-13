export const DUBAI_TIME_ZONE = 'Asia/Dubai'

const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: DUBAI_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: DUBAI_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

export function getDubaiDateKey(instant = new Date()): string {
  const parts = dateFormatter.formatToParts(instant)
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? ''
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function getDubaiToday(instant = new Date()): Date {
  // Calendar selections are local wall dates, not instants to convert a second time.
  return new Date(`${getDubaiDateKey(instant)}T00:00:00`)
}

export function formatDubaiDateTime(instant: Date | string): string {
  const date = typeof instant === 'string' ? new Date(instant) : instant
  return `${getDubaiDateKey(date).split('-').reverse().join('-')} ${timeFormatter.format(date)}`
}

export function getDemoValueDate(paymentDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) return ''
  const date = new Date(`${paymentDate}T00:00:00Z`)
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== paymentDate) return ''
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}
