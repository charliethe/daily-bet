import type { ScoreResult } from '../types'
import { fetchMlbSchedule, fetchMlbBoxscore } from './mlb-lineups'

export async function fetchScores(sport: string, date: string): Promise<ScoreResult[]> {
  if (sport === 'baseball_mlb') {
    return fetchMlbScores(date)
  }
  return []
}

async function fetchMlbScores(date: string): Promise<ScoreResult[]> {
  const games = await fetchMlbSchedule(date)
  const results: ScoreResult[] = []

  for (const game of games) {
    const box = await fetchMlbBoxscore(game.gamePk)
    const innings = game.linescore?.innings?.map((i) => ({
      num: i.num,
      homeScore: i.home.runs,
      awayScore: i.away.runs,
    })) || []

    results.push({
      gamePk: String(game.gamePk),
      sport: 'baseball_mlb',
      date: game.gameDate,
      homeTeam: game.teams.home.team.name,
      awayTeam: game.teams.away.team.name,
      homeScore: game.teams.home.score ?? 0,
      awayScore: game.teams.away.score ?? 0,
      status: game.status.detailedState,
      innings,
    })
  }

  return results
}

export function isFinalStatus(status: string): boolean {
  const finals = ['Final', 'Game Over', 'Completed Early']
  return finals.includes(status)
}

export function isInProgress(status: string): boolean {
  return status === 'In Progress' || status === 'Live'
}

export function getFinalScore(scores: ScoreResult[]): ScoreResult | null {
  for (const s of scores) {
    if (isFinalStatus(s.status)) return s
  }
  return null
}
