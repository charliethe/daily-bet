import { Inbox } from 'lucide-react'

export default function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Inbox size={40} className="text-zinc-600 mb-3" />
      <h3 className="text-lg font-medium text-zinc-400">{title}</h3>
      {description && <p className="text-sm text-zinc-600 mt-1">{description}</p>}
    </div>
  )
}
