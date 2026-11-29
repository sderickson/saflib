[**@saflib/new-workflows-cli**](../index.md)

---

# index

## Interfaces

| Interface                                        | Description                                                          |
| ------------------------------------------------ | -------------------------------------------------------------------- |
| [WorkflowPackage](interfaces/WorkflowPackage.md) | The workflows one package defines, as its default export lists them. |

## Functions

| Function                                                      | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [loadWorkflowDefinition](functions/loadWorkflowDefinition.md) | Shared by the CLI and HTTP: a bare id looks up the in-memory registry; a `./`-prefixed or `.ts`-suffixed path dynamic-imports a code workflow file's default export; a `.json`/`.yaml`/`.yml` path is a config-defined workflow (a saved plan) — no TypeScript required. The path forms are what make dogfooding a new workflow (code or config) possible without a registry-scaffolding tool, and what let a saved plan run the same way a registered workflow does. |
| [parseNamedArgs](functions/parseNamedArgs.md)                 | Turns named CLI flags (`--name=foo`, `--upload`, `--no-verbose`) into a workflow's input object, coercing by the declared `inputSchema` type and filling in defaults. The one generic utility every arg-taking command (`kickoff`, `dry-run`, `run-scripts`) reuses — workflows don't write their own parsers.                                                                                                                                                        |
| [runAdvanceLoop](functions/runAdvanceLoop.md)                 | The loop `advanceRun` intentionally doesn't own: keep calling it as long as each step succeeds on its own, stopping the moment a step needs an agent turn from `print` mode, a human action, errors, or the run finishes. `dry`/`script` mode runs never produce `awaiting_*`, so this naturally runs them to completion in one call.                                                                                                                                 |
| [runNewWorkflowCli](functions/runNewWorkflowCli.md)           | Runs the `saf-workflow` CLI (kick off, advance and inspect runs) over the given workflow packages, with a connected db key. This package's `bin/` supplies saflib's registry.                                                                                                                                                                                                                                                                                         |
