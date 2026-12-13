import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getDemoDelay } from '../lib/demo-timing.ts'
import { formatDubaiDateTime, getDemoValueDate, getDubaiDateKey, getDubaiToday } from '../lib/dubai-time.ts'

test('Dubai dates cross midnight at 20:00 UTC', () => {
  assert.equal(getDubaiDateKey(new Date('2026-12-13T19:59:59Z')), '2026-12-13')
  assert.equal(getDubaiDateKey(new Date('2026-12-13T20:00:00Z')), '2026-12-14')
  assert.equal(formatDubaiDateTime('2026-12-13T20:00:00Z'), '14-12-2026 00:00:00')
  assert.equal(getDubaiDateKey(new Date('2026-12-14T19:59:59Z')), '2026-12-14')
  assert.equal(getDubaiDateKey(new Date('2026-12-14T20:00:00Z')), '2026-12-15')
  assert.equal(getDubaiDateKey(new Date('2026-12-31T20:00:00Z')), '2027-01-01')
})

test('today follows the current clock instead of a fixed reference date', (context) => {
  context.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-14T19:59:59Z') })
  assert.equal(getDubaiDateKey(), '2026-12-14')
  context.mock.timers.tick(2000)
  assert.equal(getDubaiDateKey(), '2026-12-15')
  assert.deepEqual([getDubaiToday().getFullYear(), getDubaiToday().getMonth(), getDubaiToday().getDate()], [2026, 11, 15])
})

test('Dubai uses UTC+4 in summer and winter', () => {
  assert.equal(formatDubaiDateTime('2026-06-15T10:05:09Z'), '15-06-2026 14:05:09')
  assert.equal(formatDubaiDateTime('2026-12-15T10:05:09Z'), '15-12-2026 14:05:09')
})

test('the calendar keeps the Dubai wall date in other browser time zones', () => {
  const originalTimeZone = process.env.TZ
  try {
    for (const timeZone of ['UTC', 'America/Los_Angeles', 'Asia/Tokyo', 'Pacific/Kiritimati']) {
      process.env.TZ = timeZone
      const date = getDubaiToday(new Date('2026-12-13T20:00:00Z'))
      assert.deepEqual([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()], [2026, 11, 14, 0])
    }
  } finally {
    if (originalTimeZone === undefined) delete process.env.TZ
    else process.env.TZ = originalTimeZone
  }
})

test('demo value dates handle month, year and leap-year rollover', () => {
  assert.equal(getDemoValueDate('2026-12-31'), '2027-01-01')
  assert.equal(getDemoValueDate('2028-02-28'), '2028-02-29')
  assert.equal(getDemoValueDate('2028-02-29'), '2028-03-01')
  assert.equal(getDemoValueDate('2026-02-29'), '')
  assert.equal(getDemoValueDate('invalid'), '')
})

test('each operation has bounded fast, medium and slow loading durations', () => {
  for (const operation of ['navigation', 'load', 'lookup', 'refresh', 'query', 'submit']) {
    const durations = [0, 0.25, 0.5, 0.75, 0.999999].map((sample) => getDemoDelay(operation, () => sample))
    assert.equal(new Set(durations).size, durations.length)
    assert.ok(durations.every((duration) => Number.isInteger(duration) && duration >= 250 && duration <= 3600))
    assert.ok(durations[4] > durations[0] * 2)
  }
})
