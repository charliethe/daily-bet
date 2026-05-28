'use client'

import type { Bet } from '@/lib/types'
import { getClvBadgeLabel } from '@/lib/clv-tracker'
import LineMovementSection from './LineMovementSection'

interface BetCardProps {
  bet: Bet
  expanded?: boolean
  onToggle?: () => void
}

export default function BetCard({ bet, expanded, onToggle }: BetCardProps) {
  const clvBadge = getClvBadgeLabel(bet.clvCategory, bet.steamMove)

  const statusColors: Record<string, string> = {
    WIN: 'bg-green-600 text-white',
    LOSS: 'bg-red-600 text-white',
    PUSH: 'bg-yellow-600 text-white',
    PENDING: 'bg-blue-600 text-white',
    PASS: 'bg-gray-500 text-white',
    WAIT: 'bg-purple-600 text-white',
  }

  const riskColors: Record<string, string> = {
    low: 'text-green-400',
    medium: 'text-yellow-400',
    high: 'text-red-400',
  }

  const oddsFormat = (odds: number) => odds > 0 ? `+${odds}` : `${odds}`

  return (
    <div className="bg-zinc-800 rounded-lg border border-zinc-700 hover:border-zinc-600 transition-colors">
      <button onClick={onToggle} className="w-full text-left p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[bet.status] || 'bg-zinc-600'}`}>
                {bet.status}
              </span>
              <span className="text-xs text-zinc-500">{bet.sport}</span>
              <span className="text-xs text-zinc-500">{bet.date}</span>
            </div>
            <h3 className="text-white font-medium truncate">{bet.game}</h3>
            <p className="text-sm text-zinc-400 mt-0.5">
              {bet.market}: {bet.pick} ({oddsFormat(bet.odds)})
            </p>
            {bet.reasoning && (
              <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{bet.reasoning}</p>
            )}
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className={`text-lg font-bold ${bet.profitLoss && bet.profitLoss > 0 ? 'text-green-400' : bet.profitLoss && bet.profitLoss < 0 ? 'text-red-400' : 'text-white'}`}>
              {bet.profitLoss ? `${bet.profitLoss > 0 ? '+' : ''}${bet.profitLoss.toFixed(2)}u` : `${bet.units}u`}
            </span>
            <span className={`text-xs ${riskColors[bet.risk]}`}>{bet.risk} risk</span>
            <div className={`px-2 py-0.5 rounded text-xs ${clvBadge.color}`}>
              {clvBadge.label}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1 bg-zinc-700 rounded-full h-1.5">
            <div
              className="bg-emerald-500 h-1.5 rounded-full"
              style={{ width: `${bet.confidence * 10}%` }}
            />
          </div>
          <span className="text-xs text-zinc-400">{bet.confidence}/10</span>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-zinc-700 pt-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-zinc-500">Book:</span>
              <span className="text-white ml-2">{bet.book}</span>
            </div>
            <div>
              <span className="text-zinc-500">Line:</span>
              <span className="text-white ml-2">{bet.line}</span>
            </div>
            <div>
              <span className="text-zinc-500">Category:</span>
              <span className="text-white ml-2 capitalize">{bet.category}</span>
            </div>
            <div>
              <span className="text-zinc-500">Source:</span>
              <span className="text-white ml-2">{bet.source || 'manual'}</span>
            </div>
          </div>

          <LineMovementSection bet={bet} />
        </div>
      )}
    </div>
  )
}
