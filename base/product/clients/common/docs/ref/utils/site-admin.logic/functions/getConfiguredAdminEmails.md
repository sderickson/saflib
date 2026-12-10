[**@saflib/base-clients-common**](../../../index.md)

---

# Function: getConfiguredAdminEmails()

> **getConfiguredAdminEmails**(): `string`[]

Client-side site-admin check for nav chrome.
Prefer `VITE_ADMIN_EMAILS` (mirror of server `ADMIN_EMAILS`). In Vite DEV,
falls back to the golden-product default from `base/product/dev/env.dev`.

## Returns

`string`[]
