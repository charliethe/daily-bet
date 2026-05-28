'use client'

import { useState } from 'react'
import RulesList from '@/components/RulesList'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import type { LearnedRule } from '@/lib/types'

const sampleRules: LearnedRule[] = [
  {
    id: '1', rule: 'CLV+ bets on MLB moneyline win 68% of the time (25 samples)',
    category: 'clv', confidence: 0.8, sampleSize: 25, strength: 'strong', type: 'positive',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2', rule: 'CLV- bets on heavy favorites (-150+) lose 62% of the time (18 samples)',
    category: 'clv', confidence: 0.7, sampleSize: 18, strength: 'strong', type: 'warning',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3', rule: 'Steam move bets on totals show 55% win rate (12 samples)',
    category: 'steam', confidence: 0.5, sampleSize: 12, strength: 'moderate', type: 'early_trend',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4', rule: 'High confidence (8+) plays win 72% of the time (22 samples)',
    category: 'confidence', confidence: 0.75, sampleSize: 22, strength: 'strong', type: 'positive',
    createdAt: new Date().toISOString(),
  },
]

export default function RulesLearnedPage() {
  const [filter, setFilter] = useState<string>('all')
  const [loading] = useState(false)

  const filtered = filter === 'all' ? sampleRules : sampleRules.filter((r) => r.type === filter)

  if (loading) return <LoadingState message="Loading learned rules..." />

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-white mb-2">Rules Learned</h1>
      <p className="text-sm text-zinc-500 mb-6">
        Insights derived from historical betting performance. Rules strengthen with more data.
      </p>

      <div className="flex gap-2 mb-4">
        {['all', 'positive', 'warning', 'early_trend'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${
              filter === f ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <RulesList rules={filtered} />
      ) : (
        <EmptyState title="No rules found" description="No rules match the current filter." />
      )}
    </div>
  )
}
