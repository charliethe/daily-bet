import { fetchOdds, calculateImpliedProbability, removeVig } from '../providers/odds-provider'
import { fetchMlbSchedule } from '../providers/mlb-lineups'
import type { OddsMarket } from '../types'
import { analyzeF5Value } from './f5-analyzer'
import { calculateValue } from './value-calculator'

export interface ScanResult {
  gameId: string
  homeTeam: string
  awayTeam: string
  commenceTime: string
  plays: PotentialPlay[]
}

export interface PotentialPlay {
  market: string
  pick: string
  line: number
  odds: number
  impliedProb: number
  fairProb: number
  edge: number
  confidence: number
  reasoning: string
  score: number
}

export async function scanMlb(date: string): Promise<ScanResult[]> {
  const results: ScanResult[] = []

  const [odds, schedule] = await Promise.all([
    fetchOdds('baseball_mlb'),
    fetchMlbSchedule(date),
  ])

  const scheduleByTeam = new Map<string, typeof schedule[0]>()
  for (const g of schedule) {
    const home = g.teams?.home?.team?.name
    const away = g.teams?.away?.team?.name
    if (home) scheduleByTeam.set(home, g)
    if (away) scheduleByTeam.set(away, g)
  }

  const games = groupByGameComposite(odds)
  for (const [gameId, { homeTeam, awayTeam, markets }] of games) {
    const gameInfo = scheduleByTeam.get(homeTeam) || scheduleByTeam.get(awayTeam)
    const commenceTime = gameInfo?.gameDate || markets[0]?.timestamp || ''

    const plays = analyzeGame(homeTeam, awayTeam, markets)
    const f5Plays = analyzeF5Value(markets, homeTeam, awayTeam)

    results.push({
      gameId,
      homeTeam,
      awayTeam,
      commenceTime,
      plays: [...plays, ...f5Plays].sort((a, b) => b.score - a.score),
    })
  }

  return results
}

interface GameGroup {
  homeTeam: string
  awayTeam: string
  markets: OddsMarket[]
}

function groupByGameComposite(odds: OddsMarket[]): Map<string, GameGroup> {
  const map = new Map<string, GameGroup>()
  for (const market of odds) {
    const existing = map.get(market.gameId) || { homeTeam: market.homeTeam, awayTeam: market.awayTeam, markets: [] }
    existing.markets.push(market)
    map.set(market.gameId, existing)
  }
  return map
}

function groupOutcomes(markets: OddsMarket[]): Map<string, OddsMarket[]> {
  const map = new Map<string, OddsMarket[]>()
  for (const m of markets) {
    const key = `${m.marketKey}|${m.outcome}|${m.point ?? ''}`
    const existing = map.get(key) || []
    existing.push(m)
    map.set(key, existing)
  }
  return map
}

function computeMarketFairProb(grouped: Map<string, OddsMarket[]>): Map<string, number> {
  const fairProbs = new Map<string, number>()
  const entries = Array.from(grouped.entries())
  if (entries.length < 2) return fairProbs

  const avgImplieds = entries.map(([, odds]) => {
    const probs = odds.map((m) => calculateImpliedProbability(m.price))
    return probs.reduce((a, b) => a + b, 0) / probs.length
  })

  const vigFree = removeVig(avgImplieds)
  for (let i = 0; i < entries.length; i++) {
    fairProbs.set(entries[i][0], vigFree[i])
  }
  return fairProbs
}

function analyzeMoneyline(h2hMarkets: OddsMarket[]): PotentialPlay[] {
  if (h2hMarkets.length < 2) return []
  const grouped = groupOutcomes(h2hMarkets)
  const fairProbs = computeMarketFairProb(grouped)
  if (fairProbs.size < 2) return []

  const plays: PotentialPlay[] = []
  for (const [key, odds] of grouped) {
    const fairProb = fairProbs.get(key)
    if (!fairProb) continue

    for (const m of odds) {
      const ip = calculateImpliedProbability(m.price)
      const edge = fairProb - ip
      if (edge <= 0) continue

      const value = calculateValue(m.price, fairProb, m.outcome)
      if (value.score > 0) {
        plays.push({
          market: 'Moneyline',
          pick: m.outcome,
          line: 0,
          odds: m.price,
          impliedProb: ip,
          fairProb,
          edge: value.edge,
          confidence: value.confidence,
          reasoning: `${value.reasoning} (market avg ${Math.round(fairProb * 100)}%)`,
          score: value.score,
        })
      }
    }
  }
  return plays
}

function analyzeSpread(spreadMarkets: OddsMarket[]): PotentialPlay[] {
  if (spreadMarkets.length < 2) return []
  return analyzeSideMarkets(spreadMarkets, 'Spread')
}

function analyzeTotal(totalMarkets: OddsMarket[]): PotentialPlay[] {
  if (totalMarkets.length < 2) return []
  return analyzeSideMarkets(totalMarkets, 'Total')
}

function analyzeSideMarkets(markets: OddsMarket[], label: string): PotentialPlay[] {
  const grouped = groupOutcomes(markets)
  const fairProbs = computeMarketFairProb(grouped)
  if (fairProbs.size < 2) return []

  const plays: PotentialPlay[] = []
  for (const [key, odds] of grouped) {
    const fairProb = fairProbs.get(key)
    if (!fairProb) continue

    for (const m of odds) {
      const ip = calculateImpliedProbability(m.price)
      const edge = fairProb - ip
      if (edge <= 0) continue

      const value = calculateValue(m.price, fairProb, m.outcome, m.point)
      if (value.score > 0) {
        plays.push({
          market: label,
          pick: `${m.outcome}${m.point != null ? ` ${m.point}` : ''}`,
          line: m.point || 0,
          odds: m.price,
          impliedProb: ip,
          fairProb,
          edge: value.edge,
          confidence: value.confidence,
          reasoning: value.reasoning,
          score: value.score,
        })
      }
    }
  }
  return plays
}

function analyzeGame(
  homeTeam: string,
  awayTeam: string,
  markets: OddsMarket[]
): PotentialPlay[] {
  const h2hMarkets = markets.filter((m) => m.marketKey === 'h2h')
  const spreads = markets.filter((m) => m.marketKey === 'spreads')
  const totals = markets.filter((m) => m.marketKey === 'totals')

  return [
    ...analyzeMoneyline(h2hMarkets),
    ...analyzeSpread(spreads),
    ...analyzeTotal(totals),
  ].sort((a, b) => b.score - a.score)
}
