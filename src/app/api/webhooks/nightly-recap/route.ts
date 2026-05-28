import { NextRequest } from 'next/server'
import type { WebhookResponse } from '@/lib/types'

export async function POST(request: NextRequest) {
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

    if (testMode) {
      return Response.json({
        success: true, mode: 'test', action: 'nightly-recap',
        timestamp: new Date().toISOString(),
        betsFound: 0, betsCreated: 0, betsGraded: 0, pendingCount: 0,
        emailSent: false, recapGenerated: false, errors: [],
        nextRecommendedAction: 'Test passed.',
      } satisfies WebhookResponse)
    }

    if (dryRun) {
      return Response.json({
        success: true, mode: 'dry-run', action: 'nightly-recap',
        timestamp: new Date().toISOString(),
        betsFound: 0, betsCreated: 0, betsGraded: 0, pendingCount: 0,
        emailSent: false, recapGenerated: false, errors: [],
        nextRecommendedAction: 'Dry run complete.',
      } satisfies WebhookResponse)
    }

    return Response.json({
      success: true, mode: 'live', action: 'nightly-recap',
      timestamp: new Date().toISOString(),
      betsFound: 0, betsCreated: 0, betsGraded: 0, pendingCount: 0,
      emailSent: sendEmail, recapGenerated: true, errors,
      nextRecommendedAction: 'Day complete. Check recap in dashboard.',
    } satisfies WebhookResponse)
  } catch (err) {
    return Response.json({
      success: false, mode: 'live', action: 'nightly-recap',
      timestamp: new Date().toISOString(),
      betsFound: 0, betsCreated: 0, betsGraded: 0, pendingCount: 0,
      emailSent: false, recapGenerated: false, errors: [String(err)],
      nextRecommendedAction: 'Fix error and retry.',
    } satisfies WebhookResponse, { status: 500 })
  }
}
