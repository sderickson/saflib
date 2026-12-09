[**@saflib/base-clients-common**](../../index.md)

---

# utils/site-admin.logic

## Functions

| Function                                                          | Description                                                                                                                                                                                       |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [getConfiguredAdminEmails](functions/getConfiguredAdminEmails.md) | Client-side site-admin check for nav chrome. Prefer `VITE_ADMIN_EMAILS` (mirror of server `ADMIN_EMAILS`). In Vite DEV, falls back to the golden-product default from `base/product/dev/env.dev`. |
| [isSiteAdminEmail](functions/isSiteAdminEmail.md)                 | -                                                                                                                                                                                                 |
| [parseAdminEmails](functions/parseAdminEmails.md)                 | Parse comma-separated admin emails (mirrors server `ADMIN_EMAILS`).                                                                                                                               |
