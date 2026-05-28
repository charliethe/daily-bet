import type { Bet, LearnedRule } from '../types'
import { calculateClvStats } from '../clv-tracker'

export interface AiAnalysis {
  trends: string[]
  warnings: string[]
  strengths: string[]
  topRules: LearnedRule[]
  modelConfidence: number
}

export function analyzePerformance(bets: Bet[]): AiAnalysis {
  const trends: string[] = []
  const warnings: string[] = []
  const strengths: string[] = []
  const rules: LearnedRule[] = []

  const settled = bets.filter((b) => b.status === 'WIN' || b.status === 'LOSS')
  if (settled.length < 10) {
    return {
      trends: ['Sample size too small for meaningful analysis'],
      warnings: ['Need more data - minimum 10 settled bets required'],
      strengths: [],
      topRules: [],
      modelConfidence: 0,
    }
  }

  const winners = settled.filter((b) => b.status === 'WIN')
  const winRate = winners.length / settled.length
  const totalUnits = settled.reduce((sum, b) => sum + (b.profitLoss || 0), 0)
  const roi = totalUnits / settled.reduce((sum, b) => sum + b.units, 0) * 100

  if (winRate > 0.55) strengths.push(`Strong win rate: ${(winRate * 100).toFixed(1)}%`)
  else if (winRate < 0.45) warnings.push(`Below-average win rate: ${(winRate * 100).toFixed(1)}%`)

  if (roi > 10) strengths.push(`Strong ROI: ${roi.toFixed(1)}%`)
  else if (roi < -5) warnings.push(`Negative ROI: ${roi.toFixed(1)}%`)

  const categories = groupBy(bets, 'category')
  for (const [cat, catBets] of categories) {
    const catSettled = catBets.filter((b) => b.status === 'WIN' || b.status === 'LOSS')
    if (catSettled.length < 5) continue
    const catWins = catSettled.filter((b) => b.status === 'WIN').length
    const catRate = catWins / catSettled.length
    const catUnits = catSettled.reduce((sum, b) => sum + (b.profitLoss || 0), 0)

    if (catRate > 0.6 && catUnits > 0) {
      strengths.push(`Strong category: ${cat} (${(catRate * 100).toFixed(1)}%, ${catUnits.toFixed(1)}u)`)
    } else if (catRate < 0.4 && catUnits < 0) {
      warnings.push(`Weak category: ${cat} (${(catRate * 100).toFixed(1)}%, ${catUnits.toFixed(1)}u)`)
    }
  }

  const clvStats = calculateClvStats(settled)
  if (clvStats.averageClv > 1) strengths.push(`Positive CLV: ${clvStats.averageClv.toFixed(1)}%`)
  else if (clvStats.averageClv < -1) warnings.push(`Negative CLV: ${clvStats.averageClv.toFixed(1)}%`)

  const clvGood = settled.filter((b) => b.clvCategory === 'good')
  const clvGoodWins = clvGood.filter((b) => b.status === 'WIN').length
  if (clvGood.length >= 5) {
    const goodRate = clvGoodWins / clvGood.length
    rules.push({
      id: 'clv-good',
      rule: `CLV+ bets win ${(goodRate * 100).toFixed(0)}% of the time (${clvGood.length} samples)`,
      category: 'CLV',
      confidence: Math.min(clvGood.length / 20, 1),
      sampleSize: clvGood.length,
      strength: goodRate > 0.55 ? 'strong' : goodRate > 0.5 ? 'moderate' : 'weak',
      type: goodRate > 0.5 ? 'positive' : 'warning',
      createdAt: new Date().toISOString(),
    })
  }

  const clvBad = settled.filter((b) => b.clvCategory === 'bad')
  const clvBadWins = clvBad.filter((b) => b.status === 'WIN').length
  if (clvBad.length >= 5) {
    const badRate = clvBadWins / clvBad.length
    rules.push({
      id: 'clv-bad',
      rule: `CLV- bets win ${(badRate * 100).toFixed(0)}% of the time (${clvBad.length} samples) - ${badRate < 0.5 ? 'consider avoiding' : 'mixed results'}`,
      category: 'CLV',
      confidence: Math.min(clvBad.length / 20, 1),
      sampleSize: clvBad.length,
      strength: badRate < 0.45 ? 'strong' : 'moderate',
      type: badRate < 0.5 ? 'warning' : 'positive',
      createdAt: new Date().toISOString(),
    })
  }

  const favorites = settled.filter((b) => b.odds < -120)
  if (favorites.length >= 5) {
    const favWins = favorites.filter((b) => b.status === 'WIN').length
    const favRate = favWins / favorites.length
    if (favRate < 0.5) {
      rules.push({
        id: 'favorites-warning',
        rule: `Heavy favorites (odds < -120) win only ${(favRate * 100).toFixed(0)}% (${favorites.length} samples)`,
        category: 'bet_type',
        confidence: Math.min(favorites.length / 20, 1),
        sampleSize: favorites.length,
        strength: favRate < 0.45 ? 'strong' : 'moderate',
        type: 'warning',
        createdAt: new Date().toISOString(),
      })
    }
  }

  const profitableTypes = new Map<string, { wins: number; total: number; units: number }>()
  for (const bet of bets) {
    if (bet.status === 'WIN' || bet.status === 'LOSS') {
      const existing = profitableTypes.get(bet.market) || { wins: 0, total: 0, units: 0 }
      existing.wins += bet.status === 'WIN' ? 1 : 0
      existing.total += 1
      existing.units += bet.profitLoss || 0
      profitableTypes.set(bet.market, existing)
    }
  }
  for (const [market, stats] of profitableTypes) {
    if (stats.total >= 5 && stats.units > 2) {
      rules.push({
        id: `profitable-${market}`,
        rule: `${market} betting profitable: ${stats.units.toFixed(1)}u (${stats.wins}/${stats.total})`,
        category: 'bet_type',
        confidence: Math.min(stats.total / 15, 1),
        sampleSize: stats.total,
        strength: stats.units > 5 ? 'strong' : 'moderate',
        type: 'positive',
        createdAt: new Date().toISOString(),
      })
    }
  }

  rules.forEach((r) => {
    if (r.sampleSize < 10 && r.strength !== 'weak') {
      r.type = 'early_trend'
      r.strength = 'early_trend'
    }
  })

  return {
    trends: trends.slice(0, 5),
    warnings: warnings.slice(0, 5),
    strengths: strengths.slice(0, 5),
    topRules: rules.slice(0, 10),
    modelConfidence: Math.min(settled.length / 100, 1),
  }
}

function groupBy<T>(arr: T[], key: keyof T): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const item of arr) {
    const k = String(item[key])
    const existing = map.get(k) || []
    existing.push(item)
    map.set(k, existing)
  }
  return map
}
