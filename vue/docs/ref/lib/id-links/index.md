[**@saflib/vue**](../../index.md)

---

# lib/id-links

## Interfaces

| Interface                      | Description                                                          |
| ------------------------------ | -------------------------------------------------------------------- |
| [IdLink](interfaces/IdLink.md) | Somewhere an id can take you, e.g. "Server logs" → "/ops-logs?id=…". |

## Type Aliases

| Type Alias                                         | Description                                                               |
| -------------------------------------------------- | ------------------------------------------------------------------------- |
| [IdLinkProviders](type-aliases/IdLinkProviders.md) | Per ShortId prefix ("r" request, "j" job, ...), the pages an id links to. |

## Functions

| Function                                          | Description                                                                                                                                        |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| [configureIdLinks](functions/configureIdLinks.md) | Products call this once so ShortIds cross-link: hovering a request id can offer its server logs, its jobs and its audit events, wherever it shows. |
| [idLinksFor](functions/idLinksFor.md)             | -                                                                                                                                                  |
