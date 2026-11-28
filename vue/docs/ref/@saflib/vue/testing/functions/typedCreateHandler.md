[**@saflib/vue**](../../../../index.md)

---

# Function: typedCreateHandler()

> **typedCreateHandler**\<`Paths`\>(): `object`

Use to create a typed helper function for creating typesafe mock API handlers.

## Type Parameters

| Type Parameter                                                                  |
| ------------------------------------------------------------------------------- |
| <a id="type-parameter-paths"></a> `Paths` _extends_ `Record`\<`string`, `any`\> |

## Returns

`object`

### createHandler

> **createHandler**: \<`P`, `V`, `S`\>(`__namedParameters`) => `HttpHandler`

#### Type Parameters

| Type Parameter                                 |
| ---------------------------------------------- |
| `P` _extends_ `string` \| `number` \| `symbol` |
| `V` _extends_ `string` \| `number` \| `symbol` |
| `S` _extends_ `number`                         |

#### Parameters

| Parameter                   | Type                                                                                                                                                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `__namedParameters`         | \{ `handler`: (`request`) => `Promise`\<`ExtractResponseBody`\<`Paths`\[`P`\]\[`V`\] _extends_ `Record`\<`string`, `any`\> ? `any`\[`any`\] : `never`, `S`\> \| `undefined`\>; `path`: `P`; `status`: `S`; `verb`: `V`; \} |
| `__namedParameters.handler` | (`request`) => `Promise`\<`ExtractResponseBody`\<`Paths`\[`P`\]\[`V`\] _extends_ `Record`\<`string`, `any`\> ? `any`\[`any`\] : `never`, `S`\> \| `undefined`\>                                                            |
| `__namedParameters.path`    | `P`                                                                                                                                                                                                                        |
| `__namedParameters.status`  | `S`                                                                                                                                                                                                                        |
| `__namedParameters.verb`    | `V`                                                                                                                                                                                                                        |

#### Returns

`HttpHandler`
