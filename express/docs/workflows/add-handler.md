# express/add-handler

Add a route handler, group router, slim test, and routers.ts mount. Run openapi/route and saf-specs generate first.

## Usage

```bash
npm exec saf-workflow -- kickoff express/add-handler --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Path of the new handler (e.g. './handlers/example-subpath/example-handler.ts')
- `--upload`: Include file upload handling (multipart); shunt file data to a container in the store
- `--download`: Return binary response (e.g. stream/send file from store or generated content)
- `--prompt`: What the handler should actually do, e.g. 'list todos ordered by most-recently-updated'. Passed to the agent implementing it.

## Steps

1. cd ../common
2. call-workflow
3. cd .
4. copy
5. update: handler
6. update
7. npm run typecheck
8. npm run test
