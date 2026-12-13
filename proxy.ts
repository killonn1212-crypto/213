import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * The same repository can be deployed twice in Vercel. Set ADMIN_MODE=1 only
 * on the private admin project; its domain will open the /admin screen at /
 * while the customer project keeps the original customer homepage at /.
 */
export function proxy(request: NextRequest) {
  if (process.env.ADMIN_MODE !== '1' || request.nextUrl.pathname !== '/') return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = '/admin'
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/'],
}
