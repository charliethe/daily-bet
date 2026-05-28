# Deploy & Test Guide

## Quick Start

```bash
# Install dependencies
npm install

# Copy env file and fill in your keys
cp .env.example .env.local

# Run development server
npm run dev

# Build for production
npm run build
```

## API Verification

```bash
# Check provider config status
curl https://your-domain.vercel.app/api/automation/config

# Test webhook (test mode)
curl -X POST https://your-domain.vercel.app/api/webhooks/morning-scan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SECRET" \
  -d '{"testMode": true}'

# Run a scan
curl -X POST https://your-domain.vercel.app/api/scans/run \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-05-28", "sport": "baseball_mlb"}'

# Grade results
curl -X POST https://your-domain.vercel.app/api/results/grade \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-05-28", "sport": "baseball_mlb", "bets": []}'

# Generate recap
curl -X POST https://your-domain.vercel.app/api/recaps/generate \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-05-28", "bets": []}'

# Send email
curl -X POST https://your-domain.vercel.app/api/email \
  -H "Content-Type: application/json" \
  -d '{"to": "you@example.com", "subject": "Test", "html": "<p>Hello</p>"}'
```

## Production Check

- All routes respond with JSON
- Webhooks support testMode/dryRun
- Grading never uses Math.random or fake data
- Missing data returns UNKNOWN/PENDING/PASS
- `npm run build` succeeds
