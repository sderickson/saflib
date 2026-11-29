[**@saflib/new-workflows-cli**](../../index.md)

---

# Function: parseNamedArgs()

> **parseNamedArgs**(`argv`, `schema`): `Record`\<`string`, `unknown`\>

Turns named CLI flags (`--name=foo`, `--upload`, `--no-verbose`) into a
workflow's input object, coercing by the declared `inputSchema` type and
filling in defaults. The one generic utility every arg-taking command
(`kickoff`, `dry-run`, `run-scripts`) reuses — workflows don't write their
own parsers.

## Parameters

| Parameter | Type                                 |
| --------- | ------------------------------------ |
| `argv`    | `string`[]                           |
| `schema`  | `WorkflowInputSchema` \| `undefined` |

## Returns

`Record`\<`string`, `unknown`\>
