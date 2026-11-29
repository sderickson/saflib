# sdk/init

Scaffold an offshoot SDK package

## Usage

```bash
npm exec saf-workflow -- kickoff sdk/init --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): Kebab-case offshoot name (e.g. 'dossier'). Creates {product}/{name}/sdk. SPAs depend on it directly; the product sdk never re-exports it.

## Steps

1. copy
2. cd
3. npm install
4. npm run typecheck
