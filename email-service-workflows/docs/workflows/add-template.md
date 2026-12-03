# email/add-template

Add email template infrastructure and templates to a project.

## Usage

```bash
npm exec saf-workflow -- kickoff email/add-template --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--path` (required): Path of the new email template (e.g. './emails/weekly-report.ts')
- `--prompt`: What the email should actually say/do, e.g. 'notify the user their export finished'. Passed to the agent implementing it.

## Steps

1. copy
2. update: template
