export type BetStatus = 'PENDING' | 'WIN' | 'LOSS' | 'PUSH' | 'PASS' | 'WAIT'
export type BetCategory = 'mlb' | 'nba' | 'nfl' | 'nhl' | 'soccer' | 'tennis' | 'ufc' | 'other'
export type BetRisk = 'low' | 'medium' | 'high'
export type CLVCategory = 'good' | 'bad' | 'neutral' | 'no_data'
export type MovementDirection = 'towards' | 'against' | 'none'

export interface Bet {
  id: string
  date: string
  sport: string
  game: string
  gamePk?: string
  team?: string
  player?: string
  market: string
  pick: string
  line: number
  odds: number
  book: string
  units: number
  confidence: number
  risk: BetRisk
  category: string
  reasoning: string
  status: BetStatus
  result?: string
  profitLoss?: number
  source?: string
  openingOdds?: number
  betOdds?: number
  currentOdds?: number
  closingOdds?: number
  lineMovementCents?: number
  clvPercent?: number
  movementDirection?: MovementDirection
  steamMove?: boolean
  movementTimestamp?: string
  movementSource?: string
  clvCategory?: CLVCategory
  createdAt: string
  updatedAt: string
}

export interface DailyScan {
  id: string
  date: string
  sport: string
  gamesScanned: number
  betsFound: number
  betsCreated: number
  topPlays?: number
  safestPlays?: number
  valuePlays?: number
  riskyPlays?: number
  passedPlays?: number
  scanDurationMs: number
  status: string
  error?: string
  metadata?: Record<string, unknown>
  createdAt: string
}

export interface Result {
  id: string
  date: string
  betId: string
  sport: string
  market: string
  pick: string
  actualScore?: string
  outcome: BetStatus
  profitLoss?: number
  gamePk?: string
  gradedAt: string
  gradeSource: string
  notes?: string
}

export interface Recap {
  id: string
  date: string
  totalBets: number
  wins: number
  losses: number
  pushes: number
  pending: number
  units: number
  roi: number
  bestPlay?: string
  worstPlay?: string
  bestCategory?: string
  worstCategory?: string
  averageClv?: number
  bestClvPlay?: string
  worstClvPlay?: string
  lessonsLearned: string[]
  avoidTomorrow: string[]
  createdAt: string
}

export interface LearnedRule {
  id: string
  rule: string
  category: string
  confidence: number
  sampleSize: number
  strength: string
  type: 'positive' | 'warning' | 'early_trend'
  details?: string
  createdAt: string
}

export interface EmailLog {
  id: string
  type: 'morning_card' | 'nightly_recap' | 'test'
  recipient: string
  subject: string
  sentAt: string
  status: 'sent' | 'failed'
  error?: string
  metadata?: Record<string, unknown>
}

export interface AppSettings {
  id: string
  emailRecipient: string
  enabledSports: string[]
  morningScanTime: string
  finalCardTime: string
  gradeTime: string
  recapTime: string
  minConfidence: number
  maxUnits: number
  updatedAt: string
}

export interface OddsMarket {
  id: string
  gameId: string
  sport: string
  bookmaker: string
  marketKey: string
  outcome: string
  price: number
  point?: number
  timestamp: string
  lastUpdate: string
  homeTeam: string
  awayTeam: string
}

export interface ScoreResult {
  gamePk: string
  sport: string
  date: string
  homeTeam: string
  awayTeam: string
  homeScore: number
  awayScore: number
  status: string
  innings?: Inning[]
  homeLineup?: string[]
  awayLineup?: string[]
  startingPitchers?: {
    home: string
    away: string
  }
}

export interface Inning {
  num: number
  homeScore: number
  awayScore: number
}

export interface LineMovement {
  timestamp: string
  odds: number
  source?: string
}

export interface WebhookResponse {
  success: boolean
  mode: 'live' | 'test' | 'dry-run'
  action: string
  timestamp: string
  betsFound: number
  betsCreated: number
  betsGraded: number
  pendingCount: number
  emailSent: boolean
  recapGenerated: boolean
  errors: string[]
  nextRecommendedAction: string
  results?: { game: string; plays: unknown[] }[]
}
