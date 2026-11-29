# sdk/add-mutation

Add a new API mutation to the SDK

## Usage

```bash
npm exec saf-workflow -- kickoff sdk/add-mutation --path=<path> --urlPath=<urlPath> --method=<method>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): The file path to the template file to be created (e.g., './requests/scans/execute.ts')
- `--urlPath` (required): The URL path for the API endpoint (e.g., '/scans/{id}/execute')
- `--method` (required): The HTTP method in lowercase (e.g., 'post', 'put', 'delete')
- `--upload`: Mutation sends a file via FormData (e.g. multipart upload)
- `--download`: Mutation returns binary (e.g. blob/arrayBuffer from fetch)
- `--prompt`: What the mutation should actually do, e.g. 'execute a scan and return its id'. Passed to the agent implementing it.

## Steps

1. copy
2. update: templateFile
3. Update **undefined.fake.ts** to implement the fake handler f…
4. npm run typecheck
5. npm run test
