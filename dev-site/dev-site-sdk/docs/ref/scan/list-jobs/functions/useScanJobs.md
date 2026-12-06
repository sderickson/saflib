[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useScanJobs()

> **useScanJobs**(`subdomain`): `UseQueryReturnType`\<\{ `scan_jobs`: `object`[]; \}, `TanstackError`\>

Scan jobs, newest first. Every subscriber shares one poll; it speeds up
while any job is queued or running.

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `subdomain` | `string` |

## Returns

`UseQueryReturnType`\<\{ `scan_jobs`: `object`[]; \}, `TanstackError`\>
