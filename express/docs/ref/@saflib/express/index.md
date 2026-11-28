[**@saflib/express**](../../index.md)

---

# @saflib/express

Packages which implement express servers should import and use this package.

## Interfaces

| Interface                                                                              | Description                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AuthMiddlewareOptions](interfaces/AuthMiddlewareOptions.md)                           | Session requirements. Routes get these from OpenAPI `security` via the built-in `session` resolver (`site-admin`, `email-verified`, `mfa` scopes).                                                                                                                                                                                                                  |
| [CreateChangeEventMiddlewareOptions](interfaces/CreateChangeEventMiddlewareOptions.md) | -                                                                                                                                                                                                                                                                                                                                                                   |
| [CreateInternalCallerOptions](interfaces/CreateInternalCallerOptions.md)               | -                                                                                                                                                                                                                                                                                                                                                                   |
| [CreateProductHttpAppOptions](interfaces/CreateProductHttpAppOptions.md)               | -                                                                                                                                                                                                                                                                                                                                                                   |
| [GlobalMiddlewareOptions](interfaces/GlobalMiddlewareOptions.md)                       | Options for creating global middleware.                                                                                                                                                                                                                                                                                                                             |
| [InternalCaller](interfaces/InternalCaller.md)                                         | -                                                                                                                                                                                                                                                                                                                                                                   |
| [InternalCallerRequest](interfaces/InternalCallerRequest.md)                           | -                                                                                                                                                                                                                                                                                                                                                                   |
| [ScopedMiddlewareOptions](interfaces/ScopedMiddlewareOptions.md)                       | Options for creating scoped middleware.                                                                                                                                                                                                                                                                                                                             |
| [SecurityResolver](interfaces/SecurityResolver.md)                                     | Enforces one OpenAPI security scheme. `middleware` receives the scopes the operation requires and returns ordinary Express middleware, which may reject the request or attach context (e.g. `res.locals`, AsyncLocalStorage) before calling `next()`. Middleware rather than an async predicate so that context entered with `enterWith` survives into the handler. |
| [StartedExpressServer](interfaces/StartedExpressServer.md)                             | -                                                                                                                                                                                                                                                                                                                                                                   |
| [StartServerOptions](interfaces/StartServerOptions.md)                                 | Options when starting an Express server. At least one of `port` / `socketPath` is required.                                                                                                                                                                                                                                                                         |

## Type Aliases

| Type Alias                                                   | Description                                                                       |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| [HttpRouterMount](type-aliases/HttpRouterMount.md)           | A feature's router, mounted as-is (each route carries its own scoped middleware). |
| [RegisterRoute](type-aliases/RegisterRoute.md)               | -                                                                                 |
| [RegisterRouteOptions](type-aliases/RegisterRouteOptions.md) | -                                                                                 |
| [RouteHttpMethod](type-aliases/RouteHttpMethod.md)           | -                                                                                 |
| [SecurityResolvers](type-aliases/SecurityResolvers.md)       | -                                                                                 |

## Variables

| Variable                                                                     | Description                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [cleanupUploadedFiles](variables/cleanupUploadedFiles.md)                    | Delete disk-stored uploads once the response is done. Multer writes files before auth and validation run, so a rejected request (401, 403, 4xx) would otherwise leave them in the temp dir for good. Handlers must finish with their temp files before responding; moved files are skipped (ENOENT). |
| [HTML\_NOT\_ALLOWED\_CODE](variables/HTML_NOT_ALLOWED_CODE.md)               | Error `code` on the 400 when a request body has HTML.                                                                                                                                                                                                                                                |
| [SESSION\_SCOPE\_EMAIL\_VERIFIED](variables/SESSION_SCOPE_EMAIL_VERIFIED.md) | -                                                                                                                                                                                                                                                                                                    |
| [SESSION\_SCOPE\_MFA](variables/SESSION_SCOPE_MFA.md)                        | -                                                                                                                                                                                                                                                                                                    |
| [SESSION\_SCOPE\_SITE\_ADMIN](variables/SESSION_SCOPE_SITE_ADMIN.md)         | Implies email-verified + mfa.                                                                                                                                                                                                                                                                        |
| [sessionSecurityResolver](variables/sessionSecurityResolver.md)              | Built-in `session` scheme: the caller's resolved SAF auth (Kratos or identity assertion).                                                                                                                                                                                                            |
| [uploadToDiskOptions](variables/uploadToDiskOptions.md)                      | -                                                                                                                                                                                                                                                                                                    |

