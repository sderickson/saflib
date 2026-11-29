[**@saflib/ory-kratos-http**](../../index.md)

---

# Function: createIdentityDirectory()

> **createIdentityDirectory**(`resolveProfiles`, `ttlMs?`): `IdentityDirectory`

An in-memory view of all identities, refreshed at most every `ttlMs`.
Kratos has no name search, so the Users page filters this list; fine for
a few thousand identities.

## Parameters

| Parameter         | Type                                                                   | Default value |
| ----------------- | ---------------------------------------------------------------------- | ------------- |
| `resolveProfiles` | [`ResolveProfiles`](../type-aliases/ResolveProfiles.md) \| `undefined` | `undefined`   |
| `ttlMs?`          | `number`                                                               | `30_000`      |

## Returns

`IdentityDirectory`
