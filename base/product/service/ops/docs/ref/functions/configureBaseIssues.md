[**@saflib/base-ops**](../index.md)

---

# Function: configureBaseIssues()

> **configureBaseIssues**(): `void`

Record server errors/warnings and client/CSP reports as grouped issues
(`GET /ops/issues`). Call once at startup, before any other error
service is configured (e.g. `configureMockErrors`, which then no-ops).

## Returns

`void`
