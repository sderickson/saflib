# cron/add-job

Add a new cron job to the service.

## Usage

```bash
npm exec saf-workflow -- kickoff cron/add-job --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Path of the new cron job (e.g., './jobs/notifications/send-reminders.ts')
- `--prompt`: What the job should actually do, e.g. 'enqueue the weekly digest email every Monday at 9am'. Passed to the agent implementing it.

## Steps

1. copy
2. update: job
3. Add the new job to the rest of the package.

   - M…

4. update: test
5. npm run typecheck
6. npm run test
