# jobs/add-job

Add a trigger-map edge (and optional cron: key) to the product jobs offshoot

## Usage

```bash
npm exec saf-workflow -- kickoff jobs/add-job --callerOperationId=<callerOperationId> --targetOperationId=<targetOperationId>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--callerOperationId` (required): OpenAPI operation_id allowed to enqueue the new background target (trigger-map key)
- `--targetOperationId` (required): Background operation_id the caller may enqueue (must exist in spec with background tag)
- `--cronJobName`: Optional cron job name when adding a cron: trigger key (omit for HTTP-only edges)
- `--prompt`: What the background operation should actually do, e.g. 'resize the uploaded image and store thumbnails'. Passed to the agent implementing it.

## Steps

1. copy: trigger-map
2. Add trigger-map entries in undefined/jobs.ts:
   - HTTP e…
3. update: jobs
4. cd
5. npm run typecheck
