# commander/add-cli

Create a new CLI with Commander.js, accessible through npm exec

## Usage

```bash
npm exec saf-workflow -- kickoff commander/add-cli --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): The name of the cli to create (e.g., 'build' or 'deploy')
- `--prompt`: What the CLI should actually do, e.g. 'deploy the current product to staging'. Passed to the agent implementing it.

## Steps

1. copy
2. update: index
3. command
4. prompt
5. npm install @saflib/commander
6. Run the command `npm exec undefined` to verify that the cli …
