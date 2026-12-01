# service/add-store

Add an ObjectStore property to a service-common package's context.

## Usage

```bash
npm exec saf-workflow -- kickoff service/add-store --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): camelCase property name for the store (e.g. 'recipesFileContainer')
- `--prompt`: What the store should actually be for, e.g. 'store uploaded recipe photos'. Passed to the agent implementing it.

## Steps

1. copy
2. npm install @saflib/object-store
3. update: context
4. Update the service's http.ts (in the adjacent http package) …
5. npm run test
