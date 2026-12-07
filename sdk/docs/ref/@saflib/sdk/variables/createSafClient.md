[**@saflib/sdk**](../../../index.md)

---

# Variable: createSafClient

> `const` **createSafClient**: \<`Q`\>(`serviceSubdomain`) => `ReturnType`\<_typeof_ `createClient`\>

Given a "paths" openapi generated type and a subdomain, creates a typed `openapi-fetch` client which queries the given subdomain. Uses the current domain and protocol. Handles CSRF token injection, and works in tests.

## Type Parameters

| Type Parameter                                             |
| ---------------------------------------------------------- |
| <a id="type-parameter-__typeq"></a> `Q` _extends_ `object` |

## Parameters

| Parameter          | Type     |
| ------------------ | -------- |
| `serviceSubdomain` | `string` |

## Returns

`ReturnType`\<_typeof_ `createClient`\>
