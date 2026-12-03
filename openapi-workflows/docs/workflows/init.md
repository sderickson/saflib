# openapi/init

Scaffold an offshoot OpenAPI package and its sibling test factories package

## Usage

```bash
npm exec saf-workflow -- kickoff openapi/init --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): Kebab-case offshoot name (e.g. 'dossier'). Creates {product}/{name}/spec (and {name}/test). The offshoot spec stands alone; it may reference the product spec's schemas, never the reverse.

## Steps

1. copy
2. copy
3. cd
4. npm install
5. npm run generate
