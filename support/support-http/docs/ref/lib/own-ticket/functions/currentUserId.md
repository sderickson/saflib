[**@saflib/support-http**](../../../index.md)

---

# Function: currentUserId()

> **currentUserId**(): `string`

The signed-in user's id, or 401. Every `/support/*` route needs a session,
so this only fails if the route's security is misconfigured.

## Returns

`string`
