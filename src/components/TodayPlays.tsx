import type { Bet } from '@/lib/types'
import BetCard from './BetCard'

interface TodayPlaysProps {
  topPlays: Bet[]
  safestPlays: Bet[]
  valuePlays: Bet[]
  plusMoneyPlays: Bet[]
  riskyPlays: Bet[]
  passedPlays: Bet[]
  expandedBetId: string | null
  onToggleBet: (id: string) => void
}

export default function TodayPlays({
  topPlays, safestPlays, valuePlays, plusMoneyPlays, riskyPlays, passedPlays,
  expandedBetId, onToggleBet,
}: TodayPlaysProps) {
  const sections = [
    { title: 'Top Plays', bets: topPlays, color: 'border-emerald-500' },
    { title: 'Safest Plays', bets: safestPlays, color: 'border-green-500' },
    { title: 'Value Plays', bets: valuePlays, color: 'border-blue-500' },
    { title: 'Plus-Money Plays', bets: plusMoneyPlays, color: 'border-purple-500' },
    { title: 'Risky Plays', bets: riskyPlays, color: 'border-orange-500' },
    { title: 'Pass / Wait', bets: passedPlays, color: 'border-zinc-500' },
  ]

  return (
    <div className="space-y-6">
      {sections.map((section) =>
        section.bets.length > 0 ? (
          <div key={section.title}>
            <h3 className={`text-sm font-medium text-zinc-400 uppercase tracking-wider mb-3 border-l-2 ${section.color} pl-3`}>
              {section.title} ({section.bets.length})
            </h3>
            <div className="space-y-2">
              {section.bets.map((bet) => (
                <BetCard
                  key={bet.id}
                  bet={bet}
                  expanded={expandedBetId === bet.id}
                  onToggle={() => onToggleBet(bet.id)}
                />
              ))}
            </div>
          </div>
        ) : null
      )}

      {sections.every((s) => s.bets.length === 0) && (
        <div className="text-center text-zinc-500 py-12">
          <p>No plays for today yet. Run a scan to find bets.</p>
        </div>
      )}
    </div>
  )
}
