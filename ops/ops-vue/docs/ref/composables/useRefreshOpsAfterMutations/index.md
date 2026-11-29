[**@saflib/ops-vue**](../../index.md)

---

# composables/useRefreshOpsAfterMutations

## Functions

| Function                                                                | Description                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [useRefreshOpsAfterMutations](functions/useRefreshOpsAfterMutations.md) | Keep the Overview honest: after any mutation succeeds (cancelling jobs, resolving issues, toggling cron, ...), refetch the digest and health checks. Each page invalidates its own lists, but the digest summarizes all of them, and pages from other packages can't know its key. Call once in the admin app's root component. |
