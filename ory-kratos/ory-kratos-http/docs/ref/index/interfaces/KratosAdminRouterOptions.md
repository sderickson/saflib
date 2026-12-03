[**@saflib/ory-kratos-http**](../../index.md)

---

# Interface: KratosAdminRouterOptions

Options for [createKratosAdminRouter](../functions/createKratosAdminRouter.md).

## Properties

### mounts?

> `optional` **mounts?**: `GroupRouterMount`[]

The handler groups to mount; defaults to all of them (route tests mount one).

---

### resolveProfiles?

> `optional` **resolveProfiles?**: [`ResolveProfiles`](../type-aliases/ResolveProfiles.md)

Names (and org/role) for identities; Kratos only stores the email.
