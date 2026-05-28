'use client'

import { useState, useEffect } from 'react'
import AnalyticsWidget from '@/components/AnalyticsWidget'
import LoadingState from '@/components/LoadingState'
import type { Bet } from '@/lib/types'
import { loadBets } from '@/lib/bet-store'

export default function AnalyticsPage() {
  const [bets, setBets] = useState<Bet[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setBets(loadBets())
    setLoading(false)
  }, [])

  if (loading) return <LoadingState message="Loading analytics..." />

  const settled = bets.filter((b) => b.status === 'WIN' || b.status === 'LOSS')
  const wins = settled.filter((b) => b.status === 'WIN').length
  const losses = settled.filter((b) => b.status === 'LOSS').length
  const pushes = settled.filter((b) => b.status === 'PUSH').length
  const totalUnits = settled.reduce((sum, b) => sum + (b.profitLoss || 0), 0)
  const totalRisked = settled.reduce((sum, b) => sum + b.units, 0)
  const roi = totalRisked > 0 ? (totalUnits / totalRisked) * 100 : 0
  const winRate = settled.length > 0 ? (wins / settled.length) * 100 : 0

  const clvValues = settled.filter((b) => b.clvPercent != null).map((b) => b.clvPercent!)
  const avgClv = clvValues.length > 0 ? clvValues.reduce((a, b) => a + b, 0) / clvValues.length : 0
  const clvGood = settled.filter((b) => b.clvCategory === 'good').length
  const clvBad = settled.filter((b) => b.clvCategory === 'bad').length
  const steamMoves = settled.filter((b) => b.steamMove).length

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const weeklyPnL: { name: string; value: number }[] = dayLabels.map((name) => {
    const dayBets = settled.filter((b) => {
      const d = new Date(b.date)
      return dayLabels[d.getDay()] === name
    })
    return { name, value: dayBets.reduce((s, b) => s + (b.profitLoss || 0), 0) }
  })
  const hasWeeklyData = weeklyPnL.some((d) => d.value !== 0)

  const categories = new Map<string, number>()
  for (const b of bets) {
    const cat = b.category || 'other'
    categories.set(cat, (categories.get(cat) || 0) + 1)
  }
  const categoryData = Array.from(categories.entries()).map(([name, value]) => ({ name: name.toUpperCase(), value }))

  const riskCounts = { low: 0, medium: 0, high: 0 }
  for (const b of bets) {
    if (b.risk === 'low') riskCounts.low++
    else if (b.risk === 'medium') riskCounts.medium++
    else if (b.risk === 'high') riskCounts.high++
  }

  const clvDisplay = avgClv !== 0
    ? `${avgClv > 0 ? '+' : ''}${avgClv.toFixed(1)}%`
    : 'N/A'

  return (
    <div className="dashboard-container py-4 md:py-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-base font-semibold text-white">Analytics</h1>
          <p className="text-xs text-zinc-500 mt-0.5">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <span className="text-xs text-zinc-500 tabular-nums">{bets.length} bets tracked</span>
      </div>

      {bets.length === 0 && (
        <div className="mb-4 p-3 card-compact text-xs text-zinc-400">
          No data yet. Visit the Dashboard to load sample data, or place bets to see analytics.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <AnalyticsWidget
          title="Overall"
          type="stat"
          stats={[
            { label: 'Total Bets', value: String(settled.length) },
            { label: 'Win Rate', value: settled.length > 0 ? `${winRate.toFixed(0)}%` : '-' },
            { label: 'Total Units', value: totalUnits !== 0 ? `${totalUnits > 0 ? '+' : ''}${totalUnits.toFixed(1)}` : '-' },
            { label: 'ROI', value: roi !== 0 ? `${roi > 0 ? '+' : ''}${roi.toFixed(1)}%` : '-' },
          ]}
        />
        <AnalyticsWidget
          title="CLV Stats"
          type="stat"
          stats={[
            { label: 'Avg CLV', value: clvDisplay },
            { label: 'CLV+ Bets', value: String(clvGood) },
            { label: 'CLV- Bets', value: String(clvBad) },
            { label: 'Steam Moves', value: String(steamMoves) },
          ]}
        />
      </div>

      {hasWeeklyData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-5">
          <AnalyticsWidget title="Daily P&L" type="bar" data={weeklyPnL} />
        </div>
      )}

      {(categoryData.length > 0 || riskCounts.low > 0 || riskCounts.medium > 0 || riskCounts.high > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {categoryData.length > 0 && (
            <AnalyticsWidget title="Bets by Category" type="pie" data={categoryData} />
          )}
          {(riskCounts.low > 0 || riskCounts.medium > 0 || riskCounts.high > 0) && (
            <AnalyticsWidget
              title="Risk Profile"
              type="pie"
              data={[
                { name: 'Low Risk', value: riskCounts.low },
                { name: 'Medium Risk', value: riskCounts.medium },
                { name: 'High Risk', value: riskCounts.high },
              ]}
            />
          )}
        </div>
      )}
    </div>
  )
}
