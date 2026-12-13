import { NextResponse } from 'next/server'
import { calculateAedData } from '@/lib/aed-types'
import { readAedStore } from '@/lib/aed-store'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    return NextResponse.json(calculateAedData(await readAedStore()), {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    })
  } catch (error) {
    console.error('[aed-public-api] Unable to read AED data', error)
    return NextResponse.json({ error: 'AED data is unavailable' }, { status: 500 })
  }
}
