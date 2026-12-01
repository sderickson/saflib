**@saflib/new-workflows-http**

---

# @saflib/new-workflows-http

## Interfaces

| Interface                                                                        | Description |
| -------------------------------------------------------------------------------- | ----------- |
| [CreateNewWorkflowsRouterOptions](interfaces/CreateNewWorkflowsRouterOptions.md) | -           |
| [NewWorkflowsHttpContext](interfaces/NewWorkflowsHttpContext.md)                 | -           |

## Variables

| Variable                                                            | Description                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [newWorkflowsChangeEmitter](variables/newWorkflowsChangeEmitter.md) | Module-level singleton, same pattern as `newWorkflowsDbManager` — one emitter shared by every request in this process. Each run gets its own channel (`workflow-run:<runId>`) via the emitter's per-channel buffering/subscription — `@saflib/notify`'s `channel_id` is a routing key only, so this is the naming this package (not notify) is responsible for choosing clearly. |

## Functions

| Function                                                          | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createNewWorkflowsRouter](functions/createNewWorkflowsRouter.md) | Workflows router for monolith chrome — designed to be mounted into a host app (e.g. `dev-site-http`), same shape as `jobs-http`'s `createJobsRouter`. Owns its own `/api/workflows`/`/api/runs` paths; only handles those — other paths fall through so sibling chrome routers (and the host's own static/SPA serving) can run. Error middleware is scoped to `/api` for the same reason (mirrors `createJobsRouter` scoping its error middleware to `/jobs`): mounted with no path prefix, this router's own blanket `notFoundHandler` would swallow every otherwise-unmatched request reaching the host app, not just its own. |
| [publishRunChanged](functions/publishRunChanged.md)               | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