## Functions

| Function                                                                        | Description                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [compileOperationSecurity](functions/compileOperationSecurity.md)               | Compile OpenAPI `security` / `x-public` into middleware. Every operation must declare one or the other; a missing or malformed declaration throws at mount time.                                                                                                                  |
| [createChangeEventMiddleware](functions/createChangeEventMiddleware.md)         | After a successful non-read response, publish a ChangeEvent on the resolved channel. Mount after OpenAPI binding so `req.openapi.schema.operationId` is set. Covers both foreground requests and internal job deliveries on the same app.                                         |
| [createDevLogsRouter](functions/createDevLogsRouter.md)                         | Development-only Winston log viewer: - `GET /dev/logs` — JSON snapshot of the in-memory ring buffer - `GET /dev/logs/stream` — SSE of new (and optionally replayed) log entries                                                                                                   |
| [createErrorMiddleware](functions/createErrorMiddleware.md)                     | Middleware which should be placed after all routes.                                                                                                                                                                                                                               |
| [createGlobalMiddleware](functions/createGlobalMiddleware.md)                   | Middleware which should be put at the top of the middleware stack, and run for every request.                                                                                                                                                                                     |
| [createHandler](functions/createHandler.md)                                     | Wrapper for Express handlers. Promisifies the handler, ensuring any uncaught exceptions get passed to `next`.                                                                                                                                                                     |
| [createInternalCaller](functions/createInternalCaller.md)                       | Creates a low-level fetch-compatible client that signs a per-request identity assertion and dispatches over a unix domain socket.                                                                                                                                                 |
| [createInternalMiddleware](functions/createInternalMiddleware.md)               | Middleware for internal-only service endpoints.                                                                                                                                                                                                                                   |
| [createOperationScopedMiddleware](functions/createOperationScopedMiddleware.md) | Scoped middleware for a single OpenAPI operation fragment (from `@<org>/<spec>/operations/<operationId>`).                                                                                                                                                                        |
| [createProductHttpApp](functions/createProductHttpApp.md)                       | The HTTP app shell every SAF product shares. Order:                                                                                                                                                                                                                               |
| [createScopedMiddleware](functions/createScopedMiddleware.md)                   | Middleware which should only be applied to a subset of routes in an express server. This middleware all depends on the OpenAPI spec for those routes.                                                                                                                             |
| [drainRequest](functions/drainRequest.md)                                       | Drain the request body so the client can finish sending (e.g. multipart upload). Call before sending 401/403 to avoid EPIPE when the client closes after receiving the response while the body was still streaming.                                                               |
| [httpRouteFromOperationSpec](functions/httpRouteFromOperationSpec.md)           | Read the single method + path from a per-operation OpenAPI document (`operationJsonSpec` from `@…-spec/operations/<id>`). OpenAPI `{id}` path params become Express `:id`.                                                                                                        |
| [isInternalRequest](functions/isInternalRequest.md)                             | Returns whether `req` was tagged by [markInternal](functions/markInternal.md). Safe to call on any IncomingMessage; returns false when the tag is absent.                                                                                                                         |
| [isSessionlessOperation](functions/isSessionlessOperation.md)                   | True when the matched operation declares `security` and none of its requirements includes `session`, i.e. it is secured by a standalone (machine credential) scheme. Mount-time compilation rejects any other session-less requirement, so this never matches an unsecured route. |
| [makeAdminHeaders](functions/makeAdminHeaders.md)                               | -                                                                                                                                                                                                                                                                                 |
| [makeAssertionHeaders](functions/makeAssertionHeaders.md)                       | Signs an identity assertion for use in tests via `X-Saf-Identity-Assertion`.                                                                                                                                                                                                      |
| [makeAuthMiddleware](functions/makeAuthMiddleware.md)                           | -                                                                                                                                                                                                                                                                                 |
| [makeContextMiddleware](functions/makeContextMiddleware.md)                     | -                                                                                                                                                                                                                                                                                 |
| [makeCsrfMiddleware](functions/makeCsrfMiddleware.md)                           | Enforce CSRF double-submit token validation on state-changing requests.                                                                                                                                                                                                           |
| [makeCsrfTokenMiddleware](functions/makeCsrfTokenMiddleware.md)                 | -                                                                                                                                                                                                                                                                                 |
| [makeRegisterRoute](functions/makeRegisterRoute.md)                             | Build a product's `registerRoute`, binding its OpenAPI security resolvers once. Each call mounts one operation at the method + path from its spec: `before` → OpenAPI validation, CSRF, context, security → `after` → handler.                                                    |
| [makeUserHeaders](functions/makeUserHeaders.md)                                 | -                                                                                                                                                                                                                                                                                 |
| [markInternal](functions/markInternal.md)                                       | Wraps an HTTP request listener (e.g. an Express app) so each request is tagged as internal via a non-enumerable, process-local Symbol property before the underlying app handles it.                                                                                              |
| [noStoreCacheControl](functions/noStoreCacheControl.md)                         | Disallow storing responses in shared or private caches. Use for APIs that return session-, tenant-, or user-specific data (RFC 7234).                                                                                                                                             |
| [publicRouteMatcher](functions/publicRouteMatcher.md)                           | Matches requests for operations marked `x-public: true` in the given specs, for [createProductHttpApp](functions/createProductHttpApp.md)'s `isPublicRoute`. `HEAD` follows `GET`, and `OPTIONS` follows any public method on the path (CORS preflight).                          |
| [startExpressServer](functions/startExpressServer.md)                           | Given an Express app and options, starts the server and sets it up for graceful shutdown.                                                                                                                                                                                         |
| [valueContainsDisallowedHtml](functions/valueContainsDisallowedHtml.md)         | True when `value` (a string, or any strings nested in arrays/objects) has HTML tags other than `<br>`. The same check `blockHtml` applies to request bodies; handlers on `block-html-exempt` operations can use it for the fields they don't sanitize themselves.                 |

