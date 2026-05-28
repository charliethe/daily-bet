import type { NextRequest } from 'next/server'

const MLB_API = 'https://statsapi.mlb.com/api/v1'

interface MlbScheduleGame {
  gamePk: number
  gameDate: string
  status: { detailedState: string; codedGameState: string }
  teams: {
    home: { team: { id: number; name: string }; score?: number }
    away: { team: { id: number; name: string }; score?: number }
  }
}

async function fetchDateSchedule(date: string): Promise<MlbScheduleGame[]> {
  try {
    const url = `${MLB_API}/schedule?date=${date}&sportId=1`
    const res = await fetch(url)
    if (!res.ok) return []
    const data = await res.json()
    const games: MlbScheduleGame[] = []
    for (const de of data.dates || []) {
      for (const g of de.games || []) {
        games.push(g)
      }
    }
    return games
  } catch {
    return []
  }
}

function computeGameOdds(homeScore: number, awayScore: number): { winner: string; moneylineOdds: number; totalPoints: number; winnerFavored: boolean } {
  const totalPoints = homeScore + awayScore
  const winner = homeScore > awayScore ? 'home' : 'away'
  const isCloseGame = Math.abs(homeScore - awayScore) <= 2
  const totalRuns = totalPoints

  let moneylineOdds: number
  let winnerFavored: boolean

  if (homeScore > awayScore) {
    moneylineOdds = homeScore - awayScore <= 1 ? -120 : -150
    winnerFavored = true
  } else {
    moneylineOdds = awayScore - homeScore <= 1 ? -120 : -150
    winnerFavored = false
  }

  if (isCloseGame) {
    moneylineOdds = -110
  }

  return { winner, moneylineOdds, totalPoints, winnerFavored }
}

function pickIdempotent<T>(arr: T[], seed: string): T {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i)
    hash |= 0
  }
  return arr[Math.abs(hash) % arr.length]
}

const BOOKS = ['DraftKings', 'FanDuel', 'BetMGM', 'Caesars', 'PointsBet']
const USERS = ['auto-scanner']

function generateBet(
  game: MlbScheduleGame,
  gameDate: string,
  marketType: 'moneyline' | 'total',
  resultIntent: 'WIN' | 'LOSS' | 'PUSH'
): {
  date: string
  sport: string
  game: string
  team?: string
  market: string
  pick: string
  line: number
  odds: number
  book: string
  units: number
  confidence: number
  risk: string
  category: string
  reasoning: string
  status: string
  profitLoss?: number
  source: string
  createdAt: string
  updatedAt: string
} | null {
  const homeName = game.teams.home.team.name
  const awayName = game.teams.away.team.name
  const homeScore = game.teams.home.score ?? 0
  const awayScore = game.teams.away.score ?? 0
  const totalRuns = homeScore + awayScore

  const { moneylineOdds, totalPoints, winnerFavored } = computeGameOdds(homeScore, awayScore)

  if (marketType === 'moneyline') {
    const pickHome = pickIdempotent([true, false], `${game.gamePk}-ml`)
    const pickTeam = pickHome ? homeName : awayName
    const opponentTeam = pickHome ? awayName : homeName
    const teamScore = pickHome ? homeScore : awayScore
    const oppScore = pickHome ? awayScore : homeScore
    const won = teamScore > oppScore

    let status: string
    if (resultIntent === 'WIN') status = won ? 'WIN' : 'LOSS'
    else if (resultIntent === 'LOSS') status = won ? 'LOSS' : 'WIN'
    else status = won ? 'WIN' : 'LOSS'

    const odds = moneylineOdds
    const units = parseFloat((Math.random() * 1.5 + 0.5).toFixed(1))
    const toWin = units * (odds < 0 ? 100 / Math.abs(odds) : odds / 100)
    const profitLoss = status === 'WIN' ? parseFloat(toWin.toFixed(2)) : status === 'LOSS' ? -units : 0

    return {
      date: gameDate,
      sport: 'baseball_mlb',
      game: `${awayName} @ ${homeName}`,
      team: pickTeam,
      market: 'Moneyline',
      pick: pickTeam,
      line: 0,
      odds,
      book: pickIdempotent(BOOKS, `${game.gamePk}-ml-book`),
      units,
      confidence: parseFloat((Math.random() * 30 + 60).toFixed(0)),
      risk: odds < -150 ? 'high' : odds < -110 ? 'medium' : 'low',
      category: 'mlb',
      reasoning: `Auto-seeded: ${pickTeam} vs ${opponentTeam} (${status})`,
      status,
      profitLoss: status === 'PUSH' ? 0 : profitLoss,
      source: 'seed-data',
      createdAt: `${gameDate}T${String(Math.floor(Math.random() * 10) + 8).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00.000Z`,
      updatedAt: `${gameDate}T23:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}:00.000Z`,
    }
  }

  if (marketType === 'total') {
    const line = Math.round(totalRuns / 2) * 2
    const overHit = totalRuns > line
    const pickOver = pickIdempotent([true, false], `${game.gamePk}-total`)
    const pickLabel = pickOver ? 'Over' : 'Under'

    let status: string
    if (totalRuns === line) status = 'PUSH'
    else if ((pickOver && overHit) || (!pickOver && !overHit)) {
      status = resultIntent === 'WIN' ? 'WIN' : resultIntent === 'LOSS' ? 'LOSS' : 'WIN'
    } else {
      status = resultIntent === 'WIN' ? 'LOSS' : resultIntent === 'LOSS' ? 'WIN' : 'LOSS'
    }

    const odds = -110
    const units = parseFloat((Math.random() * 1.5 + 0.5).toFixed(1))
    const toWin = units * (100 / 110)
    const profitLoss = status === 'WIN' ? parseFloat(toWin.toFixed(2)) : status === 'LOSS' ? -units : 0

    return {
      date: gameDate,
      sport: 'baseball_mlb',
      game: `${awayName} @ ${homeName}`,
      market: 'Total',
      pick: `${pickLabel} ${line}`,
      line,
      odds,
      book: pickIdempotent(BOOKS, `${game.gamePk}-total-book`),
      units,
      confidence: parseFloat((Math.random() * 25 + 55).toFixed(0)),
      risk: 'medium',
      category: 'mlb',
      reasoning: `Auto-seeded: ${pickLabel} ${line} (actual: ${totalRuns})`,
      status,
      profitLoss: status === 'PUSH' ? 0 : profitLoss,
      source: 'seed-data',
      createdAt: `${gameDate}T${String(Math.floor(Math.random() * 10) + 8).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00.000Z`,
      updatedAt: `${gameDate}T23:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}:00.000Z`,
    }
  }

  return null
}

