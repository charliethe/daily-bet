const MLB_API_BASE = 'https://statsapi.mlb.com/api/v1'

interface MlbGame {
  gamePk: number
  gameDate: string
  status: { detailedState: string; codedGameState: string }
  teams: {
    home: { team: { id: number; name: string }; score?: number }
    away: { team: { id: number; name: string }; score?: number }
  }
  linescore?: {
    innings: {
      num: number
      home: { runs: number }
      away: { runs: number }
    }[]
  }
}

interface MlbBoxscore {
  gameId: number
  teams: {
    home: {
      team: { name: string }
      batters: number[]
      pitchers: number[]
      battingOrder: number[]
      players: Record<string, { person: { fullName: string; id: number }; stats: { batting?: { summary: string }; pitching?: { summary: string } } }>
    }
    away: {
      team: { name: string }
      batters: number[]
      pitchers: number[]
      battingOrder: number[]
      players: Record<string, { person: { fullName: string; id: number }; stats: { batting?: { summary: string }; pitching?: { summary: string } } }>
    }
  }
}

export async function fetchMlbSchedule(date: string): Promise<MlbGame[]> {
  try {
    const url = `${MLB_API_BASE}/schedule?date=${date}&sportId=1`
    const res = await fetch(url)
    if (!res.ok) return []
    const data = await res.json()
    const games: MlbGame[] = []
    for (const dateEntry of data.dates || []) {
      for (const game of dateEntry.games || []) {
        games.push(game)
      }
    }
    return games
  } catch {
    return []
  }
}

export async function fetchMlbBoxscore(gamePk: number): Promise<MlbBoxscore | null> {
  try {
    const url = `${MLB_API_BASE}/game/${gamePk}/boxscore`
    const res = await fetch(url)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function fetchConfirmedLineups(gamePk: number): Promise<{ home: string[]; away: string[] } | null> {
  try {
    const box = await fetchMlbBoxscore(gamePk)
    if (!box) return null
    const homeLineup = box.teams.home.battingOrder
      .map((id) => box.teams.home.players[`ID${id}`]?.person?.fullName)
      .filter(Boolean) as string[]
    const awayLineup = box.teams.away.battingOrder
      .map((id) => box.teams.away.players[`ID${id}`]?.person?.fullName)
      .filter(Boolean) as string[]
    return { home: homeLineup, away: awayLineup }
  } catch {
    return null
  }
}

export async function fetchStartingPitchers(gamePk: number): Promise<{ home: string; away: string } | null> {
  try {
    const box = await fetchMlbBoxscore(gamePk)
    if (!box) return null
    const homePitcherId = box.teams.home.pitchers[0]
    const awayPitcherId = box.teams.away.pitchers[0]
    const homeName = homePitcherId ? box.teams.home.players[`ID${homePitcherId}`]?.person?.fullName : 'Unknown'
    const awayName = awayPitcherId ? box.teams.away.players[`ID${awayPitcherId}`]?.person?.fullName : 'Unknown'
    return { home: homeName || 'Unknown', away: awayName || 'Unknown' }
  } catch {
    return null
  }
}

export function classifyPitcher(era: number, fip?: number): string {
  if (era <= 3.20) return 'elite'
  if (era <= 3.80) return 'above_avg'
  if (era <= 4.30) return 'average'
  if (era <= 5.00) return 'below_avg'
  return 'poor'
}

export function calculatePitcherEdge(homeEra: number, awayEra: number): { edge: string; value: number } {
  const diff = awayEra - homeEra
  if (diff > 0.5) return { edge: 'home', value: diff }
  if (diff < -0.5) return { edge: 'away', value: Math.abs(diff) }
  return { edge: 'neutral', value: Math.abs(diff) }
}
