[**@saflib/workflows-spec**](../../../../index.md)

---

# Interface: components

## Properties

### headers

> **headers**: `never`

---

### parameters

> **parameters**: `never`

---

### pathItems

> **pathItems**: `never`

---

### requestBodies

> **requestBodies**: `never`

---

### responses

> **responses**: `never`

---

### schemas

> **schemas**: `object`

#### error

> **error**: `object`

##### error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### Error

> **Error**: `object`

##### Error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### Error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### freeform-agent-message-result

> **freeform-agent-message-result**: `object`

##### freeform-agent-message-result.message?

> `optional` **message?**: `string`

###### Description

Present when `status` is `error`.

##### freeform-agent-message-result.shouldContinue?

> `optional` **shouldContinue?**: `boolean`

###### Description

When `status` is `ok`, whether the agent subprocess signaled it needs another turn (same semantics as a workflow prompt step).

##### freeform-agent-message-result.status

> **status**: `"error"` \| `"ok"`

#### FreeformAgentMessageResult

> **FreeformAgentMessageResult**: `object`

##### FreeformAgentMessageResult.message?

> `optional` **message?**: `string`

###### Description

Present when `status` is `error`.

##### FreeformAgentMessageResult.shouldContinue?

> `optional` **shouldContinue?**: `boolean`

###### Description

When `status` is `ok`, whether the agent subprocess signaled it needs another turn (same semantics as a workflow prompt step).

##### FreeformAgentMessageResult.status

> **status**: `"error"` \| `"ok"`

#### plan-file

> **plan-file**: `object`

##### Description

One workflow config file inside a plan folder.

##### plan-file.name

> **name**: `string`

###### Example

```ts
add - list - users - query.yaml;
```

##### plan-file.path

> **path**: `string`

###### Description

Path usable as the `id` in POST /workflows/{id}/runs — relative to the repo root.

###### Example

```ts
test-product/plans/2026-09-15-add-list-users-query/add-list-users-query.yaml
```

#### plan-summary

> **plan-summary**: `object`

##### Description

A folder under the plans root (e.g. `test-product/plans/`) holding one or more workflow config files — a one-off plan authored outside a code-defined workflow. Folder naming convention: `<date>-<name>`.

##### plan-summary.files

> **files**: `object`[]

##### plan-summary.folder

> **folder**: `string`

###### Example

```ts
2026-09-15-add-list-users-query
```

##### plan-summary.name

> **name**: `string`

###### Description

Human name portion of the folder (after the date prefix).

###### Example

```ts
add - list - users - query;
```

#### PlanFile

> **PlanFile**: `object`

##### PlanFile.name

> **name**: `string`

###### Example

```ts
add - list - users - query.yaml;
```

##### PlanFile.path

> **path**: `string`

###### Description

Path usable as the `id` in POST /workflows/{id}/runs — relative to the repo root.

###### Example

```ts
test-product/plans/2026-09-15-add-list-users-query/add-list-users-query.yaml
```

#### PlanSummary

> **PlanSummary**: `object`

##### PlanSummary.files

> **files**: `object`[]

##### PlanSummary.folder

> **folder**: `string`

###### Example

```ts
2026-09-15-add-list-users-query
```

##### PlanSummary.name

> **name**: `string`

###### Description

Human name portion of the folder (after the date prefix).

###### Example

```ts
add - list - users - query;
```

#### step-result

> **step-result**: \{ `result?`: \{\[`key`: `string`\]: `unknown`; \}; `status`: `"success"`; \} \| \{ `errorPrompt?`: `string`; `message`: `string`; `status`: `"error"`; \} \| \{ `prompt`: `string`; `status`: `"awaiting_prompt"`; \} \| \{ `message`: `string`; `status`: `"awaiting_user"`; \} \| \{ `status`: `"done"`; \}

##### Union Members

###### Type Literal

\{ `result?`: \{\[`key`: `string`\]: `unknown`; \}; `status`: `"success"`; \}

###### result?

> `optional` **result?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### status

> **status**: `"success"`

###### Example

```ts
success
@enum {string}
```

---

###### Type Literal

\{ `errorPrompt?`: `string`; `message`: `string`; `status`: `"error"`; \}

###### errorPrompt?

> `optional` **errorPrompt?**: `string`

###### message

> **message**: `string`

###### status

> **status**: `"error"`

###### Example

```ts
error
@enum {string}
```

---

###### Type Literal

\{ `prompt`: `string`; `status`: `"awaiting_prompt"`; \}

###### prompt

> **prompt**: `string`

###### status

> **status**: `"awaiting_prompt"`

###### Example

