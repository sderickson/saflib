[**@saflib/ory-kratos-spa**](../../index.md)

---

# Variable: loginPageFixture

> `const` **loginPageFixture**: (`{ page }`, `use`) => `Promise`\<`void`\>

Playwright page fixtures for Kratos auth flows.
Prefer this entry over deep `pages/.../*.fixture.ts` imports.

## Parameters

| Parameter       | Type                               |
| --------------- | ---------------------------------- |
| `{ page }`      | \{ `page`: `Page`; \}              |
| `{ page }.page` | `Page`                             |
| `use`           | (`fixture`) => `Promise`\<`void`\> |

## Returns

`Promise`\<`void`\>
