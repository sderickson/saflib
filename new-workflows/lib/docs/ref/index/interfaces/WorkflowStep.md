[**@saflib/new-workflows**](../../index.md)

---

# Interface: WorkflowStep\<C\>

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-c"></a> `C` |

## Properties

### expectedFiles?

> `optional` **expectedFiles?**: `string`[]

Files this step is expected to change, as paths or globs relative to
the run's starting directory. Every step's list together is the run's
scope: when it's non-empty, each step's commit is checked against it
(plus files the run's copy steps wrote), and changed files outside it
are recorded on the step as `unexpected_files`.

---

### input

> **input**: (`ctx`) => `unknown`

Builds this step's input from the workflow's own context.

#### Parameters

| Parameter     | Type                  |
| ------------- | --------------------- |
| `ctx`         | \{ `context`: `C`; \} |
| `ctx.context` | `C`                   |

#### Returns

`unknown`

---

### kind

> **kind**: `string`

---

### pauseAfter?

> `optional` **pauseAfter?**: `boolean`

After this step succeeds, hand control back as `awaiting_user` instead
of letting an auto-continue loop start the next step. The step index
still advances, so the next explicit continue runs whatever follows.
Nested `call-workflow` bubbles the same status, so a parent plan
paused here does not move on until someone continues.

---

### pauseMessage?

> `optional` **pauseMessage?**: `string`

Shown by the CLI and dev site when `pauseAfter` fires.

---

### run

> **run**: [`StepFn`](../type-aliases/StepFn.md)\<`unknown`\>
