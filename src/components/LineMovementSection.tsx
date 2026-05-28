import type { Bet } from '@/lib/types'

export default function LineMovementSection({ bet }: { bet: Bet }) {
  if (!bet.openingOdds && !bet.closingOdds && !bet.currentOdds) {
    return (
      <div className="mt-3 p-3 bg-zinc-900 rounded-lg">
        <p className="text-sm text-zinc-500">No line movement data available</p>
      </div>
    )
  }

  const movementIcon = bet.movementDirection === 'towards' ? '↓' : bet.movementDirection === 'against' ? '↑' : '—'
  const movementColor = bet.movementDirection === 'towards' ? 'text-green-400' : bet.movementDirection === 'against' ? 'text-red-400' : 'text-zinc-500'

  return (
    <div className="mt-3 p-3 bg-zinc-900 rounded-lg">
      <h4 className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Line Movement</h4>
      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <p className="text-xs text-zinc-500">Opening</p>
          <p className="text-sm text-white font-medium">{bet.openingOdds ? `${bet.openingOdds > 0 ? '+' : ''}${bet.openingOdds}` : '—'}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Bet</p>
          <p className="text-sm text-white font-medium">{bet.betOdds ? `${bet.betOdds > 0 ? '+' : ''}${bet.betOdds}` : '—'}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Current</p>
          <p className="text-sm text-white font-medium">{bet.currentOdds ? `${bet.currentOdds > 0 ? '+' : ''}${bet.currentOdds}` : '—'}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Closing</p>
          <p className="text-sm text-white font-medium">{bet.closingOdds ? `${bet.closingOdds > 0 ? '+' : ''}${bet.closingOdds}` : '—'}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-2 text-sm">
        <span className={`${movementColor} font-medium`}>
          {movementIcon} {Math.abs(bet.lineMovementCents || 0)}¢
        </span>
        {bet.clvPercent !== undefined && (
          <span className={bet.clvCategory === 'good' ? 'text-green-400' : bet.clvCategory === 'bad' ? 'text-red-400' : 'text-zinc-400'}>
            CLV: {bet.clvPercent > 0 ? '+' : ''}{bet.clvPercent.toFixed(1)}%
          </span>
        )}
        {bet.steamMove && (
          <span className="text-purple-400 font-medium">Steam Move</span>
        )}
      </div>
    </div>
  )
}
