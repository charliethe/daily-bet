import { NextRequest } from 'next/server'
import { scanMlb } from '@/lib/scanning/mlb-scanner'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { date, sport } = body

    if (!date) {
      return Response.json({ success: false, error: 'Date is required' }, { status: 400 })
    }

    const effectiveSport = sport || 'baseball_mlb'
    const startTime = Date.now()

    let scans
    if (effectiveSport === 'baseball_mlb') {
      scans = await scanMlb(date)
    } else {
      return Response.json({ success: false, error: `Unsupported sport: ${effectiveSport}` }, { status: 400 })
    }

    const duration = Date.now() - startTime
    const totalPlays = scans.reduce((sum, s) => sum + s.plays.length, 0)

    return Response.json({
      success: true,
      sport: effectiveSport,
      date,
      gamesScanned: scans.length,
      betsFound: totalPlays,
      scanDurationMs: duration,
      results: scans.map((s) => ({
        game: `${s.awayTeam} @ ${s.homeTeam}`,
        plays: s.plays,
      })),
    })
  } catch (err) {
    return Response.json({ success: false, error: String(err) }, { status: 500 })
  }
}
