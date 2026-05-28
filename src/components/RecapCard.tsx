import type { Recap } from '@/lib/types'

export default function RecapCard({ recap }: { recap: Partial<Recap> }) {
  return (
    <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Daily Recap</h3>
        <span className="text-xs text-zinc-500">{recap.date}</span>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-white">{recap.wins ?? 0}</p>
          <p className="text-xs text-zinc-500">Wins</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-red-400">{recap.losses ?? 0}</p>
          <p className="text-xs text-zinc-500">Losses</p>
        </div>
        <div className="text-center">
          <p className={`text-2xl font-bold ${(recap.units ?? 0) > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {recap.units?.toFixed(1)}u
          </p>
          <p className="text-xs text-zinc-500">Units</p>
        </div>
        <div className="text-center">
          <p className={`text-2xl font-bold ${(recap.roi ?? 0) > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {recap.roi?.toFixed(1)}%
          </p>
          <p className="text-xs text-zinc-500">ROI</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-zinc-500">Best Play</p>
          <p className="text-white">{recap.bestPlay || '—'}</p>
        </div>
        <div>
          <p className="text-zinc-500">Worst Play</p>
          <p className="text-white">{recap.worstPlay || '—'}</p>
        </div>
        <div>
          <p className="text-zinc-500">Best Category</p>
          <p className="text-white capitalize">{recap.bestCategory || '—'}</p>
        </div>
        <div>
          <p className="text-zinc-500">Worst Category</p>
          <p className="text-white capitalize">{recap.worstCategory || '—'}</p>
        </div>
        <div>
          <p className="text-zinc-500">Avg CLV</p>
          <p className="text-white">{recap.averageClv?.toFixed(1)}%</p>
        </div>
        <div>
          <p className="text-zinc-500">Pending</p>
          <p className="text-white">{recap.pending ?? 0}</p>
        </div>
      </div>

      {recap.lessonsLearned && recap.lessonsLearned.length > 0 && (
        <div className="mt-4 pt-3 border-t border-zinc-700">
          <h4 className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Lessons Learned</h4>
          <ul className="space-y-1">
            {recap.lessonsLearned.map((lesson, i) => (
              <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">•</span>
                {lesson}
              </li>
            ))}
          </ul>
        </div>
      )}

      {recap.avoidTomorrow && recap.avoidTomorrow.length > 0 && (
        <div className="mt-3">
          <h4 className="text-xs text-red-400 uppercase tracking-wider mb-2">Avoid Tomorrow</h4>
          <ul className="space-y-1">
            {recap.avoidTomorrow.map((item, i) => (
              <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                <span className="text-red-400 mt-0.5">✕</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
