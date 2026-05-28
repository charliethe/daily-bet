import type { Bet, BetRisk } from './types'

const STORAGE_KEY = 'betting-control-room-bets'

export function loadBets(): Bet[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveBets(bets: Bet[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bets))
}

export function addBet(
  bet: Omit<Bet, 'id' | 'createdAt' | 'updatedAt' | 'status'>
): Bet {
  const newBet: Bet = {
    ...bet,
    id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  const bets = loadBets()
  bets.push(newBet)
  saveBets(bets)
  return newBet
}

export function updateBet(id: string, updates: Partial<Bet>): Bet | null {
  const bets = loadBets()
  const idx = bets.findIndex((b) => b.id === id)
  if (idx === -1) return null
  bets[idx] = { ...bets[idx], ...updates, updatedAt: new Date().toISOString() }
  saveBets(bets)
  return bets[idx]
}

export function deleteBet(id: string) {
  const bets = loadBets().filter((b) => b.id !== id)
  saveBets(bets)
}

export function getPendingBets(): Bet[] {
  return loadBets().filter((b) => b.status === 'PENDING')
}

export function getSettledBets(): Bet[] {
  return loadBets().filter((b) => b.status === 'WIN' || b.status === 'LOSS' || b.status === 'PUSH')
}

export function generateId(): string {
  return crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export type { BetRisk }
