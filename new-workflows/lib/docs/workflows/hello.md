# example/hello

Copies a template file, prompts about it, and runs a command. For dogfooding the CLI.

## Usage

```bash
npm exec saf-workflow -- kickoff example/hello --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): kebab-case name for the generated file

## Steps

1. copy
2. update: file
3. npm --version
