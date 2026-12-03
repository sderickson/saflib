[**@saflib/audit-http**](../../../index.md)

---

# Function: recordKratosAction()

> **recordKratosAction**(`auditDbKey`, `action`): `Promise`\<`void`\>

Append the delivery's audit row; failures are logged, never thrown (the sign-in already happened).

## Parameters

| Parameter    | Type                                                    |
| ------------ | ------------------------------------------------------- |
| `auditDbKey` | `symbol`                                                |
| `action`     | [`KratosActionLike`](../interfaces/KratosActionLike.md) |

## Returns

`Promise`\<`void`\>
