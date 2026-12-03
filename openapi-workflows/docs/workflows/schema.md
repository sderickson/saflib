# openapi/schema

Work on an OpenAPI schema

## Usage

```bash
npm exec saf-workflow -- kickoff openapi/schema --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): The name of the schema (e.g., 'user' or 'product')
- `--prompt`: What the schema should actually contain, e.g. 'a recipe with a title, ingredients list, and steps'. Passed to the agent implementing it.

## Steps

1. copy
2. update: schema
3. npm run generate
4. npm exec tsc -- --noEmit
