[**@saflib/ory-kratos-spa**](../../index.md)

---

# Type Alias: UseRegistrationFlowOptions

> **UseRegistrationFlowOptions** = `object`

## Properties

### afterRegistration?

> `optional` **afterRegistration?**: (`fd`) => `void` \| `Promise`\<`void`\>

Run after the account (and session, when applicable) exists, before navigating
away from registration. Errors are soft-failed so the user is not stuck.

#### Parameters

| Parameter | Type       |
| --------- | ---------- |
| `fd`      | `FormData` |

#### Returns

`void` \| `Promise`\<`void`\>

---

### beforeSubmit?

> `optional` **beforeSubmit?**: (`fd`) => `string` \| `null` \| `Promise`\<`string` \| `null`\>

Run after FormData is collected and before the Kratos update.
Return an error string to block submit (e.g. host-owned required fields).

#### Parameters

| Parameter | Type       |
| --------- | ---------- |
| `fd`      | `FormData` |

#### Returns

`string` \| `null` \| `Promise`\<`string` \| `null`\>
