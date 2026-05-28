import { NextRequest } from 'next/server'
import type { Bet, LearnedRule } from '@/lib/types'
import { analyzePerformance } from '@/lib/ai/engine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { bets } = body

    if (!bets || !Array.isArray(bets)) {
      return Response.json({ success: false, error: 'bets array is required' }, { status: 400 })
    }

    const typedBets: Bet[] = bets
    const settled = typedBets.filter((b) => b.status === 'WIN' || b.status === 'LOSS')

    if (settled.length < 10) {
      return Response.json({
        success: true,
        hasRecommendations: false,
        message: `Only ${settled.length} settled bets. Minimum 10 required for recommendations.`,
        recommendations: [],
        modelConfidence: 0,
      })
    }

    const analysis = analyzePerformance(typedBets)

    return Response.json({
      success: true,
      hasRecommendations: true,
      message: `Analysis based on ${settled.length} settled bets`,
      trends: analysis.trends,
      warnings: analysis.warnings,
      strengths: analysis.strengths,
      recommendations: analysis.topRules.map((r: LearnedRule) => ({
        rule: r.rule,
        category: r.category,
        confidence: r.confidence,
        sampleSize: r.sampleSize,
        type: r.type,
      })),
      modelConfidence: analysis.modelConfidence,
    })
  } catch (err) {
    return Response.json({ success: false, error: String(err) }, { status: 500 })
  }
}
