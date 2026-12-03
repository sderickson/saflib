[**@saflib/dev-site-db**](../../../index.md)

---

# queries/analyzed-commits/list

## Interfaces

| Interface                              | Description |
| -------------------------------------- | ----------- |
| [ListPage](interfaces/ListPage.md)     | -           |
| [ListParams](interfaces/ListParams.md) | -           |

## Type Aliases

| Type Alias                               | Description |
| ---------------------------------------- | ----------- |
| [ListResult](type-aliases/ListResult.md) | -           |

## Variables

| Variable                  | Description                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [list](variables/list.md) | Paginated analyzed commits, newest-first by `authored_at` then `hash`. Cursor is the hash of the last item from the previous page. |
