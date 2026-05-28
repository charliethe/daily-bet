import { NextRequest } from 'next/server'
import type { Bet, Recap } from '@/lib/types'
import { calculateClvStats } from '@/lib/clv-tracker'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { date, bets } = body

    if (!date || !bets || !Array.isArray(bets)) {
      return Response.json({ success: false, error: 'Missing required fields: date, bets' }, { status: 400 })
    }

    const settled = bets.filter((b: Bet) => b.status === 'WIN' || b.status === 'LOSS' || b.status === 'PUSH')
    const wins = bets.filter((b: Bet) => b.status === 'WIN').length
    const losses = bets.filter((b: Bet) => b.status === 'LOSS').length
    const pushes = bets.filter((b: Bet) => b.status === 'PUSH').length
    const pending = bets.filter((b: Bet) => b.status === 'PENDING').length

    const totalUnits = settled.reduce((sum: number, b: Bet) => sum + (b.profitLoss || 0), 0)
    const totalRisk = settled.reduce((sum: number, b: Bet) => sum + b.units, 0)
    const roi = totalRisk > 0 ? (totalUnits / totalRisk) * 100 : 0

    const clvStats = calculateClvStats(settled)

    const winsSorted = [...bets].filter((b: Bet) => b.status === 'WIN').sort((a: Bet, b: Bet) => (b.profitLoss || 0) - (a.profitLoss || 0))
    const lossesSorted = [...bets].filter((b: Bet) => b.status === 'LOSS').sort((a: Bet, b: Bet) => (a.profitLoss || 0) - (b.profitLoss || 0))

    const categories = new Map<string, { wins: number; losses: number; units: number }>()
    for (const bet of bets) {
      const cat = bet.category || 'other'
      const existing = categories.get(cat) || { wins: 0, losses: 0, units: 0 }
      if (bet.status === 'WIN') existing.wins++
      if (bet.status === 'LOSS') existing.losses++
      existing.units += bet.profitLoss || 0
      categories.set(cat, existing)
    }

    let bestCategory = ''
    let worstCategory = ''
    let bestCatUnits = -Infinity
    let worstCatUnits = Infinity
    for (const [cat, stats] of categories) {
      if (stats.units > bestCatUnits) { bestCatUnits = stats.units; bestCategory = cat }
      if (stats.units < worstCatUnits) { worstCatUnits = stats.units; worstCategory = cat }
    }

    const lessonsLearned: string[] = []
    const avoidTomorrow: string[] = []

    if (clvStats.averageClv > 0) lessonsLearned.push(`Positive CLV (${clvStats.averageClv.toFixed(1)}%) - good process`)
    else if (clvStats.averageClv < 0) lessonsLearned.push(`Negative CLV (${clvStats.averageClv.toFixed(1)}%) - need better timing`)

    if (roi > 10) lessonsLearned.push(`Strong ROI day (${roi.toFixed(1)}%)`)
    else if (roi < -10) {
      lessonsLearned.push(`Tough day (${roi.toFixed(1)}% ROI)`)
      avoidTomorrow.push('Consider tightening filters after negative day')
    }

    if (worstCategory && categories.get(worstCategory)?.units && categories.get(worstCategory)!.units < -2) {
      avoidTomorrow.push(`Avoid ${worstCategory} plays`)
    }

    const recap: Partial<Recap> = {
      date,
      totalBets: bets.length,
      wins,
      losses,
      pushes,
      pending,
      units: Math.round(totalUnits * 100) / 100,
      roi: Math.round(roi * 100) / 100,
      bestPlay: winsSorted[0] ? `${winsSorted[0].market}: ${winsSorted[0].pick}` : undefined,
      worstPlay: lossesSorted[0] ? `${lossesSorted[0].market}: ${lossesSorted[0].pick}` : undefined,
      bestCategory: bestCategory || undefined,
      worstCategory: worstCategory || undefined,
      averageClv: clvStats.averageClv,
      bestClvPlay: undefined,
      worstClvPlay: undefined,
      lessonsLearned,
      avoidTomorrow,
    }

    return Response.json({
      success: true,
      recap,
      generatedAt: new Date().toISOString(),
    })
  } catch (err) {
    return Response.json({ success: false, error: String(err) }, { status: 500 })
  }
}
