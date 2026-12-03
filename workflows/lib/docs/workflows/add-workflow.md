# workflows/add-workflow

Create a new workflow in this *-workflows package and register it. Run from the package.

## Usage

```bash
npm exec saf-workflow -- kickoff workflows/add-workflow --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): The new workflow's id, namespace/target-name (e.g. 'vue/add-view')
- `--prompt`: What the new workflow should do. Passed to the agent implementing it.

## Steps

1. copy
2. update: workflow
3. update: test
4. Make sure undefined's default export is in saflib's shared r…
5. npm run typecheck
6. npm run test
