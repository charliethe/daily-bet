import { Resend } from 'resend'

const resendApiKey = process.env.RESEND_API_KEY || ''
const emailFrom = process.env.BETTING_EMAIL_FROM || ''

const resendClient = resendApiKey ? new Resend(resendApiKey) : null

interface SendEmailParams {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  if (!emailFrom) {
    return { success: false, error: 'BETTING_EMAIL_FROM not configured' }
  }

  if (!resendClient) {
    return { success: false, error: 'RESEND_API_KEY not configured' }
  }

  try {
    const result = await resendClient.emails.send({
      from: emailFrom,
      to,
      subject,
      html,
    })
    return { success: true, data: result }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}
