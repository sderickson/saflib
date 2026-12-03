# jobs/init

Ensure the product jobs package exists (http/monolith jobs wiring ships with product/init)

## Usage

```bash
npm exec saf-workflow -- kickoff jobs/init
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--parent`: Optional path to the product root (default: cwd). Ensures service/jobs exists and weaves jobs into http + monolith.

## Steps

1. copy
2. cd
3. npm install
4. Verify jobs weave:
   - Monolith boot order: cron (makeCr…
