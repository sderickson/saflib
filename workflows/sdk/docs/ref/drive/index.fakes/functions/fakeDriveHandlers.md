[**@saflib/workflows-sdk**](../../../index.md)

---

# Function: fakeDriveHandlers()

> **fakeDriveHandlers**(`origin`, `options?`): `object`

MSW handlers standing in for the server's run driver. Each step goes
through `POST /api/runs/:runId/advance` and Stop through
`POST /api/runs/:runId/cancel`, so a test mocks those as before and
gets the server's chaining rules on top: keep going on `success` in
workflow/plan mode, and in plan mode start `nextPlanFile`'s run (through
`POST /api/workflows/:id/runs`) when one is `done`.

Also shortens the client's polling of the driver. `restore` puts that
back and ends any drive still going, so it can't reach the next test's
handlers.

## Parameters

| Parameter               | Type                                                               |
| ----------------------- | ------------------------------------------------------------------ |
| `origin`                | `string`                                                           |
| `options?`              | \{ `nextPlanFile?`: (`workflowRef`) => `string` \| `undefined`; \} |
| `options.nextPlanFile?` | (`workflowRef`) => `string` \| `undefined`                         |

## Returns

`object`

### handlers

> **handlers**: `HttpHandler`[]

### restore

> **restore**: () => `void`

#### Returns

`void`
