[**@saflib/express**](../../../index.md)

---

# Function: makeRegisterRoute()

> **makeRegisterRoute**(`config?`): [`RegisterRoute`](../type-aliases/RegisterRoute.md)

Build a product's `registerRoute`, binding its OpenAPI security resolvers
once. Each call mounts one operation at the method + path from its spec:
`before` → OpenAPI validation, CSRF, context, security → `after` → handler.

## Parameters

| Parameter                   | Type                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------- |
| `config?`                   | \{ `securityResolvers?`: [`SecurityResolvers`](../type-aliases/SecurityResolvers.md); \} |
| `config.securityResolvers?` | [`SecurityResolvers`](../type-aliases/SecurityResolvers.md)                              |

## Returns

[`RegisterRoute`](../type-aliases/RegisterRoute.md)
