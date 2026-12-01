[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: getByIdWorkflowConfig

> `const` **getByIdWorkflowConfig**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `config`: \{ `description?`: `string`; `name`: `string`; `steps`: (\{ `files?`: `string`[]; `kind`: `"prompt"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `prompt`: `string`; \} \| \{ `args?`: `string`[]; `command`: `string`; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"command"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `kind`: `"cd"`; `path`: `string`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `args?`: `string`[]; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"npm-script"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `script`: `string`; `workspace`: `string`; \} \| \{ `files?`: `string`[]; `input?`: \{\[`key`: `string`\]: `unknown`; \}; `kind`: `"call-workflow"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `workflowId`: `string`; \})[]; \}; `created_at`: `Date`; `created_by`: `string`; `id`: `string`; `name`: `string`; `updated_at`: `Date`; \}, [`WorkflowConfigNotFoundError`](../../../../errors/classes/WorkflowConfigNotFoundError.md)\>\>

## Parameters

| Parameter | Type                                                                            |
| --------- | ------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                        |
| `params`  | [`GetByIdWorkflowConfigParams`](../type-aliases/GetByIdWorkflowConfigParams.md) |

## Returns

`Promise`\<`ReturnsError`\<\{ `config`: \{ `description?`: `string`; `name`: `string`; `steps`: (\{ `files?`: `string`[]; `kind`: `"prompt"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `prompt`: `string`; \} \| \{ `args?`: `string`[]; `command`: `string`; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"command"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `kind`: `"cd"`; `path`: `string`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `args?`: `string`[]; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"npm-script"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `script`: `string`; `workspace`: `string`; \} \| \{ `files?`: `string`[]; `input?`: \{\[`key`: `string`\]: `unknown`; \}; `kind`: `"call-workflow"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `workflowId`: `string`; \})[]; \}; `created_at`: `Date`; `created_by`: `string`; `id`: `string`; `name`: `string`; `updated_at`: `Date`; \}, [`WorkflowConfigNotFoundError`](../../../../errors/classes/WorkflowConfigNotFoundError.md)\>\>
