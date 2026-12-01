# sdk/add-component

Create a new component in the SDK package

## Usage

```bash
npm exec saf-workflow -- kickoff sdk/add-component --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Path of the new component (e.g., './displays/example-table' or './forms/user-form')
- `--prompt`: What the component should actually do, e.g. 'a table listing recipes with edit/delete actions'. Passed to the agent implementing it.

## Steps

1. copy
2. update: vue
3. update: test
4. npm run test
5. npm run typecheck
6. npm run typecheck
7. npm run test
