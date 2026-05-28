'use client'

import { useState } from 'react'
import ProviderStatusCard from '@/components/ProviderStatusCard'

export default function SettingsPage() {
  const [emailRecipient, setEmailRecipient] = useState('')
  const [saved, setSaved] = useState(false)

  const providers = [
    { name: 'Supabase', status: 'missing' as const, key: 'supabase' },
    { name: 'Resend / SendGrid', status: 'missing' as const, key: 'email' },
    { name: 'The Odds API', status: 'missing' as const, key: 'odds' },
    { name: 'MLB Stats API', status: 'configured' as const, key: 'mlb' },
    { name: 'OpenWeather', status: 'missing' as const, key: 'weather' },
    { name: 'Make.com Webhooks', status: 'missing' as const, key: 'webhook' },
  ]

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-white mb-6">Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <ProviderStatusCard providers={providers} />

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
            Configure BETTING_EMAIL_TO in .env as fallback.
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
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">MAKE_WEBHOOK_SECRET</span>
            <span className="text-red-400">Not set</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">RESEND_API_KEY</span>
            <span className="text-red-400">Not set</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">ODDS_API_KEY</span>
            <span className="text-red-400">Not set</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">SUPABASE_URL</span>
            <span className="text-red-400">Not set</span>
          </div>
        </div>
        <p className="text-xs text-zinc-500 mt-3">
          Configure these in your .env.local file or Vercel environment variables.
        </p>
      </div>
    </div>
  )
}
