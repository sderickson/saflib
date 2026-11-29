[**@saflib/ops-vue**](../../index.md)

---

# composables/useOpsAccess

## Functions

| Function                                  | Description                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [useOpsAccess](functions/useOpsAccess.md) | The signed-in user's admin access, from the product API (`GET /ops/access`), for nav chrome such as an "Admin" link. Takes the API subdomain explicitly because it runs in every SPA, not only admin. Only queries while `enabled` (e.g. once a Kratos session exists); otherwise, and on any error, reports no access. |
