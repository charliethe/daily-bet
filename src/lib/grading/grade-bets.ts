import type { Bet, Result } from '../types'
import { fetchScores } from '../providers/scores-provider'
import { gradeMoneyline, gradeSpread, gradeTotal, gradeTeamTotal } from './props-grader'
import { gradeF5 } from './f5-grader'
import { gradeNrfi } from './nrfi-grader'

export interface GradingResult {
  betId: string
  outcome: 'WIN' | 'LOSS' | 'PUSH' | 'PENDING'
  profitLoss: number
  notes: string
}

export async function gradeBets(
  bets: Bet[],
  date: string,
  sport: string
): Promise<GradingResult[]> {
  const results: GradingResult[] = []
  const scores = await fetchScores(sport, date)

  for (const bet of bets) {
    const result = await gradeSingleBet(bet, scores)
    results.push(result)
  }

  return results
}

function findMatchingScore(
  bet: Bet,
  scores: { gamePk: string; homeTeam: string; awayTeam: string; homeScore: number; awayScore: number; innings?: { num: number; homeScore: number; awayScore: number }[]; status: string }[]
): typeof scores[0] | null {
  const game = bet.game.toLowerCase()
  const pick = bet.pick?.toLowerCase() || ''
  return scores.find((s) => {
    const home = s.homeTeam.toLowerCase()
    const away = s.awayTeam.toLowerCase()
    return game.includes(home) || game.includes(away) || pick.includes(home) || pick.includes(away)
  }) || null
}

async function gradeSingleBet(
  bet: Bet,
  scores: { gamePk: string; homeTeam: string; awayTeam: string; homeScore: number; awayScore: number; innings?: { num: number; homeScore: number; awayScore: number }[]; status: string }[]
): Promise<GradingResult> {
  const score = findMatchingScore(bet, scores)
  const finalScore = score ?? null

  if (!finalScore && bet.market !== 'NRFI' && bet.market !== 'YRFI') {
    if (bet.market === 'Moneyline' || bet.market === 'Spread' || bet.market === 'Total' || bet.market === 'Team Total' ||
        bet.market.startsWith('F5 ')) {
      return { betId: bet.id, outcome: 'PENDING', profitLoss: 0, notes: 'No final score available' }
    }
  }

  let profitLoss = 0
  const riskAmount = bet.units

  function calculatePayout(odds: number, risk: number): number {
    if (odds > 0) return Math.round((risk * odds / 100) * 100) / 100
    return Math.round((risk / Math.abs(odds) * 100) * 100) / 100
  }

  if (!finalScore) {
    return { betId: bet.id, outcome: 'PENDING', profitLoss: 0, notes: 'No final score' }
  }

  switch (bet.market) {
    case 'Moneyline': {
      const outcome = gradeMoneyline(bet.pick, finalScore.homeTeam, finalScore.awayTeam, finalScore.homeScore, finalScore.awayScore)
      profitLoss = outcome === 'WIN' ? calculatePayout(bet.odds, riskAmount) : outcome === 'LOSS' ? -riskAmount : 0
      return { betId: bet.id, outcome, profitLoss, notes: `Final: ${finalScore.awayTeam} ${finalScore.awayScore} @ ${finalScore.homeTeam} ${finalScore.homeScore}` }
    }

    case 'Spread': {
      const outcome = gradeSpread(bet.pick, bet.line, finalScore.homeTeam, finalScore.awayTeam, finalScore.homeScore, finalScore.awayScore)
      profitLoss = outcome === 'WIN' ? calculatePayout(bet.odds, riskAmount) : outcome === 'LOSS' ? -riskAmount : 0
      return { betId: bet.id, outcome, profitLoss, notes: `Final: ${finalScore.awayTeam} ${finalScore.awayScore} @ ${finalScore.homeTeam} ${finalScore.homeScore}` }
    }

    case 'Total': {
      const totalScore = finalScore.homeScore + finalScore.awayScore
      const outcome = gradeTotal(bet.pick, bet.line, totalScore)
      profitLoss = outcome === 'WIN' ? calculatePayout(bet.odds, riskAmount) : outcome === 'LOSS' ? -riskAmount : 0
      return { betId: bet.id, outcome, profitLoss, notes: `Total: ${totalScore} (line ${bet.line})` }
    }

    case 'Team Total': {
      const isHome = bet.pick.includes(finalScore.homeTeam)
      const teamScore = isHome ? finalScore.homeScore : finalScore.awayScore
      const outcome = gradeTeamTotal(bet.pick, bet.line, teamScore)
      profitLoss = outcome === 'WIN' ? calculatePayout(bet.odds, riskAmount) : outcome === 'LOSS' ? -riskAmount : 0
      return { betId: bet.id, outcome, profitLoss, notes: `${isHome ? finalScore.homeTeam : finalScore.awayTeam} scored ${teamScore}` }
    }

    default: {
      if (bet.market.startsWith('F5 ')) {
        if (!finalScore || !finalScore.innings || finalScore.innings.length < 1) {
          return { betId: bet.id, outcome: 'PENDING', profitLoss: 0, notes: 'No innings data available' }
        }
        const outcome = gradeF5(bet.market, bet.pick, bet.line, finalScore.innings, finalScore.homeTeam, finalScore.awayTeam, bet.odds, riskAmount)
        profitLoss = outcome.outcome === 'WIN' ? calculatePayout(bet.odds, riskAmount) : outcome.outcome === 'LOSS' ? -riskAmount : 0
        return { betId: bet.id, outcome: outcome.outcome, profitLoss, notes: outcome.notes }
      }

      if (bet.market === 'NRFI' || bet.market === 'YRFI') {
        if (!finalScore || !finalScore.innings || finalScore.innings.length < 1) {
          return { betId: bet.id, outcome: 'PENDING', profitLoss: 0, notes: 'No innings data available' }
        }
        const outcome = gradeNrfi(bet.market, finalScore.innings)
        profitLoss = outcome === 'WIN' ? calculatePayout(bet.odds, riskAmount) : -riskAmount
        return { betId: bet.id, outcome, profitLoss, notes: outcome === 'WIN' ? `${bet.market} hit` : `${bet.market} did not hit` }
      }

      return { betId: bet.id, outcome: 'PENDING', profitLoss: 0, notes: `Unsupported market: ${bet.market}` }
    }
  }
}
