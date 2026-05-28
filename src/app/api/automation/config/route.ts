export async function GET() {
  const config = {
    webhookSecret: process.env.MAKE_WEBHOOK_SECRET ? 'configured' : 'missing',
    email: {
      provider: process.env.RESEND_API_KEY ? 'resend' : process.env.SENDGRID_API_KEY ? 'sendgrid' : 'none',
      from: process.env.BETTING_EMAIL_FROM ? 'configured' : 'missing',
      to: process.env.BETTING_EMAIL_TO ? 'configured' : 'missing',
    },
    supabase: {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'configured' : 'missing',
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'configured' : 'missing',
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'configured' : 'missing',
    },
    odds: {
      apiKey: process.env.ODDS_API_KEY ? 'configured' : 'missing',
    },
    openWeather: {
      apiKey: process.env.OPENWEATHER_API_KEY ? 'configured' : 'missing',
    },
    mlbStats: {
      available: true,
      note: 'MLB Stats API is public, no key required',
    },
  }

  return Response.json({ success: true, config })
}
