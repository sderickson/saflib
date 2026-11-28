[**@saflib/sdk**](../../../index.md)

---

# Interface: CreateTanstackQueryClientOptions

Options for [createTanstackQueryClient](../variables/createTanstackQueryClient.md).

## Properties

### onMutationError?

> `optional` **onMutationError?**: (`error`, `mutation`) => `void`

Called when any mutation fails, unless the mutation sets
`meta[SILENCE_ERROR_SNACKBAR]`. `createVueApp` uses this to show every
mutation error in the snackbar.

#### Parameters

| Parameter  | Type                                                     |
| ---------- | -------------------------------------------------------- |
| `error`    | `unknown`                                                |
| `mutation` | `Mutation`\<`unknown`, `unknown`, `unknown`, `unknown`\> |

#### Returns

`void`
