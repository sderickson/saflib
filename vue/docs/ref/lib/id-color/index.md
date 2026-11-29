[**@saflib/vue**](../../index.md)

---

# lib/id-color

## Variables

| Variable                               | Description                                                                                                                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [ID\_PALETTE](variables/ID_PALETTE.md) | Stable colors for ids, so the same request, job or user gets the same color in every table. The palette is chosen to stay distinguishable on light theme surfaces and to differ in lightness as well as hue. |

## Functions

| Function                        | Description                                                                                                                                                                  |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [hashId](functions/hashId.md)   | 32-bit FNV-1a: fast, and well spread for short strings like ids.                                                                                                             |
| [idColor](functions/idColor.md) | The palette color for an id.                                                                                                                                                 |
| [idTint](functions/idTint.md)   | Pale background for an avatar or chip keyed by id (dark text stays readable on it).                                                                                          |
| [shortId](functions/shortId.md) | Short, readable form of an id: a type prefix and its first four characters, e.g. `r·7f3a`. Ids with an existing `kind:` prefix (like `ops_token:abc`) use the part after it. |
| [tint](functions/tint.md)       | Mixes a `#rrggbb` color toward white; `amount` 0 = unchanged, 1 = white.                                                                                                     |
