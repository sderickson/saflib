[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useOpsGraphLink()

> **useOpsGraphLink**(`body`): `UseQueryReturnType`\<\{ `graph_link`: \{ `end`: `string`; `png_url`: `string`; `start`: `string`; `step`: `number`; `svg_url`: `string`; \}; \}, `TanstackError`\>

A signed graph link (PNG URL usable in <img>), minted once per query/range.

## Parameters

| Parameter      | Type                                                                                                                                           | Description                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `body`         | \{ `end?`: `string`; `height?`: `number`; `query`: `string`; `start?`: `string`; `step?`: `number`; `title?`: `string`; `width?`: `number`; \} | -                                                                             |
| `body.end?`    | `string`                                                                                                                                       | Format: date-time **Description** Default now.                                |
| `body.height?` | `number`                                                                                                                                       | **Default** `320`                                                             |
| `body.query`   | `string`                                                                                                                                       | -                                                                             |
| `body.start?`  | `string`                                                                                                                                       | Format: date-time **Description** Default 24 hours before `end`.              |
| `body.step?`   | `number`                                                                                                                                       | **Description** Seconds between points (default chosen for about 300 points). |
| `body.title?`  | `string`                                                                                                                                       | **Default** ``                                                                |
| `body.width?`  | `number`                                                                                                                                       | **Default** `720`                                                             |

## Returns

`UseQueryReturnType`\<\{ `graph_link`: \{ `end`: `string`; `png_url`: `string`; `start`: `string`; `step`: `number`; `svg_url`: `string`; \}; \}, `TanstackError`\>
