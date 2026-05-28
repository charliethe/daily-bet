'use client'

import { useState, useEffect } from 'react'
import LoadingState from '@/components/LoadingState'
import EmptyState from '@/components/EmptyState'
import PlaceBetModal from '@/components/PlaceBetModal'
import BetCard from '@/components/BetCard'
import type { Bet } from '@/lib/types'
import { loadBets } from '@/lib/bet-store'

interface ScanPlay {
  game: string
  gameId: string
  sport: string
  date: string
  market: string
  pick: string
  line: number
  odds: number
  confidence: number
  reasoning: string
  score: number
  edge: number
}

export default function TodaysCardPage() {
  const [loading, setLoading] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [plays, setPlays] = useState<ScanPlay[]>([])
  const [error, setError] = useState('')
  const [date] = useState(new Date().toISOString().split('T')[0])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [placeBetItem, setPlaceBetItem] = useState<ScanPlay | null>(null)
  const [placedIds, setPlacedIds] = useState<Set<string>>(new Set())
  const [trackedBets, setTrackedBets] = useState<Bet[]>([])

  useEffect(() => {
    setTrackedBets(loadBets().filter((b) => b.date === date))
  }, [date])

  const handleScan = async () => {
    setScanning(true)
    setError('')
    try {
      const res = await fetch('/api/scans/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, sport: 'baseball_mlb' }),
      })
      const data = await res.json()
      if (!data.success) {
        setError(data.error || 'Scan failed')
        return
      }
      const allPlays: ScanPlay[] = []
      for (const game of data.results || []) {
        for (const play of game.plays || []) {
          allPlays.push({
            game: game.game,
            gameId: game.gameId || '',
            sport: data.sport || 'MLB',
            date,
            ...play,
          })
        }
      }
      setPlays(allPlays)
    } catch (err) {
      setError(String(err))
    } finally {
      setScanning(false)
    }
  }

  const handlePlaceBet = (play: ScanPlay) => {
    setPlaceBetItem(play)
  }

  const handleBetPlaced = (bet: Bet) => {
    setPlacedIds(new Set(placedIds).add(bet.id))
    setTrackedBets(loadBets().filter((b) => b.date === date))
  }

  const topPlays = plays.filter((p) => p.score >= 50).sort((a, b) => b.score - a.score)
  const valuePlays = plays.filter((p) => p.score >= 20 && p.score < 50 && p.odds > 0).sort((a, b) => b.edge - a.edge)
  const riskyPlays = plays.filter((p) => p.score >= 20 && p.score < 50 && p.odds <= 0).sort((a, b) => b.score - a.score)
  const passedPlays = plays.filter((p) => p.score < 20).sort((a, b) => b.score - a.score)

  const hasScanned = plays.length > 0

  const ScanPlayCard = ({ play, idx }: { play: ScanPlay; idx: string }) => {
    const isPlaced = placedIds.has(idx)
    return (
      <div className="bg-zinc-800 rounded-lg border border-zinc-700 hover:border-zinc-600 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-white font-medium truncate">{play.game}</p>
            <p className="text-sm text-zinc-400 mt-0.5">{play.market}: {play.pick} ({play.odds > 0 ? '+' : ''}{play.odds})</p>
            {play.reasoning && <p className="text-xs text-zinc-500 mt-1">{play.reasoning}</p>}
            <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
              <span>Edge: {play.edge}%</span>
              <span>Score: {play.score}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className="text-sm text-zinc-400">Conf {play.confidence}/10</span>
            <button
              onClick={() => handlePlaceBet(play)}
              disabled={isPlaced}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isPlaced ? 'bg-emerald-600/30 text-emerald-400 cursor-default' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isPlaced ? 'Placed' : 'Place Bet'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const od = (o: number) => o > 0 ? `+${o}` : `${o}`

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Today&apos;s Card</h1>
          <p className="text-sm text-zinc-500 mt-1">{date}</p>
        </div>
        <button
          onClick={handleScan}
          disabled={scanning}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-700 text-white rounded-lg text-sm transition-colors flex items-center gap-2"
        >
          {scanning ? (
            <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Scanning...</>
          ) : (
            <>Run Scan</>
          )}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-600/20 border border-red-600/30 rounded-lg text-sm text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading today's card..." />
      ) : trackedBets.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-3 border-l-2 border-emerald-500 pl-3">
            Tracked Bets ({trackedBets.length})
          </h2>
          <div className="space-y-2">
            {trackedBets.map((bet) => (
              <BetCard
                key={bet.id}
                bet={bet}
                expanded={expandedId === bet.id}
                onToggle={() => setExpandedId(expandedId === bet.id ? null : bet.id)}
              />
            ))}
          </div>
        </div>
      )}

      {!hasScanned ? (
        !scanning && (
          <EmptyState
            title="No plays yet"
            description="Hit 'Run Scan' to find today's best bets using The Odds API."
          />
        )
      ) : scanning ? (
        <LoadingState message="Scanning for plays..." />
      ) : (
        <div className="space-y-6">
          {topPlays.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-emerald-400 uppercase tracking-wider mb-3 border-l-2 border-emerald-500 pl-3">Top Plays ({topPlays.length})</h3>
              <div className="space-y-2">{topPlays.map((p, i) => <ScanPlayCard key={i} play={p} idx={`top-${i}`} />)}</div>
            </div>
          )}
          {valuePlays.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-blue-400 uppercase tracking-wider mb-3 border-l-2 border-blue-500 pl-3">Value Plays ({valuePlays.length})</h3>
              <div className="space-y-2">{valuePlays.map((p, i) => <ScanPlayCard key={i} play={p} idx={`val-${i}`} />)}</div>
            </div>
          )}
          {riskyPlays.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-orange-400 uppercase tracking-wider mb-3 border-l-2 border-orange-500 pl-3">Risky Plays ({riskyPlays.length})</h3>
              <div className="space-y-2">{riskyPlays.map((p, i) => <ScanPlayCard key={i} play={p} idx={`risky-${i}`} />)}</div>
            </div>
          )}
          {passedPlays.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-3 border-l-2 border-zinc-600 pl-3">Pass ({passedPlays.length})</h3>
              <div className="space-y-2">{passedPlays.map((p, i) => <ScanPlayCard key={i} play={p} idx={`pass-${i}`} />)}</div>
            </div>
          )}
        </div>
      )}

      {placeBetItem && (
        <PlaceBetModal
          open={!!placeBetItem}
          onClose={() => setPlaceBetItem(null)}
          scanItem={{
            game: placeBetItem.game,
            sport: placeBetItem.sport,
            date: placeBetItem.date,
            market: placeBetItem.market,
            pick: placeBetItem.pick,
            line: placeBetItem.line,
            odds: placeBetItem.odds,
            confidence: placeBetItem.confidence,
            reasoning: placeBetItem.reasoning,
            gameId: placeBetItem.gameId,
          }}
          onPlaced={handleBetPlaced}
        />
      )}
    </div>
  )
}
