# drizzle/update-schema

Update a drizzle/sqlite3 schema.

## Usage

```bash
npm exec saf-workflow -- kickoff drizzle/update-schema --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): The path to the schema file to update (e.g. './schemas/example.ts')
- `--file`: Include file metadata columns (blob_name, file_original_name, mimetype, size, etc.)
- `--ignorePlural`: Ignore the plural check for the schema name
- `--prompt`: What the schema should actually look like, e.g. 'a todos table with title, completed, and due date'. Passed to the agent implementing it.

## Steps

1. copy
2. copy
3. update: schema
4. npm run typecheck
5. npm run generate
6. npm test -- no-fk-cascades
