'use client'

import { useState } from 'react'
import TodayPlays from '@/components/TodayPlays'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import type { Bet } from '@/lib/types'

export default function TodaysCardPage() {
  const [expandedBetId, setExpandedBetId] = useState<string | null>(null)
  const [loading] = useState(false)
  const [date] = useState(new Date().toISOString().split('T')[0])

  const topPlays: Bet[] = []
  const safestPlays: Bet[] = []
  const valuePlays: Bet[] = []
  const plusMoneyPlays: Bet[] = []
  const riskyPlays: Bet[] = []
  const passedPlays: Bet[] = []

  if (loading) return <LoadingState message="Loading today's card..." />

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Today&apos;s Card</h1>
          <p className="text-sm text-zinc-500 mt-1">{date}</p>
        </div>
        <button
          onClick={() => alert('Run scan from Automation page')}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm transition-colors"
        >
          Run Scan
        </button>
      </div>

      <TodayPlays
        topPlays={topPlays}
        safestPlays={safestPlays}
        valuePlays={valuePlays}
        plusMoneyPlays={plusMoneyPlays}
        riskyPlays={riskyPlays}
        passedPlays={passedPlays}
        expandedBetId={expandedBetId}
        onToggleBet={setExpandedBetId}
      />
    </div>
  )
}
