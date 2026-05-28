export function gradeMoneyline(
  pick: string,
  homeTeam: string,
  awayTeam: string,
  homeScore: number,
  awayScore: number
): 'WIN' | 'LOSS' | 'PUSH' {
  const winner = homeScore > awayScore ? homeTeam : awayTeam
  if (pick.includes(winner)) return 'WIN'
  return 'LOSS'
}

export function gradeSpread(
  pick: string,
  line: number,
  homeTeam: string,
  awayTeam: string,
  homeScore: number,
  awayScore: number
): 'WIN' | 'LOSS' | 'PUSH' {
  const isHomePick = pick.includes(homeTeam)
  const teamScore = isHomePick ? homeScore : awayScore
  const opponentScore = isHomePick ? awayScore : homeScore
  const margin = teamScore - opponentScore
  const adjustedMargin = isHomePick ? margin + Math.abs(line) : margin - Math.abs(line)

  if (adjustedMargin > 0) return 'WIN'
  if (adjustedMargin < 0) return 'LOSS'
  return 'PUSH'
}

export function gradeTotal(
  pick: string,
  line: number,
  totalScore: number
): 'WIN' | 'LOSS' | 'PUSH' {
  const normalizedPick = pick.toLowerCase()
  if (normalizedPick.includes('over')) {
    if (totalScore > line) return 'WIN'
    if (totalScore < line) return 'LOSS'
    return 'PUSH'
  }
  if (totalScore < line) return 'WIN'
  if (totalScore > line) return 'LOSS'
  return 'PUSH'
}

export function gradeTeamTotal(
  pick: string,
  line: number,
  teamScore: number
): 'WIN' | 'LOSS' | 'PUSH' {
  const isOver = pick.toLowerCase().includes('over')
  if (isOver) {
    if (teamScore > line) return 'WIN'
    if (teamScore < line) return 'LOSS'
    return 'PUSH'
  }
  if (teamScore < line) return 'WIN'
  if (teamScore > line) return 'LOSS'
  return 'PUSH'
}

export function gradeBatterHits(
  playerHits: number,
  line: number,
  isOver: boolean
): 'WIN' | 'LOSS' | 'PUSH' {
  if (isOver) {
    if (playerHits > line) return 'WIN'
    if (playerHits < line) return 'LOSS'
    return 'PUSH'
  }
  if (playerHits < line) return 'WIN'
  if (playerHits > line) return 'LOSS'
  return 'PUSH'
}

export function gradePitcherStrikeouts(
  strikeouts: number,
  line: number,
  isOver: boolean
): 'WIN' | 'LOSS' | 'PUSH' {
  return gradeBatterHits(strikeouts, line, isOver)
}

export function gradeRbi(
  rbi: number,
  line: number,
  isOver: boolean
): 'WIN' | 'LOSS' | 'PUSH' {
  return gradeBatterHits(rbi, line, isOver)
}

export function gradeHomerun(
  hr: number,
  line: number,
  isOver: boolean
): 'WIN' | 'LOSS' | 'PUSH' {
  return gradeBatterHits(hr, line, isOver)
}
