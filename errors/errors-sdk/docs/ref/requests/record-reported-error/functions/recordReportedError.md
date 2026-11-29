[**@saflib/errors-sdk**](../../../index.md)

---

# Function: recordReportedError()

> **recordReportedError**(`body`): `Promise`\<`void`\>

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
