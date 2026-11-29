[**@saflib/ops-http**](../../index.md)

---

# Type Alias: HealthStatus

> **HealthStatus** = `"ok"` \| `"warn"` \| `"fail"`

Health check contract shared by every suite. Suites export checks (e.g.
audit rotation, dead jobs); the ops API (`@saflib/ops-http`) runs them for
`GET /ops/health`. Defined here, at the bottom layer, so suites don't
depend on the ops packages.
