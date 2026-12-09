[**@saflib/base-clients-common**](../../../index.md)

---

# Function: useSiteAdmin()

> **useSiteAdmin**(): `object`

True when the signed-in user is a site admin (nav chrome only; the server
enforces access). Asks the API (`GET /ops/access`), so admin emails stay
server-side instead of being baked into client code.

## Returns

`object`

### isSiteAdmin

> **isSiteAdmin**: `ComputedRef`\<`boolean`\>
