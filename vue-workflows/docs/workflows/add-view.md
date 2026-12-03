# vue/add-view

Create a new page, dialog, or other view in a SAF-powered Vue SPA, using a template and renaming placeholders.

## Usage

```bash
npm exec saf-workflow -- kickoff vue/add-view --path=<path> --urlPath=<urlPath>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Folder path of the new page or dialog (e.g., './pages/welcome-new-user')
- `--urlPath` (required): The URL path for the view (e.g., '/recipes/:id' or '/recipes/create')
- `--prompt`: What the view should actually render/do, e.g. 'list todos, with a form to create new ones'. Passed to the agent implementing it.

## Steps

1. copy
2. update
3. Now that the view is implemented, extract sub-components, te…
4. ## Import graph / SPA bundles

New routes appear automatical… 5. npm run test 6. npm run typecheck
