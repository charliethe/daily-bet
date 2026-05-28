import { NextRequest } from 'next/server'
import { gradeBets } from '@/lib/grading/grade-bets'
import type { Bet } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { date, sport, bets, forceRefresh, sendRecap, emailTo } = body

    if (!date || !sport || !bets || !Array.isArray(bets)) {
      return Response.json({ success: false, error: 'Missing required fields: date, sport, bets' }, { status: 400 })
    }

    const typedBets: Bet[] = bets
    const results = await gradeBets(typedBets, date, sport)

    const graded = results.filter((r) => r.outcome !== 'PENDING')
    const pending = results.filter((r) => r.outcome === 'PENDING')

    return Response.json({
      success: true,
      date,
      sport,
      totalBets: results.length,
      betsGraded: graded.length,
      pendingCount: pending.length,
      results,
      gradedAt: new Date().toISOString(),
    })
  } catch (err) {
    return Response.json({ success: false, error: String(err) }, { status: 500 })
  }
}
