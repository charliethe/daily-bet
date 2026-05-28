'use client'

import { useState } from 'react'
import BetCard from '@/components/BetCard'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import type { Bet } from '@/lib/types'

const sampleResults: Bet[] = [
  {
    id: 'r1', date: '2026-05-27', sport: 'MLB', game: 'LAD @ SF', market: 'Moneyline', pick: 'LAD',
    line: 0, odds: -150, book: 'BetMGM', units: 3, confidence: 8, risk: 'medium',
    category: 'mlb', reasoning: 'Elite pitcher', status: 'WIN', profitLoss: 2.0,
    clvCategory: 'good', clvPercent: 1.8, movementDirection: 'towards', steamMove: true,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'r2', date: '2026-05-27', sport: 'MLB', game: 'ATL @ PHI', market: 'Spread', pick: 'ATL -1.5',
    line: -1.5, odds: +140, book: 'Caesars', units: 1, confidence: 5, risk: 'high',
    category: 'mlb', reasoning: 'Plus money value', status: 'LOSS', profitLoss: -1.0,
    clvCategory: 'good', clvPercent: 3.2, movementDirection: 'towards',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'r3', date: '2026-05-27', sport: 'MLB', game: 'NYY @ BOS', market: 'Total', pick: 'Under 9',
    line: 9, odds: -110, book: 'DraftKings', units: 2, confidence: 6, risk: 'medium',
    category: 'mlb', reasoning: 'Strong pitchers', status: 'PUSH', profitLoss: 0,
    clvCategory: 'neutral', clvPercent: 0.5,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
]

export default function ResultsPage() {
  const [filter, setFilter] = useState<string>('all')
  const [expandedBetId, setExpandedBetId] = useState<string | null>(null)
  const [loading] = useState(false)

  const filtered = filter === 'all' ? sampleResults : sampleResults.filter((b) => b.status === filter.toUpperCase())

  const wins = sampleResults.filter((b) => b.status === 'WIN').length
  const losses = sampleResults.filter((b) => b.status === 'LOSS').length
  const pushes = sampleResults.filter((b) => b.status === 'PUSH').length

  if (loading) return <LoadingState message="Loading results..." />

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-white">Results</h1>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-green-400">{wins}W</span>
          <span className="text-red-400">{losses}L</span>
          <span className="text-yellow-400">{pushes}P</span>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {['all', 'win', 'loss', 'push', 'pending'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${
              filter === f ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((bet) => (
            <BetCard
              key={bet.id}
              bet={bet}
              expanded={expandedBetId === bet.id}
              onToggle={() => setExpandedBetId(expandedBetId === bet.id ? null : bet.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No results" description="No bets match the current filter." />
      )}
    </div>
  )
}
