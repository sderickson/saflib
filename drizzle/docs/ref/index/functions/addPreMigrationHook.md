[**@saflib/drizzle**](../../index.md)

---

# Function: addPreMigrationHook()

> **addPreMigrationHook**(`hook`): () => `void`

Run `hook` right before migrations are applied to an existing on-disk
database (not new or in-memory ones). Used to snapshot the database first,
so a bad migration can be undone. Hooks are synchronous and must not
throw; a failing hook is logged and migrations still run.

## Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `hook`    | [`PreMigrationHook`](../type-aliases/PreMigrationHook.md) |

## Returns

() => `void`
