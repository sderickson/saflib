[**@saflib/ops-http**](../../index.md)

---

# Function: checkRuntime()

> **checkRuntime**(`nodeVersion`, `os`, `options`): `Promise`\<[`RuntimeComponent`](../interfaces/RuntimeComponent.md)[]\>

Look up each runtime's end of life on endoflife.date. Failed lookups go in
`errors`; the component is still listed with an unknown EOL.

## Parameters

| Parameter         | Type                                                                                                                                                                                                                                                                | Description                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `nodeVersion`     | `string`                                                                                                                                                                                                                                                            | -                                                            |
| `os`              | [`OsRelease`](../interfaces/OsRelease.md) \| `null`                                                                                                                                                                                                                 | -                                                            |
| `options`         | \{ `errors`: `string`[]; `fetch`: \{(`input`, `init?`): `Promise`\<`Response`\>; (`input`, `init?`): `Promise`\<`Response`\>; \}; `hostOs?`: [`OsRelease`](../interfaces/OsRelease.md) \| `null`; `now`: `Date`; `signal`: () => `AbortSignal`; `url`: `string`; \} | -                                                            |
| `options.errors`  | `string`[]                                                                                                                                                                                                                                                          | -                                                            |
| `options.fetch`   | \{(`input`, `init?`): `Promise`\<`Response`\>; (`input`, `init?`): `Promise`\<`Response`\>; \}                                                                                                                                                                      | -                                                            |
| `options.hostOs?` | [`OsRelease`](../interfaces/OsRelease.md) \| `null`                                                                                                                                                                                                                 | The server's OS (from Prometheus' node_os_info), when known. |
| `options.now`     | `Date`                                                                                                                                                                                                                                                              | -                                                            |
| `options.signal`  | () => `AbortSignal`                                                                                                                                                                                                                                                 | -                                                            |
| `options.url`     | `string`                                                                                                                                                                                                                                                            | -                                                            |

## Returns

`Promise`\<[`RuntimeComponent`](../interfaces/RuntimeComponent.md)[]\>
