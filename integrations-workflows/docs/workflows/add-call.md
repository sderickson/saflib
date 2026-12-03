# integrations/add-call

Add a new call to an integration package with implementation, mock, and bin script

## Usage

```bash
npm exec saf-workflow -- kickoff integrations/add-call --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Path of the new call (e.g., './calls/parse-file.ts')
- `--prompt`: What the call should actually do, e.g. 'fetch the customer's active subscriptions'. Passed to the agent implementing it.

## Steps

1. copy
2. update: call
3. update: bin
4. transform-file
5. npm run typecheck
6. npm run test
