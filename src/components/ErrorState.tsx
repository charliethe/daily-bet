import { AlertTriangle } from 'lucide-react'

export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <AlertTriangle size={40} className="text-red-500 mb-3" />
      <h3 className="text-lg font-medium text-red-400">Error</h3>
      <p className="text-sm text-zinc-400 mt-1 mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg text-sm transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  )
}
