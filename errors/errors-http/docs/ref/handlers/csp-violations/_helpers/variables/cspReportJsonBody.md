[**@saflib/errors-http**](../../../../index.md)

---

# Variable: cspReportJsonBody

> `const` **cspReportJsonBody**: `RequestHandler`

Browsers send CSP reports as `application/csp-report` (or sometimes JSON); the global
`express.json()` middleware only parses `application/json`, so this runs on the
`/csp-violations` path before OpenAPI validation.
