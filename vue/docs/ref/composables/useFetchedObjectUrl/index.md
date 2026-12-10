[**@saflib/vue**](../../index.md)

---

# composables/useFetchedObjectUrl

## Interfaces

| Interface                                                        | Description                                                          |
| ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| [FetchedObjectUrlOptions](interfaces/FetchedObjectUrlOptions.md) | Options for [useFetchedObjectUrl](functions/useFetchedObjectUrl.md). |

## Functions

| Function                                                | Description                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [useFetchedObjectUrl](functions/useFetchedObjectUrl.md) | Fetches a file and gives it back as a `blob:` URL, for an image (or other file) on the API's origin. The SPAs' CSP allows the API for `connect-src` but not `img-src`, and allows `blob:`, so this shows API images without widening any product's CSP. Refetches when `src` changes (null clears it), ignores stale responses, and revokes each URL when it's replaced or the component unmounts. |