## References

### fetchAllKratosPages

Re-exports [fetchAllKratosPages](../../src/kratos-admin/functions/fetchAllKratosPages.md)

---

### fetchKratosIdentitiesByIds

Re-exports [fetchKratosIdentitiesByIds](../../src/kratos-admin/functions/fetchKratosIdentitiesByIds.md)

---

### fetchKratosIdentityById

Re-exports [fetchKratosIdentityById](../../src/kratos-admin/functions/fetchKratosIdentityById.md)

---

### kratosAdminBaseUrl

Re-exports [kratosAdminBaseUrl](../../src/kratos-admin/functions/kratosAdminBaseUrl.md)

---

### nextKratosPageUrl

Re-exports [nextKratosPageUrl](../../src/kratos-admin/functions/nextKratosPageUrl.md)

---

### resolveAuthFromIdentityId

Re-exports [resolveAuthFromIdentityId](../../src/resolveAuthFromIdentityId/functions/resolveAuthFromIdentityId.md)

---

### resolveEmailFromIdentityId

Re-exports [resolveEmailFromIdentityId](../../src/kratos-admin/functions/resolveEmailFromIdentityId.md)

---

### resolveUserIdByEmail

Re-exports [resolveUserIdByEmail](../../src/kratos-admin/functions/resolveUserIdByEmail.md)