```ts
awaiting_prompt
@enum {string}
```

---

###### Type Literal

\{ `message`: `string`; `status`: `"awaiting_user"`; \}

###### message

> **message**: `string`

###### status

> **status**: `"awaiting_user"`

###### Example

```ts
awaiting_user
@enum {string}
```

---

###### Type Literal

\{ `status`: `"done"`; \}

###### status

> **status**: `"done"`

###### Example

```ts
done
@enum {string}
```

##### Description

Result of advancing a run by one step (`POST /runs/{runId}/advance`) — the wire form of `workflows/lib`'s `StepResult`.

#### StepResult

> **StepResult**: \{ `result?`: \{\[`key`: `string`\]: `unknown`; \}; `status`: `"success"`; \} \| \{ `errorPrompt?`: `string`; `message`: `string`; `status`: `"error"`; \} \| \{ `prompt`: `string`; `status`: `"awaiting_prompt"`; \} \| \{ `message`: `string`; `status`: `"awaiting_user"`; \} \| \{ `status`: `"done"`; \}

##### Union Members

###### Type Literal

\{ `result?`: \{\[`key`: `string`\]: `unknown`; \}; `status`: `"success"`; \}

###### result?

> `optional` **result?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### status

> **status**: `"success"`

###### Example

```ts
success
@enum {string}
```

---

###### Type Literal

\{ `errorPrompt?`: `string`; `message`: `string`; `status`: `"error"`; \}

###### errorPrompt?

> `optional` **errorPrompt?**: `string`

###### message

> **message**: `string`

###### status

> **status**: `"error"`

###### Example

```ts
error
@enum {string}
```

---

###### Type Literal

\{ `prompt`: `string`; `status`: `"awaiting_prompt"`; \}

###### prompt

> **prompt**: `string`

###### status

> **status**: `"awaiting_prompt"`

###### Example

```ts
awaiting_prompt
@enum {string}
```

---

###### Type Literal

\{ `message`: `string`; `status`: `"awaiting_user"`; \}

###### message

> **message**: `string`

###### status

> **status**: `"awaiting_user"`

###### Example

```ts
awaiting_user
@enum {string}
```

---

###### Type Literal

\{ `status`: `"done"`; \}

###### status

> **status**: `"done"`

###### Example

```ts
done
@enum {string}
```

#### unexpected-change

> **unexpected-change**: `object`

##### Description

