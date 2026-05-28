import type { LearnedRule } from '@/lib/types'

export default function RulesList({ rules }: { rules: LearnedRule[] }) {
  if (rules.length === 0) {
    return (
      <div className="text-center text-zinc-500 py-8">
        <p>No rules learned yet. Settle more bets to generate insights.</p>
      </div>
    )
  }

  const typeColors = {
    positive: 'border-emerald-500 bg-emerald-500/10',
    warning: 'border-red-500 bg-red-500/10',
    early_trend: 'border-yellow-500 bg-yellow-500/10',
  }

  const strengthDots = (strength: string) => {
    const count = strength === 'strong' ? 3 : strength === 'moderate' ? 2 : 1
    return '●'.repeat(count) + '○'.repeat(3 - count)
  }

  return (
    <div className="space-y-3">
      {rules.map((rule) => (
        <div
          key={rule.id}
          className={`rounded-lg border p-4 ${typeColors[rule.type] || 'border-zinc-700 bg-zinc-800'}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <p className="text-sm text-white">{rule.rule}</p>
              <div className="flex items-center gap-3 mt-2 text-xs">
                <span className="text-zinc-500 capitalize">{rule.category}</span>
                <span className="text-zinc-500">{rule.sampleSize} samples</span>
                <span className="text-zinc-500">
                  {strengthDots(rule.strength)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <div
                className="w-16 bg-zinc-700 rounded-full h-1.5"
                title={`Confidence: ${(rule.confidence * 100).toFixed(0)}%`}
              >
                <div
                  className="bg-emerald-500 h-1.5 rounded-full"
                  style={{ width: `${rule.confidence * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
