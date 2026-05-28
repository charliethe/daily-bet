# Make.com Automation Setup

## Webhook Endpoints

Create a Make.com webhook scenario for each endpoint:

### Morning Scan (08:00)
- **URL**: `https://your-domain.vercel.app/api/webhooks/morning-scan`
- **Method**: POST
- **Headers**: `Authorization: Bearer YOUR_MAKE_WEBHOOK_SECRET`
- **Body**: `{"date": "{{todayDate}}", "sport": "baseball_mlb"}`

### Final Card (10:00)
- **URL**: `https://your-domain.vercel.app/api/webhooks/final-card`
- **Method**: POST
- **Body**: `{"date": "{{todayDate}}"}`

### Grade Results (22:00)
- **URL**: `https://your-domain.vercel.app/api/webhooks/grade-results`
- **Method**: POST
- **Body**: `{"date": "{{todayDate}}"}`

### Nightly Recap (23:00)
- **URL**: `https://your-domain.vercel.app/api/webhooks/nightly-recap`
- **Method**: POST
- **Body**: `{"date": "{{todayDate}}", "sendEmail": true}`

## Testing

Start with `{"testMode": true}` to verify connectivity.
Then run with `{"dryRun": true}` to check logic without DB mutations.
Finally run live with neither flag.

## Test Mode Rules

- `testMode: true` = respond with success, do nothing
- `dryRun: true` = simulate but don't mutate DB
- `sendEmail: true` = only sends email when explicitly set
