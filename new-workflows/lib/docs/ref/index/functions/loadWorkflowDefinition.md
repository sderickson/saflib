[**@saflib/new-workflows**](../../index.md)

---

# Function: loadWorkflowDefinition()

> **loadWorkflowDefinition**(`idOrPath`, `registry`, `opts?`): `Promise`\<[`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`any`, `any`\>\>

Shared by the CLI and HTTP: a bare id looks up the in-memory registry; a
`./`-prefixed or `.ts`-suffixed path dynamic-imports a code workflow
file's default export; a `.json`/`.yaml`/`.yml` path is a config-defined
workflow (a saved plan) — no TypeScript required. The path forms are
what make dogfooding a new workflow (code or config) possible without a
registry-scaffolding tool, and what let a saved plan run the same way a
registered workflow does.

## Parameters

| Parameter   | Type                                                                          |
| ----------- | ----------------------------------------------------------------------------- |
| `idOrPath`  | `string`                                                                      |
| `registry`  | [`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`any`, `any`\>[] |
| `opts?`     | \{ `cwd?`: `string`; \}                                                       |
| `opts.cwd?` | `string`                                                                      |

## Returns

`Promise`\<[`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`any`, `any`\>\>
