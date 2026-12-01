# vue/add-library-page

Add a page to a Vue library package: pages/<Name>Async.vue, and its page, loader, strings and test under internal/pages/.

## Usage

```bash
npm exec saf-workflow -- kickoff vue/add-library-page --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): Kebab-case page name (e.g. 'security-scans'); files become SecurityScansAsync.vue, SecurityScansPage.vue, ...
- `--prompt`: What the page should show and do, e.g. 'list security scans with their findings'. Passed to the agent implementing it.

## Steps

1. copy
2. update
3. update
4. update
5. prompt
6. npm run typecheck
7. npm run test
