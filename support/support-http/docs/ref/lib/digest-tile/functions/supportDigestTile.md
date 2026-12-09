[**@saflib/support-http**](../../../index.md)

---

# Function: supportDigestTile()

> **supportDigestTile**(`options`): [`SupportDigestTileProvider`](../interfaces/SupportDigestTileProvider.md)

Support tile for the admin Overview: tickets waiting on staff and drafts
to review. Ordinary work, so `todo` (never counts toward attention).

## Parameters

| Parameter          | Type                              |
| ------------------ | --------------------------------- |
| `options`          | \{ `getDbKey`: () => `symbol`; \} |
| `options.getDbKey` | () => `symbol`                    |

## Returns

[`SupportDigestTileProvider`](../interfaces/SupportDigestTileProvider.md)
