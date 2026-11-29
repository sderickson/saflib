[**@saflib/new-workflows**](../../index.md)

---

# Function: step()

> **step**\<`Input`, `C`\>(`kind`, `fn`, `input`, `options?`): [`WorkflowStep`](../interfaces/WorkflowStep.md)\<`C`\>

Builds one `WorkflowStep` from a step-primitive function and an input-builder.

## Type Parameters

| Type Parameter                            |
| ----------------------------------------- |
| <a id="type-parameter-input"></a> `Input` |
| <a id="type-parameter-c"></a> `C`         |

## Parameters

| Parameter                | Type                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| `kind`                   | `string`                                                                                 |
| `fn`                     | [`StepFn`](../type-aliases/StepFn.md)\<`Input`\>                                         |
| `input`                  | (`arg`) => `Input`                                                                       |
| `options?`               | \{ `expectedFiles?`: `string`[]; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} |
| `options.expectedFiles?` | `string`[]                                                                               |
| `options.pauseAfter?`    | `boolean`                                                                                |
| `options.pauseMessage?`  | `string`                                                                                 |

## Returns

[`WorkflowStep`](../interfaces/WorkflowStep.md)\<`C`\>
