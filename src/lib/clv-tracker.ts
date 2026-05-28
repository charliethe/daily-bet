import type { Bet, CLVCategory, MovementDirection } from './types'

export function calculateClvFromOdds(openingOdds: number, closingOdds: number): number {
  const diff = closingOdds - openingOdds
  if (Math.abs(diff) < 5) return diff

  function toProbability(odds: number): number {
    if (odds > 0) return 100 / (odds + 100)
    return Math.abs(odds) / (Math.abs(odds) + 100)
  }

  const openProb = toProbability(openingOdds)
  const closeProb = toProbability(closingOdds)

  return Math.round((closeProb - openProb) * 10000) / 100
}

export function calculateClvStats(bets: Bet[]): {
  averageClv: number
  positiveClvBets: number
  negativeClvBets: number
  neutralClvBets: number
  steamMoves: number
} {
  const withClv = bets.filter((b) => b.clvPercent !== undefined)
  const total = withClv.reduce((sum, b) => sum + (b.clvPercent || 0), 0)
  const positive = withClv.filter((b) => (b.clvPercent || 0) > 1).length
  const negative = withClv.filter((b) => (b.clvPercent || 0) < -1).length
  const neutral = withClv.filter((b) => Math.abs(b.clvPercent || 0) <= 1).length
  const steam = withClv.filter((b) => b.steamMove).length

  return {
    averageClv: withClv.length > 0 ? Math.round((total / withClv.length) * 100) / 100 : 0,
    positiveClvBets: positive,
    negativeClvBets: negative,
    neutralClvBets: neutral,
    steamMoves: steam,
  }
}

export function enrichBetWithMovement(bet: Bet): Bet {
  const movementCents = bet.closingOdds && bet.openingOdds
    ? bet.closingOdds - bet.openingOdds
    : undefined

  const clvPercent = bet.openingOdds && bet.closingOdds
    ? calculateClvFromOdds(bet.openingOdds, bet.closingOdds)
    : undefined

  let direction: MovementDirection = 'none'
  if (movementCents && movementCents > 0) direction = 'against'
  else if (movementCents && movementCents < 0) direction = 'towards'

  let clvCategory: CLVCategory = 'no_data'
  if (clvPercent !== undefined) {
    if (clvPercent > 1) clvCategory = 'good'
    else if (clvPercent < -1) clvCategory = 'bad'
    else clvCategory = 'neutral'
  }

  return {
    ...bet,
    lineMovementCents: movementCents,
    clvPercent,
    movementDirection: direction,
    clvCategory,
  }
}

export function getClvBadgeLabel(clvCategory?: CLVCategory, steamMove?: boolean): {
  label: string
  color: string
} {
  if (steamMove) return { label: 'Steam', color: 'bg-purple-600 text-white' }
  switch (clvCategory) {
    case 'good': return { label: 'CLV+', color: 'bg-green-600 text-white' }
    case 'bad': return { label: 'CLV-', color: 'bg-red-600 text-white' }
    case 'neutral': return { label: 'No Movement', color: 'bg-gray-500 text-white' }
    case 'no_data': return { label: 'No Data', color: 'bg-gray-700 text-gray-300' }
    default: return { label: 'No Data', color: 'bg-gray-700 text-gray-300' }
  }
}
