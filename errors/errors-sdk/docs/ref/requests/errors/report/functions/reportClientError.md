[**@saflib/errors-sdk**](../../../../index.md)

---

# Function: reportClientError()

> **reportClientError**(`body`): `Promise`\<`void`\>

Report a browser error as a signed-in user (`POST /errors/report`).

## Parameters

| Parameter                       | Type                                                                                                                                                                | Description |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `body`                          | \{ `reported_error`: \{ `kind`: `"client"`; `message`: `string`; `metadata?`: \{\[`key`: `string`\]: `unknown`; \}; `source?`: `string`; `stack?`: `string`; \}; \} | -           |
| `body.reported_error`           | \{ `kind`: `"client"`; `message`: `string`; `metadata?`: \{\[`key`: `string`\]: `unknown`; \}; `source?`: `string`; `stack?`: `string`; \}                          | -           |
| `body.reported_error.kind`      | `"client"`                                                                                                                                                          | -           |
| `body.reported_error.message`   | `string`                                                                                                                                                            | -           |
| `body.reported_error.metadata?` | \{\[`key`: `string`\]: `unknown`; \}                                                                                                                                | -           |
| `body.reported_error.source?`   | `string`                                                                                                                                                            | -           |
| `body.reported_error.stack?`    | `string`                                                                                                                                                            | -           |

## Returns

`Promise`\<`void`\>
