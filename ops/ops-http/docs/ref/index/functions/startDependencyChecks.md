[**@saflib/ops-http**](../../index.md)

---

# Function: startDependencyChecks()

> **startDependencyChecks**(`options`): () => `void`

Check a couple of minutes after startup (after a deploy settles), then
every 24 hours. Returns a stop function.

## Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `options` | `DependencyCheckOptions` & `object` |

## Returns

() => `void`
