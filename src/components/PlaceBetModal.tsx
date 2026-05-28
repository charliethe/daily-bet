'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import type { BetRisk, Bet } from '@/lib/types'
import { addBet } from '@/lib/bet-store'

interface PlaceBetModalProps {
  open: boolean
  onClose: () => void
  scanItem: {
    game: string
    sport: string
    date: string
    market: string
    pick: string
    line: number
    odds: number
    confidence: number
    reasoning: string
    gameId?: string
  }
  onPlaced: (bet: Bet) => void
}

export default function PlaceBetModal({ open, onClose, scanItem, onPlaced }: PlaceBetModalProps) {
  const [units, setUnits] = useState(1)
  const [risk, setRisk] = useState<BetRisk>('medium')
  const [book, setBook] = useState('DraftKings')
  const [category, setCategory] = useState('mlb')
  const [notes, setNotes] = useState('')

  if (!open) return null

  const handlePlace = () => {
    const bet = addBet({
      date: scanItem.date,
      sport: scanItem.sport,
      game: scanItem.game,
      gamePk: scanItem.gameId,
      market: scanItem.market,
      pick: scanItem.pick,
      line: scanItem.line,
      odds: scanItem.odds,
      book,
      units,
      confidence: scanItem.confidence,
      risk,
      category,
      reasoning: notes || scanItem.reasoning,
      source: 'scan',
    })
    onPlaced(bet)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-zinc-800 rounded-xl border border-zinc-700 w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-zinc-700">
          <h2 className="text-white font-semibold">Place Bet</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-zinc-900 rounded-lg p-3 space-y-1">
            <p className="text-white font-medium">{scanItem.game}</p>
            <p className="text-sm text-zinc-400">{scanItem.market}: {scanItem.pick} ({scanItem.odds > 0 ? '+' : ''}{scanItem.odds})</p>
            {scanItem.reasoning && <p className="text-xs text-zinc-500">{scanItem.reasoning}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Units</label>
              <input type="number" step="0.5" min="0.5" max="10"
                value={units}
                onChange={(e) => setUnits(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Risk</label>
              <select value={risk} onChange={(e) => setRisk(e.target.value as BetRisk)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Book</label>
              <select value={book} onChange={(e) => setBook(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm">
                <option>DraftKings</option>
                <option>FanDuel</option>
                <option>BetMGM</option>
                <option>Caesars</option>
                <option>ESPN BET</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm">
                <option value="mlb">MLB</option>
                <option value="nba">NBA</option>
                <option value="nfl">NFL</option>
                <option value="nhl">NHL</option>
                <option value="soccer">Soccer</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-500 mb-1 block">Notes (optional)</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm h-20 resize-none"
              placeholder="Add your own notes..."
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={onClose}
              className="flex-1 px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg text-sm transition-colors">
              Cancel
            </button>
            <button onClick={handlePlace}
              className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm transition-colors">
              Place Bet ({units}u)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
