'use client'

import { useState } from 'react'
import BetCard from '@/components/BetCard'
import AnalyticsWidget from '@/components/AnalyticsWidget'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import type { Bet } from '@/lib/types'

const sampleBets: Bet[] = [
  {
    id: '1', date: '2026-05-28', sport: 'MLB', game: 'NYY @ BOS', market: 'Moneyline', pick: 'NYY',
    line: 0, odds: -135, book: 'DraftKings', units: 2, confidence: 7, risk: 'medium',
    category: 'mlb', reasoning: 'Strong pitcher edge', status: 'PENDING', profitLoss: 0,
    openingOdds: -125, closingOdds: -140, clvPercent: -2.5, clvCategory: 'bad',
    movementDirection: 'against', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: '2', date: '2026-05-28', sport: 'MLB', game: 'HOU @ TEX', market: 'Total', pick: 'Over 8.5',
    line: 8.5, odds: -110, book: 'FanDuel', units: 1.5, confidence: 6, risk: 'low',
    category: 'mlb', reasoning: 'Wind blowing out', status: 'PENDING', profitLoss: 0,
    openingOdds: -110, closingOdds: -115, clvPercent: -1.2, clvCategory: 'bad',
    movementDirection: 'against', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: '3', date: '2026-05-27', sport: 'MLB', game: 'LAD @ SF', market: 'Moneyline', pick: 'LAD',
    line: 0, odds: -150, book: 'BetMGM', units: 3, confidence: 8, risk: 'medium',
    category: 'mlb', reasoning: 'Elite pitcher + lineup', status: 'WIN', profitLoss: 2.0,
    openingOdds: -145, closingOdds: -155, clvPercent: 1.8, clvCategory: 'good',
    movementDirection: 'towards', steamMove: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: '4', date: '2026-05-27', sport: 'MLB', game: 'ATL @ PHI', market: 'Spread', pick: 'ATL -1.5',
    line: -1.5, odds: +140, book: 'Caesars', units: 1, confidence: 5, risk: 'high',
    category: 'mlb', reasoning: 'Value on plus money', status: 'LOSS', profitLoss: -1.0,
    openingOdds: +135, closingOdds: +145, clvPercent: 3.2, clvCategory: 'good',
    movementDirection: 'towards', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
]

const barData = [
  { name: 'Mon', value: 2.5 }, { name: 'Tue', value: 1.0 }, { name: 'Wed', value: -0.5 },
  { name: 'Thu', value: 3.0 }, { name: 'Fri', value: -1.5 }, { name: 'Sat', value: 2.0 }, { name: 'Sun', value: 1.5 },
]

const pieData = [
  { name: 'Wins', value: 12 }, { name: 'Losses', value: 8 }, { name: 'Pending', value: 4 }, { name: 'Pushes', value: 1 },
]

export default function DashboardPage() {
  const [expandedBetId, setExpandedBetId] = useState<string | null>(null)
  const [loading] = useState(false)

  const pendingBets = sampleBets.filter((b) => b.status === 'PENDING')
  const recentResults = sampleBets.filter((b) => b.status === 'WIN' || b.status === 'LOSS')
  const wins = recentResults.filter((b) => b.status === 'WIN').length
  const totalUnits = recentResults.reduce((sum, b) => sum + (b.profitLoss || 0), 0)

  if (loading) return <LoadingState message="Loading dashboard..." />

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <span className="text-sm text-zinc-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <AnalyticsWidget
          title="Today's Record"
          type="stat"
          stats={[
            { label: 'Wins', value: '0' },
            { label: 'Losses', value: '0' },
            { label: 'Pending', value: String(pendingBets.length) },
            { label: 'Units', value: '0.0' },
          ]}
        />
        <AnalyticsWidget
          title="This Week"
          type="stat"
          stats={[
            { label: 'Wins', value: String(wins) },
            { label: 'Units', value: `${totalUnits > 0 ? '+' : ''}${totalUnits.toFixed(1)}`, change: '+2.5 vs last week', positive: true },
            { label: 'Win Rate', value: `${recentResults.length > 0 ? Math.round((wins / recentResults.length) * 100) : 0}%` },
            { label: 'ROI', value: '8.2%', change: '+3.1%', positive: true },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <AnalyticsWidget title="Daily P&L (Week)" type="bar" data={barData} />
        <AnalyticsWidget title="Bet Distribution" type="pie" data={pieData} />
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-3">Today&apos;s Bets</h2>
        {pendingBets.length > 0 ? (
          <div className="space-y-2">
            {pendingBets.map((bet) => (
              <BetCard
                key={bet.id}
                bet={bet}
                expanded={expandedBetId === bet.id}
                onToggle={() => setExpandedBetId(expandedBetId === bet.id ? null : bet.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No bets today" description="Run a scan to find today's plays." />
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-white mb-3">Recent Results</h2>
        {recentResults.length > 0 ? (
          <div className="space-y-2">
            {recentResults.map((bet) => (
              <BetCard
                key={bet.id}
                bet={bet}
                expanded={expandedBetId === bet.id}
                onToggle={() => setExpandedBetId(expandedBetId === bet.id ? null : bet.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No results yet" description="Results will appear after grading." />
        )}
      </div>
    </div>
  )
}
