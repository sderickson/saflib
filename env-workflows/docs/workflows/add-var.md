# env/add-var

Add a new environment variable to the schema and generate the corresponding TypeScript types

## Usage

```bash
npm exec saf-workflow -- kickoff env/add-var --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): The name of the environment variable (in all upper case, e.g., 'API_KEY' or 'DATABASE_URL')
- `--prompt`: What this variable is for, e.g. 'the API key for the Stripe integration'. Passed to the agent implementing it.

## Steps

1. copy
2. update: schema
3. npm install @saflib/env
4. npm exec saf-env -- generate --refresh-combined
