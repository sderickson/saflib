[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: vacuumIfMostlyFreeWorkflowDb

> `const` **vacuumIfMostlyFreeWorkflowDb**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `freePages`: `number`; `pages`: `number`; `vacuumed`: `boolean`; \}, `never`\>\>

Shrinks the database file once enough of it is free pages. Deleted rows
only free pages for sqlite to reuse; the file never gets smaller without
a VACUUM, which rewrites the whole file and blocks while it does — so
only when it's worth it.

## Parameters

| Parameter                | Type                               |
| ------------------------ | ---------------------------------- |
| `dbKey`                  | `symbol`                           |
| `params`                 | \{ `minFreeFraction`: `number`; \} |
| `params.minFreeFraction` | `number`                           |

## Returns

`Promise`\<`ReturnsError`\<\{ `freePages`: `number`; `pages`: `number`; `vacuumed`: `boolean`; \}, `never`\>\>
