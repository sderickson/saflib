[**@saflib/jobs-sdk**](../../index.md)

---

# Function: useCancelJobsByOriginalRequest()

> **useCancelJobsByOriginalRequest**(): `UseMutationReturnType`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`, `Omit`\<`MutationObserverIdleResult`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverLoadingResult`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverErrorResult`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverSuccessResult`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`\>, `"mutate"` \| `"reset"`\>\>

Cancel every job in a request chain, then refresh every jobs query.

## Returns

`UseMutationReturnType`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`, `Omit`\<`MutationObserverIdleResult`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverLoadingResult`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverErrorResult`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverSuccessResult`\<\{ `jobs`: `object`[]; \}, `TanstackError`, \{ `original_request_id`: `string`; \}, `unknown`\>, `"mutate"` \| `"reset"`\>\>
