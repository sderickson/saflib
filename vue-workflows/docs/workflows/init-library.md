# vue/init-library

Create a Vue library package (pages and components other apps import): glob exports, internal/, i18n and a strings aggregate, icons, an overview.

## Usage

```bash
npm exec saf-workflow -- kickoff vue/init-library --name=<name> --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): Package name, including scope (e.g. @your-org/jobs-vue)
- `--path` (required): Relative path from the monorepo root for the package directory (e.g. my-product/clients/jobs-vue or saflib/jobs/jobs-vue)
- `--prompt`: What the library is for, e.g. 'admin pages for background jobs'.

## Steps

1. copy
2. update
3. prompt
4. cd
5. npm install
6. cd
7. npm exec saf-imports tsconfig generate -- --write
8. cd
9. npm run typecheck
