interface ProviderStatus {
  name: string
  status: 'configured' | 'missing'
  key: string
}

export default function ProviderStatusCard({ providers }: { providers: ProviderStatus[] }) {
  return (
    <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4">
      <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Provider Status</h3>
      <div className="space-y-2">
        {providers.map((provider) => (
          <div key={provider.name} className="flex items-center justify-between">
            <span className="text-sm text-white">{provider.name}</span>
            <div className="flex items-center gap-2">
              <span className={`text-xs ${provider.status === 'configured' ? 'text-green-400' : 'text-red-400'}`}>
                {provider.status === 'configured' ? 'Connected' : 'Not configured'}
              </span>
              <div className={`w-2 h-2 rounded-full ${provider.status === 'configured' ? 'bg-green-500' : 'bg-red-500'}`} />
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-zinc-500 mt-3">Configure providers in your .env file</p>
    </div>
  )
}
