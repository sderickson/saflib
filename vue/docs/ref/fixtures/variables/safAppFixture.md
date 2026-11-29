[**@saflib/vue**](../../index.md)

---

# Variable: safAppFixture

> `const` **safAppFixture**: (`{ page }`, `use`) => `Promise`\<`void`\>

Playwright fixture function for SafAppFixture that automatically sets up:

- Clean screenshots
- Tight Android viewport

## Parameters

| Parameter       | Type                               |
| --------------- | ---------------------------------- |
| `{ page }`      | \{ `page`: `Page`; \}              |
| `{ page }.page` | `Page`                             |
| `use`           | (`fixture`) => `Promise`\<`void`\> |

## Returns

`Promise`\<`void`\>
