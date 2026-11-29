# drizzle/init

Scaffold an offshoot db package and weave its schemas into the parent db (no second monolith)

## Usage

```bash
npm exec saf-workflow -- kickoff drizzle/init --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): Kebab-case offshoot name (e.g. 'dossier'). Creates {product}/{name}/db and weaves into the parent db package.

## Steps

1. copy
2. copy
3. transform-file
4. cd
5. npm install
6. npm run typecheck
