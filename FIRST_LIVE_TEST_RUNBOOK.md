# First Live Test Runbook

## Prerequisites
- [ ] Deployed to Vercel
- [ ] All env vars configured in Vercel
- [ ] Supabase schema applied
- [ ] Make.com webhooks created (or use curl)

## Step 1: Verify Deployment
```bash
curl https://your-domain.vercel.app/api/automation/config
```
Expected: JSON with provider status (mostly "missing" is OK for now)

## Step 2: Test Webhooks
```bash
curl -X POST https://your-domain.vercel.app/api/webhooks/morning-scan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SECRET" \
  -d '{"testMode": true}'
```
Expected: `{"success": true, "mode": "test", ...}`

## Step 3: Dry Run Scan
```bash
curl -X POST https://your-domain.vercel.app/api/webhooks/morning-scan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SECRET" \
  -d '{"date": "2026-05-28", "dryRun": true}'
```
Expected: `{"success": true, "mode": "dry-run", ...}`

## Step 4: Live Morning Scan
Add ODDS_API_KEY to Vercel, then:
```bash
curl -X POST https://your-domain.vercel.app/api/scans/run \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-05-28", "sport": "baseball_mlb"}'
```

## Step 5: Review and Place Bets
Check the dashboard at `/todays-card`

## Step 6: Grade After Games
After MLB games finish:
```bash
curl -X POST https://your-domain.vercel.app/api/results/grade \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-05-28", "sport": "baseball_mlb", "bets": [...]}'
```

## Step 7: Generate Recap
```bash
curl -X POST https://your-domain.vercel.app/api/recaps/generate \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-05-28", "bets": [...]}'
```

## Step 8: Full Automation
Enable Make.com scenarios to run Steps 4-7 automatically.
