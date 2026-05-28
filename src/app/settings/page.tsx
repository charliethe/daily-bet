'use client'

import { useState, useEffect } from 'react'
import ProviderStatusCard from '@/components/ProviderStatusCard'

const PROVIDER_KEYS: { name: string; key: string }[] = [
  { name: 'Supabase', key: 'supabase' },
  { name: 'Resend / Email', key: 'email' },
  { name: 'The Odds API', key: 'odds' },
  { name: 'MLB Stats API', key: 'mlbStats' },
  { name: 'OpenWeather', key: 'openWeather' },
  { name: 'Make.com Webhooks', key: 'webhook' },
]

export default function SettingsPage() {
  const [emailRecipient, setEmailRecipient] = useState('')
  const [saved, setSaved] = useState(false)
  const [providers, setProviders] = useState<{ name: string; status: 'configured' | 'missing'; key: string }[]>([])
  const [configLoading, setConfigLoading] = useState(true)

  useEffect(() => {
    fetch('/api/automation/config')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          const c = data.config
          const mapped = PROVIDER_KEYS.map((p) => {
            let configured = false
            if (p.key === 'supabase') configured = c.supabase?.url !== 'missing'
            else if (p.key === 'email') configured = c.email?.provider !== 'none'
            else if (p.key === 'odds') configured = c.odds?.apiKey === 'configured'
            else if (p.key === 'mlbStats') configured = c.mlbStats?.available === true
            else if (p.key === 'openWeather') configured = c.openWeather?.apiKey !== 'missing'
            else if (p.key === 'webhook') configured = c.webhookSecret === 'configured'
            return { ...p, status: configured ? 'configured' as const : 'missing' as const }
          })
          setProviders(mapped)
        }
      })
      .catch(() => {})
      .finally(() => setConfigLoading(false))
  }, [])

  if (!configLoading && providers.length === 0) {
    setProviders(PROVIDER_KEYS.map((p) => ({ ...p, status: 'missing' as const })))
    setConfigLoading(false)
  }

  const getEnvDisplay = () => {
    const odds = providers.find((p) => p.key === 'odds')?.status === 'configured'
    const webhook = providers.find((p) => p.key === 'webhook')?.status === 'configured'
    const email = providers.find((p) => p.key === 'email')?.status === 'configured'
    const supabase = providers.find((p) => p.key === 'supabase')?.status === 'configured'
    const weather = providers.find((p) => p.key === 'openWeather')?.status === 'configured'
    return [
      { name: 'ODDS_API_KEY', status: odds },
      { name: 'MAKE_WEBHOOK_SECRET', status: webhook },
      { name: 'RESEND_API_KEY', status: email },
      { name: 'SUPABASE_URL / SUPABASE_ANON_KEY', status: supabase },
      { name: 'OPENWEATHER_API_KEY', status: weather },
    ]
  }

  const handleSave = () => {
    const settings = { emailRecipient }
    localStorage.setItem('betting-control-room-settings', JSON.stringify(settings))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  useEffect(() => {
    const savedSettings = localStorage.getItem('betting-control-room-settings')
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        if (parsed.emailRecipient) setEmailRecipient(parsed.emailRecipient)
      } catch {}
    }
  }, [])

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-white mb-6">Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <ProviderStatusCard
          providers={providers.length > 0 ? providers : PROVIDER_KEYS.map((p) => ({ ...p, status: 'missing' as const }))}
        />

        <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4">
          <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Email Recipient</h3>
          <input
            type="email"
            value={emailRecipient}
            onChange={(e) => setEmailRecipient(e.target.value)}
            placeholder="your-email@example.com"
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-emerald-500 mb-3"
          />
          <p className="text-xs text-zinc-500 mb-4">
            Morning cards and nightly recaps will be sent to this address.
            Configure RESEND_API_KEY in Vercel for email to work.
          </p>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm transition-colors"
          >
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>
      </div>

      <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4">
        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Environment Variables</h3>
        <div className="mb-3 text-xs text-zinc-500">
          Configure these in your Vercel project dashboard or .env.local file.
        </div>
        <div className="space-y-3 text-sm">
          {getEnvDisplay().map((env) => (
            <div key={env.name} className="flex items-center justify-between">
              <span className="text-zinc-400">{env.name}</span>
              <span className={env.status ? 'text-emerald-400' : 'text-red-400'}>
                {env.status ? 'Configured' : 'Not set'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
