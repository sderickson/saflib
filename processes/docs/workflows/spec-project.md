# processes/spec-project

Write a product/technical specification for a project, then phase workflows.

## Usage

```bash
npm exec saf-workflow -- kickoff processes/spec-project --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): kebab-case name of project to use in folder and file names
- `--prompt`: What the project should do. The agent uses this while writing the spec.

## Steps

1. copy
2. update: spec
3. The spec in this folder is reviewed and approved. Write phas…
4. bash -c shopt -s nullglob; status=0; for f in phase-*.workfl…
