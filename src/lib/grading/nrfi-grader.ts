import type { Inning } from '../types'

export function gradeNrfi(
  market: 'NRFI' | 'YRFI',
  innings: Inning[]
): 'WIN' | 'LOSS' | 'PENDING' {
  if (innings.length < 1) return 'PENDING'

  const firstInning = innings[0]
  const runsScored = firstInning.homeScore + firstInning.awayScore

  if (market === 'NRFI') {
    return runsScored === 0 ? 'WIN' : 'LOSS'
  }

  return runsScored > 0 ? 'WIN' : 'LOSS'
}
