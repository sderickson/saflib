[**@saflib/express**](../../../index.md)

---

# Interface: ScopedMiddlewareOptions

Options for creating scoped middleware.

## Properties

### apiSpec

> **apiSpec**: `OpenApiDocument`

The operation(s) served. Access comes from each operation's OpenAPI
`security` (or `x-public: true`); there are no code-side auth options.

---

### fileUploader?

> `optional` **fileUploader?**: `Options`

---

### securityResolvers?

> `optional` **securityResolvers?**: [`SecurityResolvers`](../type-aliases/SecurityResolvers.md)

Product security schemes (`session` is built in).
