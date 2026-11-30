[**@saflib/errors-vue**](../../index.md)

---

# lib/reportClientErrorToBackend

## Interfaces

| Interface                                                              | Description |
| ---------------------------------------------------------------------- | ----------- |
| [ClientErrorReporterOptions](interfaces/ClientErrorReporterOptions.md) | -           |

## Functions

| Function                                                              | Description                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [isLocalhostHostname](functions/isLocalhostHostname.md)               | True when the browser host is a local/dev domain (`localhost` or `*.localhost`).                                                                                                                                                                                                                                                                                             |
| [reportClientErrorToBackend](functions/reportClientErrorToBackend.md) | Always `console.error`s, then reports the error so it becomes an issue: on local dev hosts to `POST /errors/record` (no session needed), elsewhere to `POST /errors/report` (signed-in users only; anonymous reports are dropped by the server). A page that failed to load because the tab is reloading into a new build isn't reported (see `isRecoveringFromStaleBuild`). |
| [reportUnhandledRejections](functions/reportUnhandledRejections.md)   | Report promise rejections nobody handled (they never reach Vue's errorHandler). Idempotent: installs one window listener per page.                                                                                                                                                                                                                                           |
