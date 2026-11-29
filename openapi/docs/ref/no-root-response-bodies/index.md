[**@saflib/openapi**](../index.md)

---

# no-root-response-bodies

## Type Aliases

| Type Alias                                                                             | Description                                     |
| -------------------------------------------------------------------------------------- | ----------------------------------------------- |
| [AssertNoRootResponseBodiesOptions](type-aliases/AssertNoRootResponseBodiesOptions.md) | -                                               |
| [RootResponseAllowKey](type-aliases/RootResponseAllowKey.md)                           | `operationId:statusCode`, e.g. `getMatter:200`. |
| [RootResponseBodyViolation](type-aliases/RootResponseBodyViolation.md)                 | -                                               |

## Functions

| Function                                                                      | Description                                                                                                                                                                                           |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [assertNoRootResponseBodies](functions/assertNoRootResponseBodies.md)         | Throw if any success JSON response puts a resource at the document root. Pass current offenders in `allow` and remove entries as routes are migrated.                                                 |
| [findRootResponseBodyViolations](functions/findRootResponseBodyViolations.md) | Find 2xx `application/json` response schemas that put a business object, array, or bare `$ref` at the document root instead of a flat keyed envelope (`{ recipe: Recipe }`, `{ recipes: Recipe[] }`). |
