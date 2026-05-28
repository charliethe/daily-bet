'use client'

import { useState, useEffect } from 'react'
import BetCard from '@/components/BetCard'
import AnalyticsWidget from '@/components/AnalyticsWidget'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import type { Bet } from '@/lib/types'
import { loadBets, saveBets } from '@/lib/bet-store'

export default function DashboardPage() {
  const [expandedBetId, setExpandedBetId] = useState<string | null>(null)
  const [bets, setBets] = useState<Bet[]>([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [seedStatus, setSeedStatus] = useState<string | null>(null)

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    const existing = loadBets()
    const hasTodayBets = existing.some((b) => b.date === today && b.source !== 'seed-data')

    const doAutoScan = (currentBets: Bet[]) => {
      if (hasTodayBets) return
      fetch('/api/scans/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: today, sport: 'baseball_mlb' }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (!data.success || !data.results) return
          const allPlays: { game: string; market: string; pick: string; line: number; odds: number; confidence: number; score: number; edge: number; reasoning: string }[] = []
          for (const game of data.results) {
            for (const play of game.plays || []) {
              allPlays.push({ game: game.game, ...play })
            }
          }
          const topPlays = allPlays.filter((p) => p.score >= 50).sort((a, b) => b.score - a.score).slice(0, 2)
          if (topPlays.length === 0) return
          const newBets = loadBets()
          for (const play of topPlays) {
            const book = 'DraftKings'
            const units = 1
            const toWin = units * (play.odds < 0 ? 100 / Math.abs(play.odds) : play.odds / 100)
            newBets.push({
              id: crypto.randomUUID(),
              date: today,
              sport: 'baseball_mlb',
              game: play.game,
              market: play.market,
              pick: play.pick,
              line: play.line,
              odds: play.odds,
              book,
              units,
              confidence: play.confidence,
              risk: play.odds < -150 ? 'high' as const : play.odds < -110 ? 'medium' as const : 'low' as const,
              category: 'mlb',
              reasoning: `Auto-placed: ${play.reasoning}`,
              status: 'PENDING' as const,
              source: 'auto-scan',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            })
          }
          saveBets(newBets)
          setBets(newBets)
          setSeedStatus(`Auto-placed ${topPlays.length} bet(s) from today's scan.`,)
        })
        .catch(() => {})
    }

    if (existing.length === 0) {
      fetch('/api/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 50 }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.bets) {
            saveBets(data.bets)
            setBets(data.bets)
            setSeedStatus(`Loaded ${data.bets.length} historical bets (${data.summary.wins}W / ${data.summary.losses}L / ${data.summary.pushes}P)`)
            doAutoScan(data.bets)
          }
        })
        .catch(() => setLoading(false))
        .finally(() => setLoading(false))
    } else {
      setBets(existing)
      setLoading(false)
      doAutoScan(existing)
    }
  }, [])

  const refreshBets = () => setBets(loadBets())

  const handleLoadSeedData = async () => {
    setSeeding(true)
    setSeedStatus(null)
    try {
      const res = await fetch('/api/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 50 }),
      })
      const data = await res.json()
      if (data.success && data.bets) {
        const existing = loadBets()
        const combined = [...existing, ...data.bets]
        saveBets(combined)
        setBets(combined)
        setSeedStatus(`Loaded ${data.bets.length} historical bets (${data.summary.wins}W / ${data.summary.losses}L / ${data.summary.pushes}P)`)
      } else {
        setSeedStatus(`Error: ${data.error || 'Unknown error'}`)
      }
    } catch {
      setSeedStatus('Failed to load seed data')
    }
    setSeeding(false)
  }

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
    <div className="dashboard-container py-4 md:py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-base font-semibold text-white">Dashboard</h1>
          <p className="text-xs text-zinc-500 mt-0.5">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refreshBets}
            className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-md text-xs transition-colors"
          >
            Refresh
          </button>
          <button
            onClick={handleLoadSeedData}
            disabled={seeding}
            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-md text-xs font-medium transition-colors"
          >
            {seeding ? 'Loading...' : 'Load Data'}
          </button>
        </div>
      </div>

      {/* Status banner */}
      {seedStatus && (
        <div className={`mb-4 px-3 py-2 rounded-md text-xs ${seedStatus.startsWith('Error') ? 'bg-red-900/40 text-red-300 border border-red-900/50' : 'bg-emerald-900/40 text-emerald-300 border border-emerald-900/50'}`}>
          {seedStatus}
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <AnalyticsWidget
          title="Today"
          type="stat"
          stats={[
            { label: 'Active', value: String(todayBets.length) },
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
            { label: 'Bets', value: String(settledBets.length) },
          ]}
        />
      </div>

      {/* Main content: 2-col on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's Bets */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Today&apos;s Bets</h2>
            <span className="text-[11px] text-zinc-600 tabular-nums">{todayBets.length} bet{todayBets.length !== 1 ? 's' : ''}</span>
          </div>
          {todayBets.length > 0 ? (
            <div className="space-y-1.5">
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
            <EmptyState title="No bets today" description="Run a scan on Today's Card or load sample data." />
          )}
        </section>

        {/* Recent Results */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Recent Results</h2>
            <span className="text-[11px] text-zinc-600 tabular-nums">{settledBets.length} total</span>
          </div>
          {settledBets.length > 0 ? (
            <div className="space-y-1.5">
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
            <EmptyState title="No results yet" description="Place bets and grade them on the Results page." />
          )}
        </section>
      </div>
    </div>
  )
}
