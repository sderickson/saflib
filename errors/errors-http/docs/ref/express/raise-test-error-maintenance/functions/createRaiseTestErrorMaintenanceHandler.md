[**@saflib/errors-http**](../../../index.md)

---

# Function: createRaiseTestErrorMaintenanceHandler()

> **createRaiseTestErrorMaintenanceHandler**(): `RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>

Intentional 500 probe for the jobs chain. Always sets `X-Jobs-Retry: never`
so the queue marks the job `dead` without retries.

## Returns

`RequestHandler`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>
