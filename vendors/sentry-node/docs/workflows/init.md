# sentry/init

Wire up Sentry for Vue source maps and Node; align CI/Docker with build secrets

## Usage

```bash
npm exec saf-workflow -- kickoff sentry/init
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

None.

## Steps

1. Implement Sentry integration for this monorepo (adapt paths/…
2. Tell the operator to open and follow /Users/scotterickson/sr…
