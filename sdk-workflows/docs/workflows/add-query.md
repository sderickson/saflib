# sdk/add-query

Add a new API query to the SDK

## Usage

```bash
npm exec saf-workflow -- kickoff sdk/add-query --path=<path> --urlPath=<urlPath> --method=<method>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): The file path to the template file to be created (e.g., './requests/secrets/list.ts')
- `--urlPath` (required): The URL path for the API endpoint (e.g., '/secrets' or '/secrets/{id}')
- `--method` (required): The HTTP method in lowercase (e.g., 'get', 'post', 'put', 'delete')
- `--prompt`: What the query should actually do, e.g. 'list all secrets ordered by name'. Passed to the agent implementing it.

## Steps

1. copy
2. update: templateFile
3. Update **undefined.fake.ts** to implement the fake handler f…
4. npm run typecheck
5. npm run test
