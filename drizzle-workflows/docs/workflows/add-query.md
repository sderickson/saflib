# drizzle/add-query

Add a new query to a database built off the drizzle-sqlite3 package.

## Usage

```bash
npm exec saf-workflow -- kickoff drizzle/add-query --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Path of the new query (e.g. './queries/contacts/get-by-id.ts')
- `--prompt`: What the query should actually do, e.g. 'list all users ordered by name'. Passed to the agent implementing it.

## Steps

1. copy
2. update: query
3. npm run typecheck
4. update: test
5. npm run typecheck
6. npm run test
