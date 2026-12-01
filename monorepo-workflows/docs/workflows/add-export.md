# monorepo/add-export

Add new exports (functions, classes, interfaces) to packages

## Usage

```bash
npm exec saf-workflow -- kickoff monorepo/add-export --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Path of the new export module (e.g., './lib/myFunction.ts' or './http/headers.ts')
- `--prompt`: What the export should actually do, e.g. 'parse a kebab-case package name into its parts'. Passed to the agent implementing it.

## Steps

1. copy
2. transform-file
3. update: export
4. update: test
5. npm run test
6. npm exec saf-docs generate