A step's commit that changed files outside its run's declared scope (the `files` of the run's prompt steps, plus files its copy steps wrote).

##### unexpected-change.commit\_hash?

> `optional` **commit\_hash?**: `string`

###### Description

The commit holding the step's changes: the run's one commit (or, for runs from before steps were staged, the step's own). Absent until the run is done.

###### Example

```ts
12cd003edb9ae8411c6990e4c84984e4b9e735d7
```

##### unexpected-change.files

> **files**: `string`[]

###### Description

Changed files outside the run's scope, relative to the repo root.

###### Example

```ts
["test-product/security/vitest.config.js"];
```

##### unexpected-change.label?

> `optional` **label?**: `string`

###### Description

The step's label, as in its commit message.

###### Example

```ts
npm run test
```

##### unexpected-change.run\_id

> **run\_id**: `string`

###### Example

```ts
0SG36FJe6m4W
```

##### unexpected-change.step\_index

> **step\_index**: `number`

###### Example

```ts
7;
```

##### unexpected-change.workflow\_ref

> **workflow\_ref**: `string`

###### Description

The run's workflow file, relative to the repo root.

###### Example

```ts
test-product/plans/2026-09-15-add-widgets/phase-2-api.workflow.yaml
```

#### UnexpectedChange

> **UnexpectedChange**: `object`

##### UnexpectedChange.commit\_hash?

> `optional` **commit\_hash?**: `string`

###### Description

The commit holding the step's changes: the run's one commit (or, for runs from before steps were staged, the step's own). Absent until the run is done.

###### Example

```ts
12cd003edb9ae8411c6990e4c84984e4b9e735d7
```

##### UnexpectedChange.files

> **files**: `string`[]

###### Description

Changed files outside the run's scope, relative to the repo root.

###### Example

```ts
["test-product/security/vitest.config.js"];
```

##### UnexpectedChange.label?

> `optional` **label?**: `string`

###### Description

The step's label, as in its commit message.

###### Example

```ts
npm run test
```

##### UnexpectedChange.run\_id

> **run\_id**: `string`

###### Example

```ts
0SG36FJe6m4W
```

##### UnexpectedChange.step\_index

> **step\_index**: `number`

###### Example

```ts
7;
```

##### UnexpectedChange.workflow\_ref

> **workflow\_ref**: `string`

###### Description

The run's workflow file, relative to the repo root.

###### Example

```ts
test-product/plans/2026-09-15-add-widgets/phase-2-api.workflow.yaml
```

#### workflow-config-body

> **workflow-config-body**: `object`

##### Description

Body of a one-off, config-defined workflow (a `workflow_config` row) — a name, an optional description, and a list of steps, so no TypeScript is required to author one.

    Config workflows get `prompt`/`command`/`cd`/`npm-script`, plus `call-workflow` to invoke another workflow (typically a reusable, code-defined one) as a nested run. `copy`/`update`/`transform-file` stay code-only: templates are worth building and maintaining for reusable workflows, but a one-off config workflow shouldn't need one — if it needs templated scaffolding, it calls a code-defined workflow that already does that instead of duplicating the logic.

##### workflow-config-body.description?

> `optional` **description?**: `string`

###### Description

Longer explanation of what this workflow does and when to use it.

###### Example

```ts
Scaffolds a new feature flag: adds the flag constant, wires it into the admin toggle list, and runs typecheck.
```

##### workflow-config-body.name

> **name**: `string`

###### Description

Human-readable name shown in the CLI/dev-site, not the run id.

###### Example

```ts
Add a demo feature flag
```

##### workflow-config-body.steps

> **steps**: (\{ `files?`: `string`[]; `kind`: `"prompt"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `prompt`: `string`; \} \| \{ `args?`: `string`[]; `command`: `string`; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"command"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `kind`: `"cd"`; `path`: `string`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `args?`: `string`[]; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"npm-script"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `script`: `string`; `workspace`: `string`; \} \| \{ `files?`: `string`[]; `input?`: \{\[`key`: `string`\]: `unknown`; \}; `kind`: `"call-workflow"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `workflowId`: `string`; \})[]

###### Description

Executed in order by `workflows/lib`'s `advanceRun`.

#### workflow-drive

> **workflow-drive**: `object`

##### Description

The server's run driver: which run it's advancing and how far it will keep going without a client. One run is driven at a time.

##### workflow-drive.active

> **active**: `boolean`

###### Description

Whether a step is running or about to run under this driver.

##### workflow-drive.last\_outcome?

> `optional` **last\_outcome?**: `object`

###### Description

The most recent step outcome this driver saw. `seq` increases with every outcome, so a client can tell a new one from one it has already reacted to.

##### workflow-drive.last\_outcome.message?

> `optional` **message?**: `string`

##### workflow-drive.last\_outcome.run\_id

> **run\_id**: `string`

###### Example

```ts
0SG36FJe6m4W
```

##### workflow-drive.last\_outcome.seq

> **seq**: `number`

###### Example

```ts
3;
```

##### workflow-drive.last\_outcome.status

> **status**: `string`

###### Description

A `StepResult` status.

###### Example

```ts
success;
```

##### workflow-drive.mode

> **mode**: `"step"` \| `"workflow"` \| `"plan"` \| `"stop"`

##### workflow-drive.run\_id

> **run\_id**: `string`

###### Description

The run being driven, or the last one that was.

###### Example

```ts
0SG36FJe6m4W
```

##### workflow-drive.workflow\_ref

> **workflow\_ref**: `string`

###### Description

That run's workflow id or plan file path.

###### Example

```ts
product/plans/notes/2026-01-01-example/phase-1.workflow.yaml
```

#### workflow-drive-mode

> **workflow-drive-mode**: `"step"` \| `"workflow"` \| `"plan"` \| `"stop"`

##### Description

How far the server keeps advancing a driven run on its own: `step` runs one step, `workflow` keeps going until the run finishes (or pauses or fails), `plan` also starts and drives the next phase file in the same plan folder whenever one finishes. `stop` lets the step in flight be cancelled and advances no further.

##### Example

```ts
workflow
@enum {string}
```

#### workflow-log-channel

> **workflow-log-channel**: `"terminal"` \| `"agent"` \| `"tool"` \| `"agent-input"`

##### Description

Which output channel a log line belongs to, so a renderer (CLI or web) can style/route it distinctly instead of guessing from content. `terminal`: raw stdout/stderr from a subprocess the workflow ran (vite, npm, git). `agent`: output from the coding agent (what it said, what it executed). `tool`: the workflow engine's own narration (e.g. "running step 3: copy"). `agent-input`: the prompt text sent to the agent.

##### Example

```ts
tool
@enum {string}
```

#### workflow-log-entry

> **workflow-log-entry**: `object`

##### Description

One log line for a run — the wire form of a `workflow_log` row (`workflows-db/schemas/workflow-log.ts`).

##### workflow-log-entry.channel

> **channel**: `"terminal"` \| `"agent"` \| `"tool"` \| `"agent-input"`

##### workflow-log-entry.content

> **content**: `string`

###### Example

```ts
Generated "example-thing.ts" from template
```

##### workflow-log-entry.created\_at

> **created\_at**: `string`

Format: date-time

##### workflow-log-entry.id

> **id**: `string`

###### Example

```ts
aBcD1234;
```

##### workflow-log-entry.level

> **level**: `"info"` \| `"error"` \| `"warn"`

##### workflow-log-entry.run\_id

> **run\_id**: `string`

###### Example

```ts
0SG36FJe6m4W
```

##### workflow-log-entry.seq

> **seq**: `number`

###### Description

Insertion order within the log table. The total order of log rows and the pagination cursor — `created_at` is second-precision and ties.

###### Example

```ts
1042;
```

##### workflow-log-entry.source\_run\_id

> **source\_run\_id**: `string` \| `null`

###### Description

The run that produced this line. Differs from `run_id` when a nested `call-workflow` child produced it (its output is filed under the root run's step). Null on lines written before this was tracked.

###### Example

```ts
7fQx2LmN9pA1
```

##### workflow-log-entry.source\_step\_index

> **source\_step\_index**: `number` \| `null`

###### Description

Step index within `source_run_id` that produced this line. Null on lines written before this was tracked.

##### workflow-log-entry.step\_index

> **step\_index**: `number` \| `null`

#### workflow-log-level

> **workflow-log-level**: `"info"` \| `"error"` \| `"warn"`

##### Description

Severity of a single log line, independent of its channel.

##### Example

```ts
info
@enum {string}
```

#### workflow-run

> **workflow-run**: `object`

##### Description

A single workflow run — the wire form of a `workflow_run` row (`workflows-db/schemas/workflow-run.ts`).

##### workflow-run.agent\_config

> **agent\_config**: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`

###### Union Members

###### Type Literal

\{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \}

###### cli

> **cli**: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`

###### Description

Agent CLI adapter to use. `mock-agent` is test-only (no subprocess).

###### Example

```ts
cursor-agent
@enum {string}
```

###### sessionId?

> `optional` **sessionId?**: `string`

###### Description

Session id returned by the agent CLI's first turn, passed back on subsequent turns (e.g. `--resume`) so multi-turn steps share context.

###### Example

```ts
a1b2c3d4;
```

---

`null`

##### workflow-run.base\_commit\_hash

> **base\_commit\_hash**: `string` \| `null`

###### Description

The repo's HEAD commit hash when this run was created, if `cwd` resolved inside a git repo (null otherwise). Bookends a run — pairs with a preview (hypothetical, from here forward) and, once the run is done, a reflection (actual, from here to the repo's current HEAD) — assuming nothing else committed to the repo meanwhile.

###### Example

```ts
a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2;
```

##### workflow-run.completion\_hash

> **completion\_hash**: `string` \| `null`

###### Description

The repo's HEAD commit hash the moment this run first reached `done` (captured once, then fixed — not a live lookup). Null until the run is done. Paired with `base_commit_hash` for the run's "reflection": what it actually changed, isolated from anything that happened before or after it.

###### Example

```ts
b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3;
```

##### workflow-run.created\_at

> **created\_at**: `string`

Format: date-time

##### workflow-run.current\_step\_index

> **current\_step\_index**: `number`

###### Example

```ts
1;
```

##### workflow-run.cwd

> **cwd**: `string`

###### Example

```ts
/home/ersu / my - project;
```

##### workflow-run.id

> **id**: `string`

###### Example

```ts
0SG36FJe6m4W
```

##### workflow-run.input

> **input**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

The input this run was started with.

##### workflow-run.is\_advancing

> **is\_advancing**: `boolean`

###### Description

True while this run (or a nested call-workflow descendant advancing on its behalf) is actively being advanced right now, server-side — independent of `status`, which only reflects the last _completed_ step. Lets a client that reloaded mid-step (losing its own "request still pending" state) tell "actively running" apart from "idle".

##### workflow-run.logs\_pruned\_at

> **logs\_pruned\_at**: `string` \| `null`

Format: date-time

###### Description

When this run's logs were deleted for age (see `pruneHistoryWorkflowRun`). The run and its steps remain. Null while the logs are still there.

##### workflow-run.mode

> **mode**: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`

##### workflow-run.parent\_run\_id

> **parent\_run\_id**: `string` \| `null`

###### Description

Set when this run was spawned by a `call-workflow` step in another run.

##### workflow-run.parent\_step\_index

> **parent\_step\_index**: `number` \| `null`

##### workflow-run.skip\_todos

> **skip\_todos**: `boolean`

##### workflow-run.status

> **status**: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`

##### workflow-run.updated\_at

> **updated\_at**: `string`

Format: date-time

##### workflow-run.was\_cancelled

> **was\_cancelled**: `boolean`

###### Description

True when `status` is `failed` because a person stopped it (see the run's Stop button) rather than a genuine step error — there's no separate `WorkflowRunStatus` for this; cancelling just makes the in-flight step's own promise reject, landing as an ordinary `"failed"`. Always false for any other `status`.

##### workflow-run.workflow\_ref

> **workflow\_ref**: `string`

###### Description

A code workflow's `defineWorkflow` id, or a `workflow_config` row id.

###### Example

```ts
example / hello;
```

##### workflow-run.workflow\_source

> **workflow\_source**: `"code"` \| `"config"`

###### Example

```ts
code
@enum {string}
```

#### workflow-run-agent-config

> **workflow-run-agent-config**: `object`

##### Description

Which agent CLI drives a run's `run`-mode steps, and its resumable session. Set at `createRun` (or when the run is retried against a different agent) and persisted on the run row so a resumed process can `--resume` the same underlying session.

##### Example

```ts
{
         *       "cli": "cursor-agent",
         *       "sessionId": "a1b2c3d4"
         *     }
```

##### workflow-run-agent-config.cli

> **cli**: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`

###### Description

Agent CLI adapter to use. `mock-agent` is test-only (no subprocess).

###### Example

```ts
cursor-agent
@enum {string}
```

##### workflow-run-agent-config.sessionId?

> `optional` **sessionId?**: `string`

###### Description

Session id returned by the agent CLI's first turn, passed back on subsequent turns (e.g. `--resume`) so multi-turn steps share context.

###### Example

```ts
a1b2c3d4;
```

#### workflow-run-mode

> **workflow-run-mode**: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`

##### Description

Execution mode for a run, set once at `createRun` and unchanged for its lifetime. Same modes as today's `@saflib/workflows`: `dry`/`checklist` never touch the filesystem or run commands; `script` runs mechanical steps (copy, command) but skips prompts, TODO checks, and validation commands (typecheck/test); `print` hands prompts to an external agent and halts between steps; `run` drives the agent itself.

##### Example

```ts
run
@enum {string}
```

#### workflow-run-status

> **workflow-run-status**: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`

##### Description

Lifecycle state of a run. `pending` before the first step runs; `running` after a step succeeds with more steps left; `awaiting_prompt`/ `awaiting_user` after a step hands control back to the caller (an agent prompt or a human action is needed before advancing again); `done`/ `failed` are terminal.

##### Example

```ts
running
@enum {string}
```

#### workflow-run-step

> **workflow-run-step**: `object`

##### workflow-run-step.index

> **index**: `number`

##### workflow-run-step.kind

> **kind**: `string`

###### Example

```ts
call - workflow;
```

##### workflow-run-step.label?

> `optional` **label?**: `string`

###### Description

Best-effort human-readable summary of the step's input.

###### Example

```ts
drizzle / add - query;
```

##### workflow-run-step.params?

> `optional` **params?**: `object`

###### Index Signature

\[`key`: `string`\]: `string`

###### Description

Key/value breakdown of this step's own input fields (e.g. a call-workflow step's targetInput), for a detail list in the UI instead of cramming everything into `label`.

###### Example

```ts
{
             *       "path": "./schemas/todo.ts"
             *     }
```

#### workflow-step-status

> **workflow-step-status**: `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"error"` \| `"success"`

##### Description

Outcome of a single step attempt row. `running` while the step is in flight (the row is inserted before the step function is called); `success`/`error` are the two terminal outcomes for a step; `awaiting_prompt`/ `awaiting_user` mean the step handed control back to the caller without finishing — the same step index will be attempted again on the next `advance` call.

##### Example

```ts
success
@enum {string}
```

#### workflow-step-tree-node

> **workflow-step-tree-node**: `object`

##### workflow-step-tree-node.children?

> `optional` **children?**: \{ path: string; index: number; kind: string; label?: string \| undefined; isCurrent: boolean; runId?: string \| undefined; children?: ...\[\] \| undefined; \}[]

##### workflow-step-tree-node.index

> **index**: `number`

###### Description

Step index within this node's own workflow definition.

##### workflow-step-tree-node.isCurrent

> **isCurrent**: `boolean`

###### Description

True when this node is on the active breadcrumb.

##### workflow-step-tree-node.kind

> **kind**: `string`

###### Example

```ts
call - workflow;
```

##### workflow-step-tree-node.label?

> `optional` **label?**: `string`

###### Description

Best-effort human label for the step.

##### workflow-step-tree-node.path

> **path**: `string`

###### Description

Slash-separated indices from the root (e.g. `2/4`).

###### Example

```ts
2 / 4;
```

##### workflow-step-tree-node.runId?

> `optional` **runId?**: `string`

###### Description

Owning run id when one exists. Absent for nested outline rows under a `call-workflow` that has not created a child yet.

#### workflow-summary

> **workflow-summary**: `object`

##### Description

One entry in the registered-workflow list (`GET /workflows`).

##### workflow-summary.description

> **description**: `string`

###### Example

```ts
Copies a template file, prompts about it, and runs a command.
```

##### workflow-summary.id

> **id**: `string`

###### Description

A code workflow's `defineWorkflow` id, or a `workflow_config` row id.

###### Example

```ts
example / hello;
```

##### workflow-summary.inputSchema?

> `optional` **inputSchema?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

The workflow's declared input schema (`workflows/lib`'s `WorkflowInputSchema`), if it has one — a generic passthrough here rather than a fully modeled schema, since it's already well-typed on the TypeScript side and a client only needs it to build a form.

##### workflow-summary.source

> **source**: `"code"` \| `"config"`

###### Description

Whether this is a code-defined or config-defined workflow.

###### Example

```ts
code
@enum {string}
```

#### WorkflowConfigBody

> **WorkflowConfigBody**: `object`

##### WorkflowConfigBody.description?

> `optional` **description?**: `string`

###### Description

Longer explanation of what this workflow does and when to use it.

###### Example

```ts
Scaffolds a new feature flag: adds the flag constant, wires it into the admin toggle list, and runs typecheck.
```

##### WorkflowConfigBody.name

> **name**: `string`

###### Description

Human-readable name shown in the CLI/dev-site, not the run id.

###### Example

```ts
Add a demo feature flag
```

##### WorkflowConfigBody.steps

> **steps**: (\{ `files?`: `string`[]; `kind`: `"prompt"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `prompt`: `string`; \} \| \{ `args?`: `string`[]; `command`: `string`; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"command"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `kind`: `"cd"`; `path`: `string`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `args?`: `string`[]; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"npm-script"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `script`: `string`; `workspace`: `string`; \} \| \{ `files?`: `string`[]; `input?`: \{\[`key`: `string`\]: `unknown`; \}; `kind`: `"call-workflow"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `workflowId`: `string`; \})[]

###### Description

Executed in order by `workflows/lib`'s `advanceRun`.

#### WorkflowDrive

> **WorkflowDrive**: `object`

##### WorkflowDrive.active

> **active**: `boolean`

###### Description

Whether a step is running or about to run under this driver.

##### WorkflowDrive.last\_outcome?

> `optional` **last\_outcome?**: `object`

###### Description

The most recent step outcome this driver saw. `seq` increases with every outcome, so a client can tell a new one from one it has already reacted to.

##### WorkflowDrive.last\_outcome.message?

> `optional` **message?**: `string`

##### WorkflowDrive.last\_outcome.run\_id

> **run\_id**: `string`

###### Example

```ts
0SG36FJe6m4W
```

##### WorkflowDrive.last\_outcome.seq

> **seq**: `number`

###### Example

```ts
3;
```

##### WorkflowDrive.last\_outcome.status

> **status**: `string`

###### Description

A `StepResult` status.

###### Example

```ts
success;
```

##### WorkflowDrive.mode

> **mode**: `"step"` \| `"workflow"` \| `"plan"` \| `"stop"`

##### WorkflowDrive.run\_id

> **run\_id**: `string`

###### Description

The run being driven, or the last one that was.

###### Example

```ts
0SG36FJe6m4W
```

##### WorkflowDrive.workflow\_ref

> **workflow\_ref**: `string`

###### Description

That run's workflow id or plan file path.

###### Example

```ts
product/plans/notes/2026-01-01-example/phase-1.workflow.yaml
```

#### WorkflowDriveMode

> **WorkflowDriveMode**: `"step"` \| `"workflow"` \| `"plan"` \| `"stop"`

#### WorkflowLogChannel

> **WorkflowLogChannel**: `"terminal"` \| `"agent"` \| `"tool"` \| `"agent-input"`

#### WorkflowLogEntry

> **WorkflowLogEntry**: `object`

##### WorkflowLogEntry.channel

> **channel**: `"terminal"` \| `"agent"` \| `"tool"` \| `"agent-input"`

##### WorkflowLogEntry.content

> **content**: `string`

###### Example

```ts
Generated "example-thing.ts" from template
```

##### WorkflowLogEntry.created\_at

> **created\_at**: `string`

Format: date-time

##### WorkflowLogEntry.id

> **id**: `string`

###### Example

```ts
aBcD1234;
```

##### WorkflowLogEntry.level

> **level**: `"info"` \| `"error"` \| `"warn"`

##### WorkflowLogEntry.run\_id

> **run\_id**: `string`

###### Example

```ts
0SG36FJe6m4W
```

##### WorkflowLogEntry.seq

> **seq**: `number`

###### Description

Insertion order within the log table. The total order of log rows and the pagination cursor — `created_at` is second-precision and ties.

###### Example

```ts
1042;
```

##### WorkflowLogEntry.source\_run\_id

> **source\_run\_id**: `string` \| `null`

###### Description

The run that produced this line. Differs from `run_id` when a nested `call-workflow` child produced it (its output is filed under the root run's step). Null on lines written before this was tracked.

###### Example

```ts
7fQx2LmN9pA1
```

##### WorkflowLogEntry.source\_step\_index

> **source\_step\_index**: `number` \| `null`

###### Description

Step index within `source_run_id` that produced this line. Null on lines written before this was tracked.

##### WorkflowLogEntry.step\_index

> **step\_index**: `number` \| `null`

#### WorkflowLogLevel

> **WorkflowLogLevel**: `"info"` \| `"error"` \| `"warn"`

#### WorkflowRun

> **WorkflowRun**: `object`

##### WorkflowRun.agent\_config

> **agent\_config**: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`

###### Union Members

###### Type Literal

\{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \}

###### cli

> **cli**: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`

###### Description

Agent CLI adapter to use. `mock-agent` is test-only (no subprocess).

###### Example

```ts
cursor-agent
@enum {string}
```

###### sessionId?

> `optional` **sessionId?**: `string`

###### Description

Session id returned by the agent CLI's first turn, passed back on subsequent turns (e.g. `--resume`) so multi-turn steps share context.

###### Example

```ts
a1b2c3d4;
```

---

`null`

##### WorkflowRun.base\_commit\_hash

> **base\_commit\_hash**: `string` \| `null`

###### Description

The repo's HEAD commit hash when this run was created, if `cwd` resolved inside a git repo (null otherwise). Bookends a run — pairs with a preview (hypothetical, from here forward) and, once the run is done, a reflection (actual, from here to the repo's current HEAD) — assuming nothing else committed to the repo meanwhile.

###### Example

```ts
a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2;
```

##### WorkflowRun.completion\_hash

> **completion\_hash**: `string` \| `null`

###### Description

The repo's HEAD commit hash the moment this run first reached `done` (captured once, then fixed — not a live lookup). Null until the run is done. Paired with `base_commit_hash` for the run's "reflection": what it actually changed, isolated from anything that happened before or after it.

###### Example

```ts
b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3;
```

##### WorkflowRun.created\_at

> **created\_at**: `string`

Format: date-time

##### WorkflowRun.current\_step\_index

> **current\_step\_index**: `number`

###### Example

```ts
1;
```

##### WorkflowRun.cwd

> **cwd**: `string`

###### Example

```ts
/home/ersu / my - project;
```

##### WorkflowRun.id

> **id**: `string`

###### Example

```ts
0SG36FJe6m4W
```

##### WorkflowRun.input

> **input**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

The input this run was started with.

##### WorkflowRun.is\_advancing

> **is\_advancing**: `boolean`

###### Description

True while this run (or a nested call-workflow descendant advancing on its behalf) is actively being advanced right now, server-side — independent of `status`, which only reflects the last _completed_ step. Lets a client that reloaded mid-step (losing its own "request still pending" state) tell "actively running" apart from "idle".

##### WorkflowRun.logs\_pruned\_at

> **logs\_pruned\_at**: `string` \| `null`

Format: date-time

###### Description

When this run's logs were deleted for age (see `pruneHistoryWorkflowRun`). The run and its steps remain. Null while the logs are still there.

##### WorkflowRun.mode

> **mode**: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`

##### WorkflowRun.parent\_run\_id

> **parent\_run\_id**: `string` \| `null`

###### Description

Set when this run was spawned by a `call-workflow` step in another run.

##### WorkflowRun.parent\_step\_index

> **parent\_step\_index**: `number` \| `null`

##### WorkflowRun.skip\_todos

> **skip\_todos**: `boolean`

##### WorkflowRun.status

> **status**: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`

##### WorkflowRun.updated\_at

> **updated\_at**: `string`

Format: date-time

##### WorkflowRun.was\_cancelled

> **was\_cancelled**: `boolean`

###### Description

True when `status` is `failed` because a person stopped it (see the run's Stop button) rather than a genuine step error — there's no separate `WorkflowRunStatus` for this; cancelling just makes the in-flight step's own promise reject, landing as an ordinary `"failed"`. Always false for any other `status`.

##### WorkflowRun.workflow\_ref

> **workflow\_ref**: `string`

###### Description

A code workflow's `defineWorkflow` id, or a `workflow_config` row id.

###### Example

```ts
example / hello;
```

##### WorkflowRun.workflow\_source

> **workflow\_source**: `"code"` \| `"config"`

###### Example

```ts
code
@enum {string}
```

#### WorkflowRunAgentConfig

> **WorkflowRunAgentConfig**: `object`

##### WorkflowRunAgentConfig.cli

> **cli**: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`

###### Description

Agent CLI adapter to use. `mock-agent` is test-only (no subprocess).

###### Example

```ts
cursor-agent
@enum {string}
```

##### WorkflowRunAgentConfig.sessionId?

> `optional` **sessionId?**: `string`

###### Description

Session id returned by the agent CLI's first turn, passed back on subsequent turns (e.g. `--resume`) so multi-turn steps share context.

###### Example

```ts
a1b2c3d4;
```

#### WorkflowRunMode

> **WorkflowRunMode**: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`

#### WorkflowRunStatus

> **WorkflowRunStatus**: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`

#### WorkflowRunStep

> **WorkflowRunStep**: `object`

##### WorkflowRunStep.index

> **index**: `number`

##### WorkflowRunStep.kind

> **kind**: `string`

###### Example

```ts
call - workflow;
```

##### WorkflowRunStep.label?

> `optional` **label?**: `string`

###### Description

Best-effort human-readable summary of the step's input.

###### Example

```ts
drizzle / add - query;
```

##### WorkflowRunStep.params?

> `optional` **params?**: `object`

###### Index Signature

\[`key`: `string`\]: `string`

###### Description

Key/value breakdown of this step's own input fields (e.g. a call-workflow step's targetInput), for a detail list in the UI instead of cramming everything into `label`.

###### Example

```ts
{
             *       "path": "./schemas/todo.ts"
             *     }
```

#### WorkflowStepStatus

> **WorkflowStepStatus**: `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"error"` \| `"success"`

#### WorkflowStepTreeNode

> **WorkflowStepTreeNode**: `object`

##### WorkflowStepTreeNode.children?

> `optional` **children?**: \{ path: string; index: number; kind: string; label?: string \| undefined; isCurrent: boolean; runId?: string \| undefined; children?: ...\[\] \| undefined; \}[]

##### WorkflowStepTreeNode.index

> **index**: `number`

###### Description

Step index within this node's own workflow definition.

##### WorkflowStepTreeNode.isCurrent

> **isCurrent**: `boolean`

###### Description

True when this node is on the active breadcrumb.

##### WorkflowStepTreeNode.kind

> **kind**: `string`

###### Example

```ts
call - workflow;
```

##### WorkflowStepTreeNode.label?

> `optional` **label?**: `string`

###### Description

Best-effort human label for the step.

##### WorkflowStepTreeNode.path

> **path**: `string`

###### Description

Slash-separated indices from the root (e.g. `2/4`).

###### Example

```ts
2 / 4;
```

##### WorkflowStepTreeNode.runId?

> `optional` **runId?**: `string`

###### Description

Owning run id when one exists. Absent for nested outline rows under a `call-workflow` that has not created a child yet.

#### WorkflowSummary

> **WorkflowSummary**: `object`

##### WorkflowSummary.description

> **description**: `string`

###### Example

```ts
Copies a template file, prompts about it, and runs a command.
```

##### WorkflowSummary.id

> **id**: `string`

###### Description

A code workflow's `defineWorkflow` id, or a `workflow_config` row id.

###### Example

```ts
example / hello;
```

##### WorkflowSummary.inputSchema?

> `optional` **inputSchema?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

The workflow's declared input schema (`workflows/lib`'s `WorkflowInputSchema`), if it has one — a generic passthrough here rather than a fully modeled schema, since it's already well-typed on the TypeScript side and a client only needs it to build a form.

##### WorkflowSummary.source

> **source**: `"code"` \| `"config"`

###### Description

Whether this is a code-defined or config-defined workflow.

###### Example

```ts
code
@enum {string}
```
