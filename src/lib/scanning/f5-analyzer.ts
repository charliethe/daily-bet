import type { OddsMarket } from '../types'
import type { PotentialPlay } from './mlb-scanner'
import { calculateImpliedProbability, removeVig } from '../providers/odds-provider'
import { calculateValue } from './value-calculator'

export function analyzeF5Value(
  markets: OddsMarket[],
  homeTeam: string,
  awayTeam: string
): PotentialPlay[] {
  const plays: PotentialPlay[] = []

  const f5Moneyline = markets.filter((m) => m.marketKey === 'h2h' && m.outcome.includes('1st Half'))
  const f5Spread = markets.filter((m) => m.marketKey === 'spreads' && m.outcome.includes('1st Half'))
  const f5Total = markets.filter((m) => m.marketKey === 'totals' && m.outcome.includes('1st Half'))

  if (f5Moneyline.length >= 2) {
    const prices = f5Moneyline.map((m) => m.price)
    const implieds = prices.map(calculateImpliedProbability)
    const fairProbs = removeVig(implieds)
    for (let i = 0; i < f5Moneyline.length; i++) {
      const m = f5Moneyline[i]
      const value = calculateValue(m.price, fairProbs[i], m.outcome)
      if (value.score > 0) {
        plays.push({ ...value, market: 'F5 Moneyline', pick: m.outcome, line: 0, odds: m.price, impliedProb: implieds[i], fairProb: fairProbs[i] })
      }
    }
  }

  if (f5Spread.length >= 2) {
    for (const m of f5Spread) {
      const ip = calculateImpliedProbability(m.price)
      const value = calculateValue(m.price, ip, m.outcome, m.point)
      if (value.score > 0) {
        plays.push({ ...value, market: 'F5 Spread', pick: `${m.outcome} ${m.point}`, line: m.point || 0, odds: m.price, impliedProb: ip, fairProb: ip })
      }
    }
  }

  if (f5Total.length >= 2) {
    for (const m of f5Total) {
      const ip = calculateImpliedProbability(m.price)
      const value = calculateValue(m.price, ip, m.outcome, m.point)
      if (value.score > 0) {
        plays.push({ ...value, market: 'F5 Total', pick: `${m.outcome} ${m.point}`, line: m.point || 0, odds: m.price, impliedProb: ip, fairProb: ip })
      }
    }
  }

  return plays
}
