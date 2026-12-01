# monorepo/add-package

Creates a new TypeScript package according to monorepo best practices.

## Usage

```bash
npm exec saf-workflow -- kickoff monorepo/add-package --name=<name> --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): The desired package name, including scope (e.g., @your-org/package-name)
- `--path` (required): The RELATIVE path from monorepo root where the package directory (containing package.json) will be created (e.g., my-product/lib/my-lib or saflib/node)
- `--prompt`: What the package should actually do, e.g. 'shared date-formatting helpers'. Passed to the agent implementing it.

## Steps

1. copy
2. transform-file
3. update
4. Ensure the new package path 'undefined' is included in the "…
5. cd
6. npm install
7. cd
8. npm exec saf-imports tsconfig generate -- --write
9. cd
10. npm run typecheck
