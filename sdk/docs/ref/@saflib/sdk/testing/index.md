[**@saflib/sdk**](../../../index.md)

---

# @saflib/sdk/testing

Testing utilities for SDK packages and packages that use them.

## Interfaces

| Interface                                    | Description                                                                                         |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [MultipartPart](interfaces/MultipartPart.md) | One part of a multipart/form-data body, from [readMultipartParts](functions/readMultipartParts.md). |

## Type Aliases

| Type Alias                                                 | Description |
| ---------------------------------------------------------- | ----------- |
| [ExtractRequestQuery](type-aliases/ExtractRequestQuery.md) | -           |

## Variables

| Variable                                              | Description                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------ |
| [typedCreateHandler](variables/typedCreateHandler.md) | Use to create a typed helper function for creating typesafe mock API handlers. |

## Functions

| Function                                              | Description                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [readMultipartParts](functions/readMultipartParts.md) | The parts of a multipart/form-data request, for MSW handlers in upload tests. `request.formData()` can't read bodies built from jsdom's `File`, so this parses the raw body. Under jsdom a `File` loses its name and bytes on the way into Node's request (it reads as an empty part named `"blob"`): there, assert the parts' fields and count. To check names and contents, run the test with `// @vitest-environment node`. |
| [withVueQuery](functions/withVueQuery.md)             | Helper function to test Vue Query composables in isolation.                                                                                                                                                                                                                                                                                                                                                                    |
