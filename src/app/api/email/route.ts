import { NextRequest } from 'next/server'
import { sendEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { to, subject, html, type } = body

    if (!to || !subject || !html) {
      return Response.json({ success: false, error: 'Missing required fields: to, subject, html' }, { status: 400 })
    }

    const result = await sendEmail({ to, subject, html })

    if (!result.success) {
      return Response.json({ success: false, error: result.error }, { status: 500 })
    }

    return Response.json({
      success: true,
      type: type || 'custom',
      to,
      subject,
      sentAt: new Date().toISOString(),
    })
  } catch (err) {
    return Response.json({ success: false, error: String(err) }, { status: 500 })
  }
}
