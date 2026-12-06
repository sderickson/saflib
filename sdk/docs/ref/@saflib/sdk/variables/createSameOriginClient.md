[**@saflib/sdk**](../../../index.md)

---

# Variable: createSameOriginClient

> `const` **createSameOriginClient**: \<`Q`\>() => `ReturnType`\<_typeof_ `createClient`\>

A typed `openapi-fetch` client for an API served from the page's own
origin (an app that serves its SPA and API from one host, such as the dev
site). Uses the literal origin, not a bare relative path: `openapi-fetch`
builds a `new Request()`, which can't resolve one under Node/undici
(tests). Handles CSRF token injection like [createSafClient](createSafClient.md).

## Type Parameters

| Type Parameter                                             |
| ---------------------------------------------------------- |
| <a id="type-parameter-__typeq"></a> `Q` _extends_ `object` |

## Returns

`ReturnType`\<_typeof_ `createClient`\>
