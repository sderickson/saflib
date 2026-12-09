[**@saflib/base-clients-common**](../../index.md)

---

# Variable: baseFixture

> `const` **baseFixture**: (`{ page }`, `use`) => `Promise`\<`void`\>

Playwright fixture function for BaseFixture that automatically sets up:

- Clean screenshots (via SafAppFixture)
- Tight Android viewport (via SafAppFixture)

## Parameters

| Parameter       | Type                               |
| --------------- | ---------------------------------- |
| `{ page }`      | \{ `page`: `Page`; \}              |
| `{ page }.page` | `Page`                             |
| `use`           | (`fixture`) => `Promise`\<`void`\> |

## Returns

`Promise`\<`void`\>
