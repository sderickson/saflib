[**@saflib/errors-http**](../../../index.md)

---

# handlers/maintenance/raise-test-error

## Variables

| Variable                                                                          | Description                                                                                                                    |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [JOBS\_RETRY\_NEVER\_HEADER](variables/JOBS_RETRY_NEVER_HEADER.md)                | Header value for jobs that must never be retried (`X-Jobs-Retry: never`).                                                      |
| [raiseTestErrorMaintenanceHandler](variables/raiseTestErrorMaintenanceHandler.md) | Intentional 500 probe for the jobs chain. Always sets `X-Jobs-Retry: never` so the queue marks the job `dead` without retries. |
