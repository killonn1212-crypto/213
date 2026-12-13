'use client'

import { useEffect, useState } from 'react'
import { getDubaiDateKey } from '@/lib/dubai-time'

export function useCurrentDate() {
  const [today, setToday] = useState(() => getDubaiDateKey())

  useEffect(() => {
    const update = () => setToday(getDubaiDateKey())
    update()
    const timer = window.setInterval(update, 1000)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('focus', update)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('focus', update)
    }
  }, [])

  return today
}
