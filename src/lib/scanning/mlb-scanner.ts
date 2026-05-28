import { fetchOdds, calculateImpliedProbability, removeVig } from '../providers/odds-provider'
import { fetchMlbSchedule } from '../providers/mlb-lineups'
import type { OddsMarket, Bet } from '../types'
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

  const gameMap = new Map(schedule.map((g) => [String(g.gamePk), g]))

  const games = groupByGame(odds)
  for (const [gameId, markets] of games) {
    const gameInfo = gameMap.get(gameId)
    const homeTeam = gameInfo?.teams?.home?.team?.name || gameId
    const awayTeam = gameInfo?.teams?.away?.team?.name || 'Unknown'
    const commenceTime = gameInfo?.gameDate || ''

    const plays = analyzeGame(gameId, homeTeam, awayTeam, markets)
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

function groupByGame(odds: OddsMarket[]): Map<string, OddsMarket[]> {
  const map = new Map<string, OddsMarket[]>()
  for (const market of odds) {
    const existing = map.get(market.gameId) || []
    existing.push(market)
    map.set(market.gameId, existing)
  }
  return map
}

function analyzeGame(
  gameId: string,
  homeTeam: string,
  awayTeam: string,
  markets: OddsMarket[]
): PotentialPlay[] {
  const plays: PotentialPlay[] = []
  const h2hMarkets = markets.filter((m) => m.marketKey === 'h2h')
  const spreadMarkets = markets.filter((m) => m.marketKey === 'spreads')
  const totalMarkets = markets.filter((m) => m.marketKey === 'totals')

  if (h2hMarkets.length >= 2) {
    const prices = h2hMarkets.map((m) => m.price)
    const implieds = prices.map(calculateImpliedProbability)
    const fairProbs = removeVig(implieds)
    for (let i = 0; i < h2hMarkets.length; i++) {
      const m = h2hMarkets[i]
      const fp = fairProbs[i]
      const ip = implieds[i]
      const value = calculateValue(m.price, fp, m.outcome)
      if (value.score > 0) {
        plays.push({
          market: 'Moneyline',
          pick: m.outcome,
          line: 0,
          odds: m.price,
          impliedProb: ip,
          fairProb: fp,
          edge: value.edge,
          confidence: value.confidence,
          reasoning: value.reasoning,
          score: value.score,
        })
      }
    }
  }

  if (spreadMarkets.length >= 2) {
    for (const m of spreadMarkets) {
      const ip = calculateImpliedProbability(m.price)
      const fp = ip
      const value = calculateValue(m.price, fp, m.outcome, m.point)
      if (value.score > 0) {
        plays.push({
          market: 'Spread',
          pick: `${m.outcome} ${m.point}`,
          line: m.point || 0,
          odds: m.price,
          impliedProb: ip,
          fairProb: fp,
          edge: value.edge,
          confidence: value.confidence,
          reasoning: value.reasoning,
          score: value.score,
        })
      }
    }
  }

  if (totalMarkets.length >= 2) {
    for (const m of totalMarkets) {
      const ip = calculateImpliedProbability(m.price)
      const fp = ip
      const value = calculateValue(m.price, fp, m.outcome, m.point)
      if (value.score > 0) {
        plays.push({
          market: 'Total',
          pick: `${m.outcome} ${m.point}`,
          line: m.point || 0,
          odds: m.price,
          impliedProb: ip,
          fairProb: fp,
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
