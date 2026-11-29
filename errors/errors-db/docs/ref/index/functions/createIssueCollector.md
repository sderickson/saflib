[**@saflib/errors-db**](../../index.md)

---

# Function: createIssueCollector()

> **createIssueCollector**(`options`): `ErrorCollector`

A node error collector (`addErrorCollector`) that records `warning`,
`error` and `fatal` reports as issues. Runs alongside any vendor
collector (e.g. Sentry). Never throws into the reporter.

## Parameters

| Parameter          | Type                                                                   | Description                                                          |
| ------------------ | ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `options`          | \{ `getDbKey`: () => `symbol`; `ignore?`: (`message`) => `boolean`; \} | -                                                                    |
| `options.getDbKey` | () => `symbol`                                                         | -                                                                    |
| `options.ignore?`  | (`message`) => `boolean`                                               | Skip reports the product records elsewhere (e.g. CSP ingest echoes). |

## Returns

`ErrorCollector`
