[**@saflib/express**](../../../index.md)

---

# Function: compileOperationSecurity()

> **compileOperationSecurity**(`apiSpec`, `resolvers?`): `Handler`[]

Compile OpenAPI `security` / `x-public` into middleware. Every operation
must declare one or the other; a missing or malformed declaration throws at
mount time.

- Single-operation spec (the normal per-route case): fully compiled at
  mount time, so unknown schemes/scopes and OR'd requirements also throw at
  startup.
- Multi-operation spec (whole-service validators, some tests): dispatches
  on the matched `operationId`, compiling each operation's requirement on
  first use. Unknown schemes there surface as a 500, never an open route.

## Parameters

| Parameter    | Type                                                        |
| ------------ | ----------------------------------------------------------- |
| `apiSpec`    | `OpenApiDocument`                                           |
| `resolvers?` | [`SecurityResolvers`](../type-aliases/SecurityResolvers.md) |

## Returns

`Handler`[]
