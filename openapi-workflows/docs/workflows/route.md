# openapi/route

Work on an OpenAPI route

## Usage

```bash
npm exec saf-workflow -- kickoff openapi/route --path=<path> --urlPath=<urlPath> --method=<method>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): The file path for the route (e.g., './routes/recipes/list.yaml')
- `--urlPath` (required): The URL path for the route (e.g., '/recipes' or '/recipes/{id}')
- `--method` (required): The HTTP method (e.g., 'get', 'post', 'put', 'delete')
- `--upload`: Include file upload (e.g. multipart) in the route
- `--download`: Route returns binary (e.g. application/octet-stream or specific type)
- `--prompt`: What the route should actually do, e.g. 'list recipes owned by the current user'. Passed to the agent implementing it.

## Steps

1. copy
2. update: route
3. transform-file
4. npm run generate
5. npm test -- no-root-response-bodies
6. npm exec tsc -- --noEmit
7. prompt
8. prompt
