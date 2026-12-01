# openapi/init-objects

Create an objects package: shared OpenAPI schemas (no paths) with generated types, for shapes the DB stores and the API returns.

## Usage

```bash
npm exec saf-workflow -- kickoff openapi/init-objects --name=<name> --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): Package name, including scope (e.g. @your-org/ops-objects)
- `--path` (required): Relative path from the monorepo root for the package directory (e.g. my-product/service/objects or saflib/ops/ops-objects)
- `--prompt`: Which shapes it holds and who shares them.

## Steps

1. copy
2. update
3. cd
4. npm install
5. npm run generate
6. cd
7. npm exec saf-imports tsconfig generate -- --write
8. cd
9. npm run typecheck