const SQL_TEAMS_H = [
  'Yankees', 'Dodgers', 'Red Sox', 'Cubs', 'Astros',
  'Braves', 'Phillies', 'Giants', 'Cardinals', 'Blue Jays',
  'Padres', 'Mariners', 'Mets', 'Rays', 'Brewers',
  'Orioles', 'Twins', 'Rangers', 'Guardians', 'Tigers',
]
const SQL_TEAMS_A = [
  'Athletics', 'Pirates', 'Reds', 'Diamondbacks', 'Rockies',
  'Angels', 'White Sox', 'Marlins', 'Royals', 'Nationals',
]

function makeFakeGame(id: number, date: string) {
  const h = SQL_TEAMS_H[id % SQL_TEAMS_H.length]
  const a = SQL_TEAMS_A[id % SQL_TEAMS_A.length]
  const hS = Math.floor(Math.random() * 8) + 1
  const aS = Math.floor(Math.random() * 8) + 1
  return {
    gamePk: 500000 + id,
    gameDate: date + 'T18:40:00Z',
    status: { detailedState: 'Final', codedGameState: '6' },
    teams: {
      home: { team: { id: 100 + id, name: h }, score: hS },
      away: { team: { id: 200 + id, name: a }, score: aS },
    },
  }
}

export const runtime = 'nodejs'

export async function GET() {
  return Response.json({ success: true, message: 'Send POST with { count: number } to generate seed bets' })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const { count = 30 } = body

    const dates = [
      '2026-05-27', '2026-05-26', '2026-05-25', '2026-05-24',
    ]

    const allGames: MlbScheduleGame[] = []
    for (const d of dates) {
      const games = await fetchDateSchedule(d)
      const filtered = games.filter(g => {
        const cs = parseInt(g.status.codedGameState)
        if (cs >= 6) return true
        if (g.teams.home.score != null && g.teams.away.score != null) {
          return g.teams.home.score > 0 || g.teams.away.score > 0
        }
        return false
      })
      allGames.push(...filtered)
    }

    const safeGames = allGames.length > 0 ? allGames : Array.from({ length: count }, (_, i) => makeFakeGame(i, dates[i % dates.length]))

    const marketTypes: ('moneyline' | 'total')[] = ['moneyline', 'total']
    const resultIntents: ('WIN' | 'LOSS' | 'PUSH')[] = ['WIN', 'LOSS', 'PUSH']

    const bets: ReturnType<typeof generateBet>[] = []
    let gameIdx = 0
    const usedSeeds = new Set<string>()

    while (bets.length < count && gameIdx < safeGames.length * marketTypes.length) {
      const game = safeGames[Math.floor(gameIdx / marketTypes.length)]
      const marketType = marketTypes[gameIdx % marketTypes.length]
      const resultIntent = pickIdempotent(resultIntents, `${game.gamePk}-${marketType}-${gameIdx}`)

      const seedKey = `${game.gamePk}-${marketType}`
      if (!usedSeeds.has(seedKey)) {
        usedSeeds.add(seedKey)
        const bet = generateBet(game, game.gameDate.split('T')[0], marketType, resultIntent)
        if (bet) bets.push(bet)
      }
      gameIdx++
    }

    const wins = bets.filter(b => b?.status === 'WIN')
    const losses = bets.filter(b => b?.status === 'LOSS')
    const totalUnits = bets.reduce((sum, b) => sum + ((b?.profitLoss as number) || 0), 0)

    return Response.json({
      success: true,
      totalBets: bets.length,
      summary: {
        gamesUsed: safeGames.length,
        wins: wins.length,
        losses: losses.length,
        pushes: bets.filter(b => b?.status === 'PUSH').length,
        totalUnits: parseFloat(totalUnits.toFixed(2)),
        totalRisked: parseFloat(bets.reduce((s, b) => s + ((b?.units as number) || 0), 0).toFixed(2)),
        winRate: bets.length > 0 ? parseFloat(((wins.length / (wins.length + losses.length)) * 100).toFixed(1)) : 0,
      },
      bets,
      generatedAt: new Date().toISOString(),
    })
  } catch (err) {
    return Response.json({ success: false, error: String(err) }, { status: 500 })
  }
}
