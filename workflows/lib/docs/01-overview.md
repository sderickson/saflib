# Overview

`@saflib/workflows` is SAF's workflow engine: TypeScript-defined routines that copy templates, run commands, and prompt an agent for edits, one step at a time. Run state lives in SQLite ([`@saflib/workflows-db`](../../db/docs/investigating-runs.md)), so a run can be stopped, inspected and resumed. The `saf-workflow` CLI (`@saflib/workflows-cli`) and the dev site both run the same workflows.

## Running workflows

From the package a workflow changes:

```bash
npm exec saf-workflow list                     # this package's workflows (--all for every one)
npm exec saf-workflow -- list --details        # with each workflow's arguments
npm exec saf-workflow -- kickoff <id> --name=value …
npm exec saf-workflow next                     # after finishing each step
npm exec saf-workflow status                   # where the current run is
npm exec saf-workflow goto                     # list steps; `goto 2/4` jumps to one
```

Arguments are named (`--path=./queries/contacts/get-by-id.ts`). `kickoff` records the run in `.saf-workflow-run.json` in the current directory, which `next`, `status` and `goto` read. Each step's work is staged as a checkpoint, the run makes one commit of the tree when it finishes, and retrying a failed step discards uncommitted changes. Changes already uncommitted at `kickoff` are the exception: it lists them and the run leaves them alone, keeping them out of its checkpoints and commit (unstaging any you'd staged) and not reverting them on retry. `--allow-dirty` includes them instead. A step that edits one of those files leaves that edit uncommitted too. Run it on a branch. The commit's subject is the workflow and what it's building, plus the prompt's first line when that fits. Then, in a repo with a `verify` script, it runs `npm run verify` on that commit. If verify fails, the run stops with its report: fix what it found and call `next`, which folds the fixes into the run's commit and verifies again. The run is done once verify passes (`SAF_WORKFLOW_VERIFY=0` skips it).

By default a run prints each prompt and waits for you (or your agent) to do the work and call `next`. `kickoff -r claude` (or `cursor`) has the CLI drive an agent itself.

To check a workflow without doing real work:

| Command              | What it does                                                            |
| -------------------- | ----------------------------------------------------------------------- |
| `dry-run <id> …`     | Walks every step with no file writes, commands or prompts               |
| `run-scripts <id> …` | Runs only the mechanical steps (copies, commands), skipping prompts     |
| `preview <id> …`     | Lists the files the copy and transform steps would add or change        |
| `validate <id> …`    | Fails on template, workflow-area or path errors in the mechanical steps |

`prune` deletes old finished runs' logs; the dev site does it daily.

## Authoring a workflow

Workflows live in `*-workflows` packages (`vue-workflows`, `openapi-workflows`, …), each a flat folder of workflow files whose `index.ts` default-exports them. The shared registry, `workflows/cli/registry.ts`, lists every package's default export; that's what `saf-workflow` and the dev site serve. `list` treats `@saflib/vue-workflows` as belonging to `@saflib/vue`, so a library's workflows show up when you're in the library.

Start with [workflows/add-workflow](../../../workflows-workflows/docs/workflows/add-workflow.md): run it from the `*-workflows` package, and it writes the workflow file, a test, and the `index.ts` entry.

A workflow is `defineWorkflow({ id, description, inputSchema, context, steps })`. `context` turns the input (and the cwd) into the values the steps need; each step is `step(kind, runner, ({ context }) => input)`. The step runners:

| Runner                                | Does                                                                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `runCopyStep`                         | Copies templates (usually from `@saflib/templates`), replacing `__placeholders__` via `makeLineReplace(context)` and merging into existing files' `WORKFLOW AREA` blocks    |
| `runUpdateStep`                       | Has the agent fill in a copied file; waits while it still has `TODO`s                                                                                                       |
| `runPromptStep`                       | Gives the agent (or you) an instruction                                                                                                                                     |
| `runCommandStep` / `runNpmScriptStep` | Runs a command, such as `npm run typecheck`; an `npm install` runs from the outermost workspace root (the product's, when saflib is a submodule), scoped with `--workspace` |
| `runCdStep`                           | Changes the directory for later steps                                                                                                                                       |
| `runTransformFileStep`                | Rewrites a file in code, such as adding a dependency to a `package.json`                                                                                                    |
| `runCallWorkflowStep`                 | Runs another workflow as a step                                                                                                                                             |

Pass `{ expectedFiles }` to a step that changes files its copies didn't write; anything else a step changes is flagged on the run. `stepSkipIf` makes a step conditional. Test a workflow by creating a run in `script` mode against a temp directory and asserting on what the copy steps wrote (see any `*-workflows` package's tests).

For one-off work, workflows can also be written as YAML config instead of code: see [phase workflows](../../../processes-workflows/docs/phase-workflows.md).

Every export is described in the [reference](./ref/index.md).
