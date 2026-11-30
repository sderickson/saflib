[**@saflib/ops-db**](../../../index.md)

---

# queries/ops-tokens/touch-last-used

## Type Aliases

| Type Alias                                                 | Description                                                                 |
| ---------------------------------------------------------- | --------------------------------------------------------------------------- |
| [TouchLastUsedResult](type-aliases/TouchLastUsedResult.md) | `true` when the row was updated, `false` when it was recent enough already. |

## Variables

| Variable                                                           | Description                                                                                                    |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| [LAST\_USED\_RESOLUTION\_MS](variables/LAST_USED_RESOLUTION_MS.md) | Writes at most once per this many ms per token, to keep reads cheap.                                           |
| [touchLastUsed](variables/touchLastUsed.md)                        | Record that a token was used, throttled to [LAST\_USED\_RESOLUTION\_MS](variables/LAST_USED_RESOLUTION_MS.md). |
