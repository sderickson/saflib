[**@saflib/errors-http**](../../index.md)

---

# express/createErrorsRouter

## Functions

| Function                                                    | Description                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createDevErrorsRouter](functions/createDevErrorsRouter.md) | Development-only error routes: - `POST /errors/record` — browser client error capture (feeds Issues via sinks)                                                                                                                                                                                                  |
| [createErrorsRouter](functions/createErrorsRouter.md)       | Production error routes (always mounted): - `POST /csp-violations` — browser CSP reports - `POST /errors/report` — browser errors from signed-in users - `POST /admin/test-error` — intentional server error (`session: [site-admin]`) - `POST /maintenance/raise-test-error` — jobs chain probe (`background`) |
