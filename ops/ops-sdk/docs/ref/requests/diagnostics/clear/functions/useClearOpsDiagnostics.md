[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useClearOpsDiagnostics()

> **useClearOpsDiagnostics**(): `UseMutationReturnType`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`, `Omit`\<`MutationObserverIdleResult`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverLoadingResult`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverErrorResult`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverSuccessResult`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`\>, `"mutate"` \| `"reset"`\>\>

Delete what diagnostic runs left behind (their issues, alerts and log lines), then refresh every ops query.

## Returns

`UseMutationReturnType`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`, `Omit`\<`MutationObserverIdleResult`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverLoadingResult`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverErrorResult`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`\>, `"mutate"` \| `"reset"`\> \| `Omit`\<`MutationObserverSuccessResult`\<\{ `resolved_issues`: `number`; \}, `TanstackError`, `void`, `unknown`\>, `"mutate"` \| `"reset"`\>\>
