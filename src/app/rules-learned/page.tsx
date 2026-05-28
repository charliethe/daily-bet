'use client'

import { useState, useEffect } from 'react'
import RulesList from '@/components/RulesList'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import type { LearnedRule } from '@/lib/types'
import { loadBets } from '@/lib/bet-store'

const sampleRules: LearnedRule[] = [
  {
    id: 'sample-1', rule: 'CLV+ bets on MLB moneyline win 68% of the time (25 samples)',
    category: 'clv', confidence: 0.8, sampleSize: 25, strength: 'strong', type: 'positive',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-2', rule: 'CLV- bets on heavy favorites (-150+) lose 62% of the time (18 samples)',
    category: 'clv', confidence: 0.7, sampleSize: 18, strength: 'strong', type: 'warning',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-3', rule: 'Steam move bets on totals show 55% win rate (12 samples)',
    category: 'steam', confidence: 0.5, sampleSize: 12, strength: 'moderate', type: 'early_trend',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-4', rule: 'High confidence (8+) plays win 72% of the time (22 samples)',
    category: 'confidence', confidence: 0.75, sampleSize: 22, strength: 'strong', type: 'positive',
    createdAt: new Date().toISOString(),
  },
]

export default function RulesLearnedPage() {
  const [filter, setFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [rules, setRules] = useState<LearnedRule[]>(sampleRules)
  const [modelConfidence, setModelConfidence] = useState(0)
  const [settledCount, setSettledCount] = useState(0)
  const [usingRealData, setUsingRealData] = useState(false)

  useEffect(() => {
    const analyze = async () => {
      try {
        const bets = loadBets()
        const settled = bets.filter((b) => b.status === 'WIN' || b.status === 'LOSS')
        setSettledCount(settled.length)

        if (settled.length < 10) {
          setLoading(false)
          return
        }

        const res = await fetch('/api/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bets }),
        })
        const data = await res.json()
        if (data.success && data.hasRecommendations && data.recommendations?.length > 0) {
          setRules(data.recommendations.map((r: Record<string, unknown>, i: number) => ({
            id: `ai-${i}`,
            rule: r.rule as string,
            category: r.category as string,
            confidence: r.confidence as number,
            sampleSize: r.sampleSize as number,
            strength: (r.confidence as number) > 0.6 ? 'strong' : (r.confidence as number) > 0.3 ? 'moderate' : 'weak',
            type: r.type as 'positive' | 'warning' | 'early_trend',
            createdAt: new Date().toISOString(),
          })))
          setModelConfidence(data.modelConfidence as number)
          setUsingRealData(true)
        }
      } catch {
        // fallback to sample rules
      }
      setLoading(false)
    }
    analyze()
  }, [])

  const filtered = filter === 'all' ? rules : rules.filter((r) => r.type === filter)

  if (loading) return <LoadingState message="Analyzing your betting data..." />

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-xl font-bold text-white">Rules Learned</h1>
        {usingRealData && (
          <span className="text-xs text-emerald-400 bg-emerald-600/20 px-2 py-1 rounded">
            Live · {settledCount} bets · {(modelConfidence * 100).toFixed(0)}% confidence
          </span>
        )}
      </div>
      <p className="text-sm text-zinc-500 mb-6">
        {usingRealData
          ? `AI-generated insights from your ${settledCount} settled bets. Rules strengthen with more data.`
          : settledCount < 10
            ? `Need ${10 - settledCount} more settled bets to generate real insights. Showing sample data below.`
            : 'Insights derived from historical betting performance.'}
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
