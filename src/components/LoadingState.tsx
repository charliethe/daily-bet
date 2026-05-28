export default function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-6 h-6 border-2 border-emerald-500/60 border-t-transparent rounded-full animate-spin mb-2" />
      <p className="text-xs text-zinc-500">{message}</p>
    </div>
  )
}
