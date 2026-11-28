[**@saflib/errors-db**](../../index.md)

---

# Function: isDiagnosticIssueTitle()

> **isDiagnosticIssueTitle**(`title`): `boolean`

Whether an issue came from a Diagnostics self-test: its title is a tagged
message, or (for CSP probes) names the `diag-<runId>.invalid` host. These
show in Issues like any other but never notify, and "Clear test signals"
resolves them.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `title`   | `string` |

## Returns

`boolean`
