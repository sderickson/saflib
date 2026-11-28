[**@saflib/express**](../../index.md)

---

# src/kratos-admin

## Functions

| Function                                                              | Description                                                                                                                                                                                                     |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [fetchAllKratosPages](functions/fetchAllKratosPages.md)               | Fetches every page of a Kratos admin list endpoint (e.g. `/admin/identities?page_size=500`), following `Link: rel="next"`. Stops after `maxPages` so a runaway list can't hang a request.                       |
| [fetchKratosIdentitiesByIds](functions/fetchKratosIdentitiesByIds.md) | Fetches many Kratos identities by id with the admin list endpoint (`?ids=`), in chunks. Ids that aren't UUIDs can't be Kratos identities and are skipped. Missing identities are simply absent from the result. |
| [fetchKratosIdentityById](functions/fetchKratosIdentityById.md)       | Fetches a Kratos identity by id from the admin API.                                                                                                                                                             |
| [kratosAdminBaseUrl](functions/kratosAdminBaseUrl.md)                 | Shared Kratos Admin API helpers (identity lookup by id / email).                                                                                                                                                |
| [nextKratosPageUrl](functions/nextKratosPageUrl.md)                   | The `rel="next"` URL from a Kratos `Link` header, if any.                                                                                                                                                       |
| [resolveEmailFromIdentityId](functions/resolveEmailFromIdentityId.md) | Resolves a member's email from the Kratos admin API. Returns `null` when the lookup fails.                                                                                                                      |
| [resolveUserIdByEmail](functions/resolveUserIdByEmail.md)             | Resolves a user's id from the Kratos admin API by email. Returns `null` when the lookup fails or no identity matches.                                                                                           |
