[**@saflib/dev-site-http**](../../index.md)

---

# Function: startDevSiteService()

> **startDevSiteService**(`typedEnv`, `options?`): `Promise`\<`void`\>

Boot the dev-site HTTP service (API + optional SPA static) from typed env.
Product job trigger maps are intentionally omitted; add later if needed.

## Parameters

| Parameter  | Type                                                                          |
| ---------- | ----------------------------------------------------------------------------- |
| `typedEnv` | [`DevSiteHttpEnvSchema`](../../env/interfaces/DevSiteHttpEnvSchema.md)        |
| `options?` | [`StartDevSiteServiceOptions`](../type-aliases/StartDevSiteServiceOptions.md) |

## Returns

`Promise`\<`void`\>
