[**@saflib/express**](../../../index.md)

---

# Function: fetchAllKratosPages()

> **fetchAllKratosPages**(`pathAndQuery`, `maxPages?`): `Promise`\<\{ `items`: `unknown`[]; `ok`: `true`; \} \| \{ `ok`: `false`; `status`: `number`; \}\>

Fetches every page of a Kratos admin list endpoint (e.g.
`/admin/identities?page_size=500`), following `Link: rel="next"`. Stops
after `maxPages` so a runaway list can't hang a request.

## Parameters

| Parameter      | Type     | Default value |
| -------------- | -------- | ------------- |
| `pathAndQuery` | `string` | `undefined`   |
| `maxPages?`    | `number` | `20`          |

## Returns

`Promise`\<\{ `items`: `unknown`[]; `ok`: `true`; \} \| \{ `ok`: `false`; `status`: `number`; \}\>
