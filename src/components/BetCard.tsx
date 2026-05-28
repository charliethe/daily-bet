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
    <div className="bg-zinc-800/80 rounded-lg border border-zinc-700/50 hover:border-zinc-600/60 transition-colors">
      <button onClick={onToggle} className="w-full text-left p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold leading-3 ${statusColors[bet.status] || 'bg-zinc-600'}`}>
                {bet.status}
              </span>
              <span className="text-[11px] text-zinc-500">{bet.sport}</span>
              {bet.date && <span className="text-[11px] text-zinc-600">&middot; {bet.date}</span>}
            </div>
            <h3 className="text-sm font-medium text-white truncate">{bet.game}</h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              {bet.market}: {bet.pick} ({oddsFormat(bet.odds)})
            </p>
            {bet.reasoning && (
              <p className="text-[11px] text-zinc-600 mt-1 line-clamp-2 leading-4">{bet.reasoning}</p>
            )}
          </div>

          <div className="flex flex-col items-end gap-0.5 shrink-0">
            <span className={`text-sm font-bold tabular-nums ${bet.profitLoss && bet.profitLoss > 0 ? 'text-green-400' : bet.profitLoss && bet.profitLoss < 0 ? 'text-red-400' : 'text-white'}`}>
              {bet.profitLoss ? `${bet.profitLoss > 0 ? '+' : ''}${bet.profitLoss.toFixed(2)}u` : `${bet.units}u`}
            </span>
            <span className={`text-[10px] ${riskColors[bet.risk]}`}>{bet.risk} risk</span>
            {clvBadge.label !== 'No Data' && (
              <div className={`px-1.5 py-0.5 rounded text-[10px] leading-3 ${clvBadge.color}`}>
                {clvBadge.label}
              </div>
            )}
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1 bg-zinc-700/60 rounded-full h-1">
            <div
              className="bg-emerald-500 h-1 rounded-full transition-all"
              style={{ width: `${Math.min(bet.confidence, 10) * 10}%` }}
            />
          </div>
          <span className="text-[10px] text-zinc-500 tabular-nums">{bet.confidence}/10</span>
        </div>
      </button>

      {expanded && (
        <div className="px-3 pb-3 border-t border-zinc-700/50 pt-2.5">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Book</span>
              <span className="text-zinc-300">{bet.book}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Line</span>
              <span className="text-zinc-300">{bet.line}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Category</span>
              <span className="text-zinc-300 capitalize">{bet.category}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Source</span>
              <span className="text-zinc-300">{bet.source || 'manual'}</span>
            </div>
          </div>

          <LineMovementSection bet={bet} />
        </div>
      )}
    </div>
  )
}
