import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const browserKey =
    (process.env.GOOGLE_MAPS_BROWSER_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '').trim() ||
    null
  const hasServerIntel = Boolean((process.env.GOOGLE_MAPS_SERVER_KEY || '').trim())

  return NextResponse.json(
    {
      browserKey,
      hasServerIntel,
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=300',
      },
    },
  )
}
