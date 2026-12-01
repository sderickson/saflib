[**@saflib/new-workflows-http**](../index.md)

---

# Interface: CreateNewWorkflowsRouterOptions

Options for [createNewWorkflowsRouter](../functions/createNewWorkflowsRouter.md): the workflows database and registry, and where runs and plans live.

## Properties

### dbKey

> **dbKey**: `symbol`

---

### defaultCwd

> **defaultCwd**: `string` \| (() => `string`)

Default cwd for new runs (e.g. dev-site's repo checkout root). A
function is resolved fresh per request — needed when the host's own
value isn't known until its _own_ per-request context is set up
(e.g. dev-site-http's `repo_root`, only available via its own
`devSiteHttpStorage` during a request, not at router-mount time).

---

### mounts?

> `optional` **mounts?**: `GroupRouterMount`[]

The handler groups to mount; defaults to all of them. Route tests mount
one (see `test/slim-route-test.ts`).

---

### plansRoot?

> `optional` **plansRoot?**: `string` \| (() => `string`)

Folder plans (saved config-defined workflows) are read from/written to,
e.g. dev-site's `<repo>/<product>/plans`. Same resolve-per-request shape
as `defaultCwd`, for the same reason. Omit to leave the plans routes
erroring clearly instead of crashing (e.g. a standalone test app that
doesn't need them).

---

### registry

> **registry**: `WorkflowDefinition`\<`any`, `any`\>[]

---

### workspace?

> `optional` **workspace?**: `WorkflowWorkspaceConfig` \| (() => `WorkflowWorkspaceConfig` \| `undefined`)

Run workflow steps in a clone on fast local disk instead of in the
checkout at `defaultCwd`, syncing in before and out after each advance
(see the lib's `workspace.ts`). Same resolve-per-request shape as
`defaultCwd`; resolving to `undefined` runs in place.
