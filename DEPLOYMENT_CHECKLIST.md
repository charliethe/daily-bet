# Deployment Checklist

## Pre-Deployment

- [ ] `npm run build` passes without errors
- [ ] All TypeScript errors resolved
- [ ] API keys configured in .env.local

## Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add all environment variables from `.env.example`
4. Deploy
5. Set `NEXT_PUBLIC_APP_URL` to your Vercel domain

## Supabase

1. Create a Supabase project
2. Run `supabase/schema.sql` in the SQL editor
3. Copy URL, anon key, and service role key to Vercel env vars

## Make.com

- See `MAKE_AUTOMATION_SETUP.md`

## Post-Deployment

- [ ] Visit `/api/automation/config` to verify provider status
- [ ] Run test webhook: POST `/api/webhooks/morning-scan` with `{"testMode":true}`
- [ ] Run dry-run webhook: POST `/api/webhooks/morning-scan` with `{"dryRun":true}`
- [ ] Scan a real day with The Odds API key
- [ ] Grade a completed game
- [ ] Generate a recap
