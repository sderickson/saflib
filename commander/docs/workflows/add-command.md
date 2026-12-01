# commander/add-command

Create a new CLI command and add it to an existing Commander.js CLI

## Usage

```bash
npm exec saf-workflow -- kickoff commander/add-command --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Relative path to the new command file, e.g. ./bin/cli-name/command-name.ts
- `--prompt`: What the command should actually do, e.g. 'list all pending jobs'. Passed to the agent implementing it.

## Steps

1. copy
2. update: command
3. Test the command was added correctly by running:
   npm e…
4. npm install @saflib/docs --save-dev
5. npm exec saf-docs generate
