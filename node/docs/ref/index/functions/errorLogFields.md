[**@saflib/node**](../../index.md)

---

# Function: errorLogFields()

> **errorLogFields**(`err`): `Record`\<`string`, `string`\>

What to log about a caught error: its name, code and message (the message
still goes through the log redactor). Not the error object itself, which
serializes everything attached to it: a database error's statement
parameters, an HTTP client error's request headers.

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `err`     | `unknown` |

## Returns

`Record`\<`string`, `string`\>
