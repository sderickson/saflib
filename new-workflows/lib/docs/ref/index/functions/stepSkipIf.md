[**@saflib/new-workflows**](../../index.md)

---

# Function: stepSkipIf()

> **stepSkipIf**\<`Input`, `C`\>(`skipIf`, `kind`, `fn`, `input`): [`WorkflowStep`](../interfaces/WorkflowStep.md)\<`C`\>

Wraps a step so it's a no-op success when `skipIf` is true, evaluated
against the same built `context: C` a step's `input()` builder already
receives — a boolean parsed from input (e.g. `!context.upload`), or a
filesystem check. Ported from the old engine's `step(Machine, input,
{ skipIf })` third argument (see `workflows/core/make.ts`); the new
engine's steps are plain `{kind, input, run}` triples with no such
option built in, so this is a combinator around `step()` rather than an
engine feature. Some primitives (`runCopyStep`'s `skipUnlessPathExists`,
`runTransformFileStep`'s `skipIfMissing`) already cover the narrower
"skip if a path doesn't exist" case internally; reach for this instead
when the condition depends on parsed input/context, not just a path.

## Type Parameters

| Type Parameter                            |
| ----------------------------------------- |
| <a id="type-parameter-input"></a> `Input` |
| <a id="type-parameter-c"></a> `C`         |

## Parameters

| Parameter | Type                                             |
| --------- | ------------------------------------------------ |
| `skipIf`  | (`arg`) => `boolean`                             |
| `kind`    | `string`                                         |
| `fn`      | [`StepFn`](../type-aliases/StepFn.md)\<`Input`\> |
| `input`   | (`arg`) => `Input`                               |

## Returns

[`WorkflowStep`](../interfaces/WorkflowStep.md)\<`C`\>
