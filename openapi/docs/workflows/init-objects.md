# openapi/init-objects

## Source

[init-objects.ts](https://github.com/sderickson/saflib/blob/main/openapi/workflows/init-objects.ts)

## Usage

```bash
npm exec saf-workflow kickoff openapi/init-objects <name> <path>
```

To run this workflow automatically, tell the agent to:

1. Navigate to the target package
2. Run this command
3. Follow the instructions until done

## Checklist

When run, the workflow will:

- Upsert 5 templates.
- Replace the example schema in my-product/service/objects/schemas with the package's real ones (one file per schema, each with a description), list each in openapi.yaml, and fill in the "description" in package.json.
- Change working directory to my-product/service/objects
- Run `npm install`
- Run `npm run generate`
- Change working directory to ../../..
- Run `npm exec saf-imports tsconfig generate -- --write`
- Change working directory to my-product/service/objects
- Run `npm run typecheck`

## Help Docs

```bash
Usage: npm exec saf-workflow kickoff openapi/init-objects <name> <path>

Create an objects package: shared OpenAPI schemas (no paths) with generated
   types, for shapes the DB stores and the API returns.

Arguments:
  name        Package name, including scope (e.g. @your-org/ops-objects)
              Example: "@example-org/billing-objects"
  path        Relative path from the monorepo root for the package directory (e.g. my-product/service/objects or saflib/ops/ops-objects)
              Example: "my-product/service/objects"

```
