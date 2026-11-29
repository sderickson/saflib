[**@saflib/new-workflows**](../../index.md)

---

# Function: summarizeStepInput()

> **summarizeStepInput**(`kind`, `input`): `string` \| `undefined`

Exported so `engine.ts` can build a git commit message from a step's
_real_ rendered input (not the empty-context best-effort guess
`describeWorkflowSteps` uses for the sidebar).

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `kind`    | `string`  |
| `input`   | `unknown` |

## Returns

`string` \| `undefined`
