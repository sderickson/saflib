[**@saflib/errors-db**](../../index.md)

---

# Function: startIssueRetention()

> **startIssueRetention**(`getDbKey`, `intervalMs?`): () => `void`

Run [pruneIssues](pruneIssues.md) periodically (default hourly). Returns a stop function.

## Parameters

| Parameter     | Type           | Default value |
| ------------- | -------------- | ------------- |
| `getDbKey`    | () => `symbol` | `undefined`   |
| `intervalMs?` | `number`       | `3_600_000`   |

## Returns

() => `void`
