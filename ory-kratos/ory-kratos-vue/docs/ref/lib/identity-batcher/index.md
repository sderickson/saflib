[**@saflib/ory-kratos-vue**](../../index.md)

---

# lib/identity-batcher

## Variables

| Variable                              | Description                                                                   |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| [isKratosId](variables/isKratosId.md) | Kratos ids are UUIDs; anything else (`system`, `ops_token:…`) isn't a person. |

## Functions

| Function                                                    | Description                                                                                                                               |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [createIdentityBatcher](functions/createIdentityBatcher.md) | Collects every id asked for within one tick and fetches them together, so a table of 50 rows makes one request, not 50. DataLoader-style. |
