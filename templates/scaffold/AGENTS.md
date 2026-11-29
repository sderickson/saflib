# Working in this repo

A SAF product: TypeScript packages in npm workspaces, with the SAF framework in
`saflib/`. Each package's docs are in its `docs/` folder (`docs/ref` is
generated from doc comments; don't edit it by hand).

## Use workflows for standard changes

Most changes have a workflow that writes the code the standard way and walks
through the rest (tests, docs, wiring). Before adding a package, page, query,
route, handler, job, export, schema change or env var, find the one that fits:

```bash
npm exec saf-workflow list                                # add -- --details for arguments
npm exec saf-workflow -- kickoff <workflow> --arg=value   # from the package it changes
npm exec saf-workflow next                                # after each step
```

Use one even in the middle of a bigger task: it's the quickest way to get the
conventions right.

## Before calling work done

```bash
npm run typecheck
npm exec saf-imports boundaries
npm exec -- saf-analyze-package --since main
```

Fix what the last one reports: reference docs behind the code (run
`npm exec saf-docs generate` in the package), missing doc comments, layer
violations, and exports nothing else uses.
