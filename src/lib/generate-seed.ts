import type { Bet } from './types'

const TEAMS = [
  ['Yankees', 'Athletics'], ['Dodgers', 'Pirates'], ['Red Sox', 'Reds'],
  ['Cubs', 'Diamondbacks'], ['Astros', 'Rockies'], ['Braves', 'Angels'],
  ['Phillies', 'White Sox'], ['Giants', 'Marlins'], ['Cardinals', 'Royals'],
  ['Blue Jays', 'Nationals'], ['Padres', 'Orioles'], ['Mariners', 'Twins'],
  ['Mets', 'Rangers'], ['Rays', 'Guardians'], ['Brewers', 'Tigers'],
]
const BOOKS = ['DraftKings', 'FanDuel', 'BetMGM', 'Caesars', 'PointsBet']
const OUTCOMES: ('WIN' | 'LOSS' | 'PUSH')[] = ['WIN', 'LOSS', 'PUSH']
const STATUSES: ('WIN' | 'LOSS' | 'PUSH' | 'PENDING')[] = ['WIN', 'LOSS', 'PUSH']
const CLV_CATEGORIES: ('good' | 'bad' | 'neutral')[] = ['good', 'bad', 'neutral']

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function clampConfidence(v: number): number {
  return Math.max(1, Math.min(10, Math.round(v)))
}

export function generateSeedBets(targetCount: number, startDate?: string): Bet[] {
  const end = startDate ? new Date(startDate) : new Date()
  const bets: Bet[] = []

  for (let i = 0; i < targetCount; i++) {
    const date = new Date(end)
    date.setDate(date.getDate() - Math.floor(Math.random() * 14))
    const dateStr = date.toISOString().split('T')[0]
    const [home, away] = pick(TEAMS)
    const homeScore = Math.floor(Math.random() * 10) + 1
    const awayScore = Math.floor(Math.random() * 10) + 1
    const totalRuns = homeScore + awayScore
    const homeWon = homeScore > awayScore
    const market = i % 3 === 0 ? 'Total' : 'Moneyline'
    const isOver = Math.random() > 0.5
    const odds = market === 'Moneyline' ? (homeWon ? pick([-150, -130, -110, -120]) : pick([+130, +150, +110, +120])) : -110
    const units = parseFloat((Math.random() * 2 + 0.5).toFixed(1))
    const toWin = units * (odds < 0 ? 100 / Math.abs(odds) : odds / 100)

    let status: 'WIN' | 'LOSS' | 'PUSH' | 'PENDING'
    let profitLoss: number | undefined

    if (i < 6) {
      status = 'PENDING'
      profitLoss = undefined
    } else {
      const outcome = pick(OUTCOMES)
      if (outcome === 'PUSH') {
        status = 'PUSH'
        profitLoss = 0
      } else {
        const isWin = (outcome === 'WIN')
        status = isWin ? 'WIN' : 'LOSS'
        profitLoss = isWin ? parseFloat(toWin.toFixed(2)) : -units
      }
    }

    bets.push({
      id: crypto.randomUUID(),
      date: dateStr,
      sport: 'baseball_mlb',
      game: `${away} @ ${home}`,
      team: homeWon ? home : away,
      market,
      pick: market === 'Total' ? `${isOver ? 'Over' : 'Under'} ${Math.round(totalRuns / 2) * 2}` : (homeWon ? home : away),
      line: market === 'Total' ? Math.round(totalRuns / 2) * 2 : 0,
      odds,
      book: pick(BOOKS),
      units,
      confidence: clampConfidence(Math.random() * 40 + 55),
      risk: odds < -150 ? 'high' as const : odds < -110 ? 'medium' as const : 'low' as const,
      clvCategory: pick(CLV_CATEGORIES),
      clvPercent: parseFloat((Math.random() * 8 - 4).toFixed(1)),
      steamMove: Math.random() > 0.75,
      category: 'mlb',
      reasoning: `Auto-seeded: ${homeWon ? home : away} vs ${homeWon ? away : home} (${status})`,
      status,
      profitLoss,
      source: 'seed-data',
      createdAt: `${dateStr}T${String(Math.floor(Math.random() * 10) + 8).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00.000Z`,
      updatedAt: `${dateStr}T23:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}:00.000Z`,
    })
  }

  return bets
}
