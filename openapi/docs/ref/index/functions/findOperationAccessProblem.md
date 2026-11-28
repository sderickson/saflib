[**@saflib/openapi**](../../index.md)

---

# Function: findOperationAccessProblem()

> **findOperationAccessProblem**(`op`): `string` \| `undefined`

Why an operation's access declaration is invalid, or `undefined` when it is
valid: exactly one of a non-empty `security` or `x-public: true` (which may
sit alongside `security: []` to override a document-wide default).

## Parameters

| Parameter      | Type                                                  |
| -------------- | ----------------------------------------------------- |
| `op`           | \{ `security?`: `unknown`; `x-public?`: `unknown`; \} |
| `op.security?` | `unknown`                                             |
| `op.x-public?` | `unknown`                                             |

## Returns

`string` \| `undefined`
