[**@saflib/errors-vue**](../../../index.md)

---

# Function: reportClientErrorToBackend()

> **reportClientErrorToBackend**(`error`, `options?`): `Promise`\<`void`\>

Always `console.error`s, then reports the error so it becomes an issue: on
local dev hosts to `POST /errors/record` (no session needed), elsewhere to
`POST /errors/report` (signed-in users only; anonymous reports are
dropped by the server). A page that failed to load because the tab is
reloading into a new build isn't reported (see `isRecoveringFromStaleBuild`).

## Parameters

| Parameter  | Type                                                                        |
| ---------- | --------------------------------------------------------------------------- |
| `error`    | `unknown`                                                                   |
| `options?` | [`ClientErrorReporterOptions`](../interfaces/ClientErrorReporterOptions.md) |

## Returns

`Promise`\<`void`\>
