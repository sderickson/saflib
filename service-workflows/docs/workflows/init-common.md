# service/init-common

[deprecated] Create a shared service-common package — prefer product/init

## Usage

```bash
npm exec saf-workflow -- kickoff service/init-common --name=<name> --path=<path>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): The name of the shared service package to create (e.g., 'example-service-common')
- `--path` (required): The path to the target directory which houses all service packages.

## Steps

1. copy
2. cd
3. npm exec saf-env generate
4. npm install
5. npm test
