'use client'

import { useState } from 'react'
import RecapCard from '@/components/RecapCard'
import EmptyState from '@/components/EmptyState'
import type { Recap } from '@/lib/types'

export default function RecapsPage() {
  const [date] = useState(new Date().toISOString().split('T')[0])

  const recaps: Partial<Recap>[] = []

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-white mb-6">Daily Recaps</h1>

      {recaps.length > 0 ? (
        <div className="space-y-4">
          {recaps.map((recap) => (
            <RecapCard key={recap.date} recap={recap} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No recaps yet"
          description="Recaps are generated after grading is complete. Use the Automation page to trigger a recap."
        />
      )}
    </div>
  )
}
