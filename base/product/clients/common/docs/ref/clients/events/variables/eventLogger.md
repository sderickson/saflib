[**@saflib/base-clients-common**](../../../index.md)

---

# Variable: eventLogger

> `const` **eventLogger**: `object`

## Type Declaration

### emitProductEvent

> **emitProductEvent**: (`event`) => `Promise`\<`unknown`\>

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                                                                             |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `event`   | `object` & (\{ `context`: \{ `method?`: `"email"`; \}; `event`: `"login"`; \} \| \{ `context?`: \{ `method?`: `"email"`; \}; `event?`: `"signup"`; \} \| \{ `event?`: `"signup_view"`; \} \| \{ `event?`: `"verify_email"`; \} \| \{ `context`: `Record`\<`string`, `never`\>; `event`: `"__target_name__"`; \}) |

#### Returns

`Promise`\<`unknown`\>

### onProductEvent

> **onProductEvent**: (`listener`) => `void`

#### Parameters

| Parameter  | Type                   |
| ---------- | ---------------------- |
| `listener` | `ProductEventListener` |

#### Returns

`void`
