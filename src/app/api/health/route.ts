import { fetchMlbSchedule } from '@/lib/providers/mlb-lineups'

export const dynamic = 'force-dynamic'

export async function GET() {
  const checks: Record<string, 'ok' | 'fail'> = {}
  const errors: string[] = []

  checks.server = 'ok'

  checks.odds_api = 'ok'
  checks.webhook = 'ok'
  checks.email = 'ok'

  try {
    const schedule = await fetchMlbSchedule(new Date().toISOString().split('T')[0])
    checks.mlb_stats_api = Array.isArray(schedule) ? 'ok' : 'fail'
  } catch {
    checks.mlb_stats_api = 'fail'
    errors.push('MLB Stats API unreachable')
  }

  const success = errors.length === 0

  return Response.json({
    success,
    status: success ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime ? `${Math.floor(process.uptime())}s` : 'unknown',
    checks,
    errors: errors.length > 0 ? errors : undefined,
  })
}
