import { calculateImpliedProbability, estimateFairOdds } from '../providers/odds-provider'

export function calculateValue(
  odds: number,
  fairProbability: number,
  pick: string,
  point?: number
): { edge: number; confidence: number; reasoning: string; score: number } {
  const impliedProb = calculateImpliedProbability(odds)
  const edge = fairProbability - impliedProb

  if (edge <= 0) {
    return { edge: 0, confidence: 0, reasoning: 'No value detected', score: 0 }
  }

  const edgePercent = edge * 100
  let confidence = 0
  const reasons: string[] = []

  if (edgePercent > 10) {
    confidence = 8
    reasons.push('Strong value edge')
  } else if (edgePercent > 5) {
    confidence = 6
    reasons.push('Moderate value edge')
  } else {
    confidence = 4
    reasons.push('Slight value edge')
  }

  const fairOdds = estimateFairOdds(fairProbability)
  if (fairOdds > 0 && odds > 0 && fairOdds > odds) {
    reasons.push('Plus money value')
    confidence += 1
  }

  if (point !== undefined) {
    reasons.push(`Key number: ${point}`)
  }

  const score = Math.round(edgePercent * confidence)

  return {
    edge: Math.round(edgePercent * 100) / 100,
    confidence: Math.min(confidence, 10),
    reasoning: reasons.join(', '),
    score,
  }
}

export function scorePlay(
  edge: number,
  pitcherEdge: number,
  lineupStrength: number,
  weatherImpact: number,
  historicalAccuracy: number
): number {
  let score = edge * 3
  score += pitcherEdge * 2
  score += lineupStrength * 1.5
  score += weatherImpact * 1
  score += historicalAccuracy * 2
  return Math.round(score * 10) / 10
}
