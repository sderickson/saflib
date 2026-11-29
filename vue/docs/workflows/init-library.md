# vue/init-library

## Source

[init-library.ts](https://github.com/sderickson/saflib/blob/main/vue/workflows/init-library.ts)

## Usage

```bash
npm exec saf-workflow kickoff vue/init-library <name> <path>
```

To run this workflow automatically, tell the agent to:

1. Navigate to the target package
2. Run this command
3. Follow the instructions until done

## Checklist

When run, the workflow will:

- Upsert 8 templates.
- Fill in the "description" in my-product/clients/jobs-vue/package.json, and add dependencies the library will need (its spec or SDK package, @tanstack/vue-query, vue-router).
- How a SAF Vue library is laid out (keep to it as you add to @example-org/jobs-vue):
- Change working directory to my-product/clients/jobs-vue
- Run `npm install`
- Change working directory to ../../..
- Run `npm exec saf-imports tsconfig generate -- --write`
- Change working directory to my-product/clients/jobs-vue
- Run `npm run typecheck`

## Help Docs

```bash
Usage: npm exec saf-workflow kickoff vue/init-library <name> <path>

Create a Vue library package (pages and components other apps import): glob
   exports, internal/, i18n and a strings aggregate, icons, an overview.

Arguments:
  name        Package name, including scope (e.g. @your-org/jobs-vue)
              Example: "@example-org/jobs-vue"
  path        Relative path from the monorepo root for the package directory (e.g. my-product/clients/jobs-vue or saflib/jobs/jobs-vue)
              Example: "my-product/clients/jobs-vue"

```
