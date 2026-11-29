[**@saflib/new-workflows**](../../index.md)

---

# Interface: WorkflowDefinition\<Input, C\>

## Type Parameters

| Type Parameter                            | Default type |
| ----------------------------------------- | ------------ |
| <a id="type-parameter-input"></a> `Input` | `unknown`    |
| <a id="type-parameter-c"></a> `C`         | `unknown`    |

## Properties

### context

> **context**: (`arg`) => `C`

#### Parameters

| Parameter   | Type                                     |
| ----------- | ---------------------------------------- |
| `arg`       | \{ `cwd`: `string`; `input`: `Input`; \} |
| `arg.cwd`   | `string`                                 |
| `arg.input` | `Input`                                  |

#### Returns

`C`

---

### description

> **description**: `string`

---

### id

> **id**: `string`

---

### inputSchema?

> `optional` **inputSchema?**: [`WorkflowInputSchema`](../../input-schema/interfaces/WorkflowInputSchema.md)

Omit for workflows with no CLI-relevant input (e.g. config-authored only).

---

### steps

> **steps**: [`WorkflowStep`](WorkflowStep.md)\<`C`\>[]
