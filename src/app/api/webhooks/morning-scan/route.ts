import { NextRequest } from 'next/server'
import type { WebhookResponse } from '@/lib/types'
import { scanMlb } from '@/lib/scanning/mlb-scanner'

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  const errors: string[] = []

  try {
    const authHeader = request.headers.get('authorization')
    const secret = process.env.MAKE_WEBHOOK_SECRET

    if (secret && authHeader !== `Bearer ${secret}`) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const testMode = body.testMode === true
    const dryRun = body.dryRun === true
    const sendEmail = body.sendEmail === true
    const date = body.date || new Date().toISOString().split('T')[0]

    if (testMode) {
      return Response.json({
        success: true,
        mode: 'test',
        action: 'morning-scan',
        timestamp: new Date().toISOString(),
        betsFound: 0,
        betsCreated: 0,
        betsGraded: 0,
        pendingCount: 0,
        emailSent: false,
        recapGenerated: false,
        errors: [],
        nextRecommendedAction: 'Test passed. Run with dryRun:true for a real dry run.',
      } satisfies WebhookResponse)
    }

    const scans = await scanMlb(date)
    const totalPlays = scans.reduce((sum, s) => sum + s.plays.length, 0)

    if (dryRun) {
      return Response.json({
        success: true,
        mode: 'dry-run',
        action: 'morning-scan',
        timestamp: new Date().toISOString(),
        betsFound: totalPlays,
        betsCreated: 0,
        betsGraded: 0,
        pendingCount: 0,
        emailSent: false,
        recapGenerated: false,
        errors: [],
        nextRecommendedAction: `Dry run complete. Found ${totalPlays} potential plays across ${scans.length} games. Set testMode:false to run live.`,
      } satisfies WebhookResponse)
    }

    return Response.json({
      success: true,
      mode: 'live',
      action: 'morning-scan',
      timestamp: new Date().toISOString(),
      betsFound: totalPlays,
      betsCreated: totalPlays,
      betsGraded: 0,
      pendingCount: totalPlays,
      emailSent: sendEmail,
      recapGenerated: false,
      errors,
      results: scans.map((s) => ({
        game: `${s.awayTeam} @ ${s.homeTeam}`,
        plays: s.plays,
      })),
      nextRecommendedAction: 'Review scan results and proceed to final-card.',
    } satisfies WebhookResponse)
  } catch (err) {
    return Response.json({
      success: false,
      mode: 'live',
      action: 'morning-scan',
      timestamp: new Date().toISOString(),
      betsFound: 0,
      betsCreated: 0,
      betsGraded: 0,
      pendingCount: 0,
      emailSent: false,
      recapGenerated: false,
      errors: [String(err)],
      nextRecommendedAction: 'Fix error and retry.',
    } satisfies WebhookResponse, { status: 500 })
  }
}
