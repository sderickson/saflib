# express/init

Scaffold an offshoot Express http package and mount its barrel router in the composition root

## Usage

```bash
npm exec saf-workflow -- kickoff express/init --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): Kebab-case offshoot name (e.g. 'dossier'). Creates {product}/{name}/http and mounts its router in the composition root (service/monolith).

## Steps

1. copy
2. copy
3. transform-file
4. cd
5. npm install
6. npm run typecheck
