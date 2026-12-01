[**@saflib/errors-http**](../../../index.md)

---

# handlers/csp-violations/\_helpers

## Variables

| Variable                                            | Description                                                                                                                                                                                                             |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [cspReportJsonBody](variables/cspReportJsonBody.md) | Browsers send CSP reports as `application/csp-report` (or sometimes JSON); the global `express.json()` middleware only parses `application/json`, so this runs on the `/csp-violations` path before OpenAPI validation. |
