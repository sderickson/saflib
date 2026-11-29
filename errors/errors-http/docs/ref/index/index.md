[**@saflib/errors-http**](../index.md)

---

# index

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

| Function                                                                                      | Description                                                                                                      |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [configureMockErrors](functions/configureMockErrors.md)                                       | Wire the in-memory mock error service for local development and tests. Idempotent — subsequent calls are no-ops. |
| [listReportedErrors](functions/listReportedErrors.md)                                         | -                                                                                                                |
| [recordReportedError](functions/recordReportedError.md)                                       | -                                                                                                                |
| [resetReportedErrorBufferForTests](functions/resetReportedErrorBufferForTests.md)             | -                                                                                                                |
| [setReportedErrorBufferCapacityForTests](functions/setReportedErrorBufferCapacityForTests.md) | -                                                                                                                |

## References

### createDevErrorsRouter

Re-exports [createDevErrorsRouter](../express/createErrorsRouter/functions/createDevErrorsRouter.md)

---

### createErrorsRouter

Re-exports [createErrorsRouter](../express/createErrorsRouter/functions/createErrorsRouter.md)
