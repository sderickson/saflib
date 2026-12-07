[**@saflib/sdk**](../../index.md)

---

# @saflib/sdk

Tanstack Query utilities for Vue.

## Classes

| Class                                     | Description                                                                                        |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [TanstackError](classes/TanstackError.md) | Error returned by `handleClientMethod` so that Tanstack errors are always instances of this class. |

## Interfaces

| Interface                                                                          | Description                                                                      |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [CreateTanstackQueryClientOptions](interfaces/CreateTanstackQueryClientOptions.md) | Options for [createTanstackQueryClient](variables/createTanstackQueryClient.md). |
| [DownloadOptions](interfaces/DownloadOptions.md)                                   | Options for the download composable                                              |

## Type Aliases

| Type Alias                                                                       | Description                                                       |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [AuthGateErrorCode](type-aliases/AuthGateErrorCode.md)                           | -                                                                 |
| [CredentialsEventSource](type-aliases/CredentialsEventSource.md)                 | -                                                                 |
| [CredentialsEventSourceHandlers](type-aliases/CredentialsEventSourceHandlers.md) | Cookie-authenticated SSE over `fetch` (`credentials: "include"`). |

## Variables

| Variable                                                                                          | Description                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AUTH\_ERROR\_EMAIL\_VERIFICATION\_REQUIRED](variables/AUTH_ERROR_EMAIL_VERIFICATION_REQUIRED.md) | Returned as JSON `code` on 403 from auth middleware when email is not verified.                                                                                                                                                                                                                                                                                                          |
| [AUTH\_ERROR\_MFA\_REQUIRED](variables/AUTH_ERROR_MFA_REQUIRED.md)                                | Returned as JSON `code` on 403 when the route requires MFA (AAL2+) and the session does not.                                                                                                                                                                                                                                                                                             |
| [createSafClient](variables/createSafClient.md)                                                   | Given a "paths" openapi generated type and a subdomain, creates a typed `openapi-fetch` client which queries the given subdomain. Uses the current domain and protocol. Handles CSRF token injection, and works in tests.                                                                                                                                                                |
| [createSameOriginClient](variables/createSameOriginClient.md)                                     | A typed `openapi-fetch` client for an API served from the page's own origin (an app that serves its SPA and API from one host, such as the dev site). Uses the literal origin, not a bare relative path: `openapi-fetch` builds a `new Request()`, which can't resolve one under Node/undici (tests). Handles CSRF token injection like [createSafClient](variables/createSafClient.md). |
| [createTanstackQueryClient](variables/createTanstackQueryClient.md)                               | Creates a Tanstack Query client with default timeout and retry settings. It has a staleTime of 10 seconds, so that requests made from different parts of the page during a page load don't trigger multiple requests. It also doesn't retry for status codes that are unlikely to be fixed by retrying, such as 401, 402, 403, 404, 500, and network errors.                             |
| [getBaseUrl](variables/getBaseUrl.md)                                                             | -                                                                                                                                                                                                                                                                                                                                                                                        |
| [handleClientMethod](variables/handleClientMethod.md)                                             | Wrapper around an openapi-fetch client fetch method to handle errors and return the data in a way that is compatible with Tanstack Query.                                                                                                                                                                                                                                                |
| [SILENCE\_ERROR\_SNACKBAR](variables/SILENCE_ERROR_SNACKBAR.md)                                   | Set `meta: { [SILENCE_ERROR_SNACKBAR]: true }` on a mutation that renders its own error (e.g. inline in a dialog) so the global error handler skips it.                                                                                                                                                                                                                                  |

## Functions

| Function                                                                  | Description                                                                                                                                                     |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createCredentialsEventSource](functions/createCredentialsEventSource.md) | Long-lived SSE subscription with session cookies. Reconnects on drop/errors until [CredentialsEventSource.close](type-aliases/CredentialsEventSource.md#close). |
| [getTanstackErrorMessage](functions/getTanstackErrorMessage.md)           | Returns a human-readable error message based on the TanstackError status code.                                                                                  |
| [useDownload](functions/useDownload.md)                                   | Composable for downloading files with CSRF protection                                                                                                           |
