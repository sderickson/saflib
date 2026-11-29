# integrations/init

Initialize a third-party integration from the base stub and weave configure into service dependencies

## Usage

```bash
npm exec saf-workflow -- kickoff integrations/init
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path`: Path of the new integration from the monorepo root, e.g. 'power-up/service/integrations/mercury'.
- `--name`: Legacy kebab-case name when cwd is already the product root (after `cd <product>`).

## Steps

1. copy
2. copy
3. cd
4. touch .env
5. Install the SDK package for the **undefined** integration an…
6. npm exec saf-env generate
7. npm install
8. update: client
9. update: callsPing
10. npm run typecheck
11. npm run test
