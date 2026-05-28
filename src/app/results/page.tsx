'use client'

import { useState, useEffect } from 'react'
import BetCard from '@/components/BetCard'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import type { Bet } from '@/lib/types'
import { loadBets, updateBet } from '@/lib/bet-store'

export default function ResultsPage() {
  const [filter, setFilter] = useState<string>('all')
  const [expandedBetId, setExpandedBetId] = useState<string | null>(null)
  const [bets, setBets] = useState<Bet[]>([])
  const [loading, setLoading] = useState(true)
  const [grading, setGrading] = useState(false)
  const [gradeMsg, setGradeMsg] = useState('')

  useEffect(() => {
    setBets(loadBets())
    setLoading(false)
  }, [])

  const refreshBets = () => setBets(loadBets())

  const filteredBets = filter === 'all' ? bets : bets.filter((b) => b.status === filter.toUpperCase())

  const wins = bets.filter((b) => b.status === 'WIN').length
  const losses = bets.filter((b) => b.status === 'LOSS').length
  const pushes = bets.filter((b) => b.status === 'PUSH').length
  const pending = bets.filter((b) => b.status === 'PENDING').length

  const handleGrade = async () => {
    const pendingBets = bets.filter((b) => b.status === 'PENDING' && b.gamePk)
    if (pendingBets.length === 0) {
      setGradeMsg('No pending bets with game IDs to grade.')
      return
    }
    setGrading(true)
    setGradeMsg('')
    try {
      const res = await fetch('/api/results/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: new Date().toISOString().split('T')[0],
          sport: 'baseball_mlb',
          bets: pendingBets,
        }),
      })
      const data = await res.json()
      if (data.results) {
        for (const result of data.results) {
          if (result.outcome !== 'PENDING') {
            updateBet(result.betId, {
              status: result.outcome as Bet['status'],
              profitLoss: result.profitLoss,
              result: result.outcome,
            })
          }
        }
        refreshBets()
        setGradeMsg(`Graded ${data.betsGraded} bets. ${data.pendingCount} still pending.`)
      }
    } catch (err) {
      setGradeMsg(`Error: ${err}`)
    } finally {
      setGrading(false)
    }
  }

  if (loading) return <LoadingState message="Loading results..." />

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-white">Results</h1>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-green-400">{wins}W</span>
          <span className="text-red-400">{losses}L</span>
          <span className="text-yellow-400">{pushes}P</span>
          <span className="text-blue-400">{pending} Pending</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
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
        {pending > 0 && (
          <button
            onClick={handleGrade}
            disabled={grading}
            className="ml-auto px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 text-white rounded-lg text-sm transition-colors flex items-center gap-2"
          >
            {grading ? <><span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> Grading...</> : `Grade ${pending} Bets`}
          </button>
        )}
      </div>

      {gradeMsg && (
        <div className="mb-4 p-3 bg-zinc-800 rounded-lg text-sm text-zinc-300">{gradeMsg}</div>
      )}

      {filteredBets.length > 0 ? (
        <div className="space-y-2">
          {filteredBets.map((bet) => (
            <BetCard
              key={bet.id}
              bet={bet}
              expanded={expandedBetId === bet.id}
              onToggle={() => setExpandedBetId(expandedBetId === bet.id ? null : bet.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No results" description={bets.length === 0 ? 'Place some bets first on Today\'s Card.' : 'No bets match the current filter.'} />
      )}
    </div>
  )
}
