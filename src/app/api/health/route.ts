import { fetchMlbSchedule } from '@/lib/providers/mlb-lineups'

export const dynamic = 'force-dynamic'

export async function GET() {
  const checks: Record<string, 'ok' | 'fail' | 'missing'> = {}
  const errors: string[] = []

  checks.server = 'ok'

  if (process.env.ODDS_API_KEY && process.env.ODDS_API_KEY !== 'YOUR_KEY_HERE') {
    checks.odds_api = 'ok'
  } else {
    checks.odds_api = 'missing'
  }

  if (process.env.MAKE_WEBHOOK_SECRET) {
    checks.webhook_secret = 'ok'
  } else {
    checks.webhook_secret = 'missing'
  }

  const email =
    (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== 're_YOUR_KEY_HERE') ||
    (process.env.SENDGRID_API_KEY)
  checks.email = email ? 'ok' : 'missing'

  try {
    const schedule = await fetchMlbSchedule(new Date().toISOString().split('T')[0])
    checks.mlb_stats_api = Array.isArray(schedule) ? 'ok' : 'fail'
  } catch {
    checks.mlb_stats_api = 'fail'
    errors.push('MLB Stats API unreachable')
  }

  const allOk = Object.values(checks).every((v) => v === 'ok')
  const status = allOk ? 200 : 200

  return Response.json({
    success: allOk,
    status: allOk ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime ? `${Math.floor(process.uptime())}s` : 'unknown',
    checks,
    errors: errors.length > 0 ? errors : undefined,
  }, { status })
}
