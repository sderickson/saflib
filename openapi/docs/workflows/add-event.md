# openapi/add-event

Add a new event to an existing OpenAPI specification package

## Usage

```bash
npm exec saf-workflow -- kickoff openapi/add-event --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): The path for the event (e.g., 'product_view' or 'cart_add')
- `--prompt`: What the event should actually track, e.g. 'user views a product detail page'. Passed to the agent implementing it.

## Steps

1. copy
2. update: event
3. npm run generate
4. npm exec tsc -- --noEmit
