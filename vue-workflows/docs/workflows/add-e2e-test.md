# vue/add-e2e-test

Create a new E2E test in a SAF-powered Vue SPA, using a template and renaming placeholders.

## Usage

```bash
npm exec saf-workflow -- kickoff vue/add-e2e-test --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Path of the new e2e test (e.g., './e2e/test-name.spec.ts')
- `--prompt`: What the test should actually cover, e.g. 'create a todo and confirm it appears in the list'. Passed to the agent implementing it.

## Steps

1. copy
2. update: spec
3. npm run typecheck
4. npm run test:e2e
