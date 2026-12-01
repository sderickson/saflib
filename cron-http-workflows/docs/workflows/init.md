# cron/init

Ensure the product cron package exists (http/monolith cron wiring ships with product/init)

## Usage

```bash
npm exec saf-workflow -- kickoff cron/init
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--parent`: Optional path to the product root (default: cwd). Ensures service/cron exists and weaves cron into http + monolith.

## Steps

1. copy
2. cd
3. npm install
