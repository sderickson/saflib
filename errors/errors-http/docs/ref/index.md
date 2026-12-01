**@saflib/errors-http**

---

# @saflib/errors-http

## Interfaces

| Interface                                                | Description |
| -------------------------------------------------------- | ----------- |
| [ReportedErrorInput](interfaces/ReportedErrorInput.md)   | -           |
| [ReportedErrorRecord](interfaces/ReportedErrorRecord.md) | -           |

## Type Aliases

| Type Alias                                             | Description |
| ------------------------------------------------------ | ----------- |
| [ReportedErrorKind](type-aliases/ReportedErrorKind.md) | -           |

## Functions

| Function                                                                                      | Description                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [configureMockErrors](functions/configureMockErrors.md)                                       | Wire the in-memory mock error service for local development and tests. Idempotent — subsequent calls are no-ops.                                                                                                                                                                                                                         |
| [createDevErrorsRouter](functions/createDevErrorsRouter.md)                                   | Development-only error routes: - `POST /errors/record`: browser client error capture (feeds Issues via sinks)                                                                                                                                                                                                                            |
| [createErrorsRouter](functions/createErrorsRouter.md)                                         | Production error routes (always mounted): every group in `routers.ts`. - `POST /csp-violations`: browser CSP reports - `POST /errors/report`: browser errors from signed-in users - `POST /admin/test-error`: intentional server error (`session: [site-admin]`) - `POST /maintenance/raise-test-error`: jobs chain probe (`background`) |
| [listReportedErrors](functions/listReportedErrors.md)                                         | -                                                                                                                                                                                                                                                                                                                                        |
| [recordReportedError](functions/recordReportedError.md)                                       | -                                                                                                                                                                                                                                                                                                                                        |
| [resetReportedErrorBufferForTests](functions/resetReportedErrorBufferForTests.md)             | -                                                                                                                                                                                                                                                                                                                                        |
| [setReportedErrorBufferCapacityForTests](functions/setReportedErrorBufferCapacityForTests.md) | -                                                                                                                                                                                                                                                                                                                                        |
