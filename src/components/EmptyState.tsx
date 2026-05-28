import { Inbox } from 'lucide-react'

export default function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <Inbox size={28} className="text-zinc-700 mb-2" />
      <h3 className="text-sm font-medium text-zinc-500">{title}</h3>
      {description && <p className="text-xs text-zinc-600 mt-0.5 max-w-sm">{description}</p>}
    </div>
  )
}
