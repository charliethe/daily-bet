'use client'

import { useState } from 'react'
import ProviderStatusCard from '@/components/ProviderStatusCard'
import LoadingState from '@/components/LoadingState'

export default function AutomationPage() {
  const [loading] = useState(false)

  const providers = [
    { name: 'Supabase', status: 'missing' as const, key: 'supabase' },
    { name: 'Resend / SendGrid', status: 'missing' as const, key: 'email' },
    { name: 'The Odds API', status: 'missing' as const, key: 'odds' },
    { name: 'MLB Stats API', status: 'configured' as const, key: 'mlb' },
    { name: 'OpenWeather', status: 'missing' as const, key: 'weather' },
    { name: 'Make.com Webhooks', status: 'missing' as const, key: 'webhook' },
  ]

  const scheduleSettings = {
    morningScan: '08:00',
    finalCard: '10:00',
    gradeResults: '22:00',
    nightRecap: '23:00',
    emailRecipient: '',
    enabledSports: ['baseball_mlb'],
  }

  if (loading) return <LoadingState message="Loading automation settings..." />

  const webhookBase = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Automation</h1>
          <p className="text-sm text-zinc-500 mt-1">Schedule scans, grading, and email automation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <ProviderStatusCard providers={providers} />

        <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4">
          <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Schedule</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white">Morning Scan</span>
              <span className="text-sm text-zinc-400">{scheduleSettings.morningScan}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-white">Final Card</span>
              <span className="text-sm text-zinc-400">{scheduleSettings.finalCard}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-white">Grade Results</span>
              <span className="text-sm text-zinc-400">{scheduleSettings.gradeResults}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-white">Nightly Recap</span>
              <span className="text-sm text-zinc-400">{scheduleSettings.nightRecap}</span>
            </div>
          </div>
          <p className="text-xs text-zinc-500 mt-4">Configure schedules via Make.com webhooks or Settings page.</p>
        </div>
      </div>

      <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4 mb-6">
        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Webhook Endpoints</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Morning Scan</span>
            <code className="text-emerald-400 text-xs bg-zinc-900 px-2 py-1 rounded">{webhookBase}/api/webhooks/morning-scan</code>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Final Card</span>
            <code className="text-emerald-400 text-xs bg-zinc-900 px-2 py-1 rounded">{webhookBase}/api/webhooks/final-card</code>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Grade Results</span>
            <code className="text-emerald-400 text-xs bg-zinc-900 px-2 py-1 rounded">{webhookBase}/api/webhooks/grade-results</code>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Nightly Recap</span>
            <code className="text-emerald-400 text-xs bg-zinc-900 px-2 py-1 rounded">{webhookBase}/api/webhooks/nightly-recap</code>
          </div>
        </div>
        <p className="text-xs text-zinc-500 mt-3">
          All webhooks require <code className="text-emerald-400">Authorization: Bearer MAKE_WEBHOOK_SECRET</code> header.
          Supports <code className="text-emerald-400">testMode</code> and <code className="text-emerald-400">dryRun</code> flags.
        </p>
      </div>

      <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4 mb-6">
        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Monitoring</h3>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Health Endpoint</span>
            <code className="text-emerald-400 text-xs bg-zinc-900 px-2 py-1 rounded">https://betting-control-room.vercel.app/api/health</code>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Heartbeat (local)</span>
            <span className="text-emerald-400 text-xs bg-zinc-900 px-2 py-1 rounded">Every 5 min · Windows Task Scheduler</span>
          </div>
          <p className="text-xs text-zinc-500 mt-2">
            To set up UptimeRobot: register at uptimerobot.com → Add New Monitor → HTTP(s) → paste health endpoint → 5 min interval → email/Slack alert on down.
          </p>
        </div>
      </div>

      <div className="bg-zinc-800 rounded-lg border border-zinc-700 p-4">
        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Live Test Day Checklist</h3>
        <div className="space-y-2">
          {[
            'Configure all API keys in .env',
            'Deploy to Vercel',
            'Set up Supabase and run schema',
            'Configure Make.com webhooks',
            'Test morning scan webhook (testMode: true)',
            'Run dry-run morning scan (dryRun: true)',
            'Run live morning scan',
            'Review today\'s card',
            'Test grade-results webhook',
            'Run live grading after games end',
            'Test nightly recap webhook',
            'Review recap and analytics',
          ].map((item, i) => (
            <label key={i} className="flex items-center gap-3 text-sm text-zinc-300 cursor-pointer">
              <input type="checkbox" className="rounded border-zinc-600 bg-zinc-700 accent-emerald-500" />
              {item}
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}
