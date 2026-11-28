[**@saflib/errors-http**](../../index.md)

---

# express/csp-report-json-body

## Variables

| Variable                                            | Description                                                                                                                                                                                                             |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [cspReportJsonBody](variables/cspReportJsonBody.md) | Browsers send CSP reports as `application/csp-report` (or sometimes JSON); the global `express.json()` middleware only parses `application/json`, so this runs on the `/csp-violations` path before OpenAPI validation. |
