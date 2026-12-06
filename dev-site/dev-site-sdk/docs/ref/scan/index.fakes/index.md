[**@saflib/dev-site-sdk**](../../index.md)

---

# scan/index.fakes

## Functions

| Function                                        | Description                                                                                                                                                      |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [scanJobHandlers](functions/scanJobHandlers.md) | MSW handlers for the scan job API. `POST /api/scan` answers with a queued job; the next `GET /api/scan/jobs` reports it complete with whatever `onScan` returns. |
