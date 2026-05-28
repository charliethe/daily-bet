'use client'

import { useState, useEffect } from 'react'
import BetCard from '@/components/BetCard'
import AnalyticsWidget from '@/components/AnalyticsWidget'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import type { Bet } from '@/lib/types'
import { loadBets } from '@/lib/bet-store'

export default function DashboardPage() {
  const [expandedBetId, setExpandedBetId] = useState<string | null>(null)
  const [bets, setBets] = useState<Bet[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setBets(loadBets())
    setLoading(false)
  }, [])

  const refreshBets = () => setBets(loadBets())

  const pendingBets = bets.filter((b) => b.status === 'PENDING')
  const settledBets = bets.filter((b) => b.status === 'WIN' || b.status === 'LOSS' || b.status === 'PUSH')
  const wins = settledBets.filter((b) => b.status === 'WIN').length
  const losses = settledBets.filter((b) => b.status === 'LOSS').length
  const pushes = settledBets.filter((b) => b.status === 'PUSH').length
  const totalUnits = settledBets.reduce((sum, b) => sum + (b.profitLoss || 0), 0)
  const totalRisked = settledBets.reduce((sum, b) => sum + b.units, 0)
  const roi = totalRisked > 0 ? (totalUnits / totalRisked) * 100 : 0
  const ws = settledBets.length > 0 ? Math.round((wins / settledBets.length) * 100) : 0

  const todayBets = pendingBets.filter((b) => b.date === new Date().toISOString().split('T')[0])

  if (loading) return <LoadingState message="Loading dashboard..." />

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <span className="text-sm text-zinc-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <AnalyticsWidget
          title="Today"
          type="stat"
          stats={[
            { label: 'Active Bets', value: String(todayBets.length) },
            { label: 'Wins', value: String(wins) },
            { label: 'Losses', value: String(losses) },
            { label: 'Pending', value: String(pendingBets.length) },
          ]}
        />
        <AnalyticsWidget
          title="Overall"
          type="stat"
          stats={[
            { label: 'Win Rate', value: `${ws}%` },
            { label: 'Units', value: `${totalUnits > 0 ? '+' : ''}${totalUnits.toFixed(1)}` },
            { label: 'ROI', value: `${roi > 0 ? '+' : ''}${roi.toFixed(1)}%` },
            { label: 'Total Bets', value: String(settledBets.length) },
          ]}
        />
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-white">Today&apos;s Bets</h2>
          <button onClick={refreshBets} className="text-xs text-zinc-500 hover:text-white transition-colors">Refresh</button>
        </div>
        {todayBets.length > 0 ? (
          <div className="space-y-2">
            {todayBets.map((bet) => (
              <BetCard
                key={bet.id}
                bet={bet}
                expanded={expandedBetId === bet.id}
                onToggle={() => setExpandedBetId(expandedBetId === bet.id ? null : bet.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No bets today" description="Go to Today's Card to run a scan and place bets." />
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-white mb-3">Recent Results</h2>
        {settledBets.length > 0 ? (
          <div className="space-y-2">
            {settledBets.slice(-5).reverse().map((bet) => (
              <BetCard
                key={bet.id}
                bet={bet}
                expanded={expandedBetId === bet.id}
                onToggle={() => setExpandedBetId(expandedBetId === bet.id ? null : bet.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No results yet" description="Place bets first, then grade them on the Results page." />
        )}
      </div>
    </div>
  )
}
