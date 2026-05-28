import type { Inning } from '../types'

export function gradeF5(
  market: string,
  pick: string,
  line: number,
  innings: Inning[],
  homeTeam: string,
  awayTeam: string,
  odds: number,
  risk: number
): { outcome: 'WIN' | 'LOSS' | 'PUSH' | 'PENDING'; notes: string } {
  if (innings.length < 5) {
    return { outcome: 'PENDING', notes: `Only ${innings.length} innings available, need 5` }
  }

  const first5 = innings.slice(0, 5)
  const homeScore = first5.reduce((sum, i) => sum + i.homeScore, 0)
  const awayScore = first5.reduce((sum, i) => sum + i.awayScore, 0)

  switch (market) {
    case 'F5 Moneyline': {
      const winner = homeScore > awayScore ? homeTeam : awayTeam
      if (pick.includes(winner)) return { outcome: 'WIN', notes: `F5: ${awayTeam} ${awayScore} - ${homeTeam} ${homeScore}` }
      return { outcome: 'LOSS', notes: `F5: ${awayTeam} ${awayScore} - ${homeTeam} ${homeScore}` }
    }
    case 'F5 Spread': {
      const isHomePick = pick.includes(homeTeam)
      const teamScore = isHomePick ? homeScore : awayScore
      const opponentScore = isHomePick ? awayScore : homeScore
      const margin = teamScore - opponentScore
      const adjustedMargin = isHomePick ? margin + Math.abs(line) : margin - Math.abs(line)
      if (adjustedMargin > 0) return { outcome: 'WIN', notes: `F5 margin: ${margin}` }
      if (adjustedMargin < 0) return { outcome: 'LOSS', notes: `F5 margin: ${margin}` }
      return { outcome: 'PUSH', notes: 'F5 push' }
    }
    case 'F5 Total': {
      const total = homeScore + awayScore
      const isOver = pick.toLowerCase().includes('over')
      if (isOver) {
        if (total > line) return { outcome: 'WIN', notes: `F5 total: ${total}` }
        if (total < line) return { outcome: 'LOSS', notes: `F5 total: ${total}` }
        return { outcome: 'PUSH', notes: `F5 total: ${total}` }
      }
      if (total < line) return { outcome: 'WIN', notes: `F5 total: ${total}` }
      if (total > line) return { outcome: 'LOSS', notes: `F5 total: ${total}` }
      return { outcome: 'PUSH', notes: `F5 total: ${total}` }
    }
    case 'F5 Team Total': {
      const isHome = pick.includes(homeTeam)
      const teamScore_val = isHome ? homeScore : awayScore
      const isOver = pick.toLowerCase().includes('over')
      if (isOver) {
        if (teamScore_val > line) return { outcome: 'WIN', notes: `F5 team total: ${teamScore_val}` }
        if (teamScore_val < line) return { outcome: 'LOSS', notes: `F5 team total: ${teamScore_val}` }
        return { outcome: 'PUSH', notes: `F5 team total: ${teamScore_val}` }
      }
      if (teamScore_val < line) return { outcome: 'WIN', notes: `F5 team total: ${teamScore_val}` }
      if (teamScore_val > line) return { outcome: 'LOSS', notes: `F5 team total: ${teamScore_val}` }
      return { outcome: 'PUSH', notes: `F5 team total: ${teamScore_val}` }
    }
    default:
      return { outcome: 'PENDING', notes: `Unsupported F5 market: ${market}` }
  }
}
