interface ConfidenceFactors {
  historicalAccuracy: number
  pitcherEdge: number
  lineupStrength: number
  weatherImpact: number
  marketValue: number
  clvValue: number
  sampleSize: number
}

export function scoreConfidence(factors: ConfidenceFactors): {
  score: number
  label: string
  color: string
} {
  let score = 50

  score += factors.historicalAccuracy * 20
  score += factors.pitcherEdge * 10
  score += factors.lineupStrength * 8
  score += factors.weatherImpact * 5
  score += factors.marketValue * 12
  score += factors.clvValue * 15

  if (factors.sampleSize < 5) score -= 15
  else if (factors.sampleSize < 20) score -= 5

  score = Math.max(0, Math.min(100, score))

  if (score >= 80) return { score, label: 'High Confidence', color: 'text-green-400' }
  if (score >= 60) return { score, label: 'Moderate Confidence', color: 'text-yellow-400' }
  if (score >= 40) return { score, label: 'Low Confidence', color: 'text-orange-400' }
  return { score, label: 'Avoid', color: 'text-red-400' }
}

export function calculateLineupStrength(
  confirmedLineup: boolean,
  keyPlayersPlaying: boolean,
  restAdvantage: number
): number {
  let strength = 0.5
  if (confirmedLineup) strength += 0.2
  if (keyPlayersPlaying) strength += 0.2
  strength += restAdvantage * 0.1
  return Math.max(0, Math.min(1, strength))
}
