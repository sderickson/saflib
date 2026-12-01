[**@saflib/dev-site-http**](../../index.md)

---

# Type Alias: CreateDevSiteHttpAppOptions

> **CreateDevSiteHttpAppOptions** = `object`

Options for [createDevSiteHttpApp](../functions/createDevSiteHttpApp.md): the repo to analyze, its database, and what to mount.

## Properties

### devSiteDbKey?

> `optional` **devSiteDbKey?**: `DbKey`

---

### github\_repo?

> `optional` **github\_repo?**: `string`

GitHub `owner/name` for UI source/commit links.

---

### jobTriggerMap?

> `optional` **jobTriggerMap?**: `JobTriggerMap`

Optional product job graph (e.g. `productTriggerMap`). Annotates Spec
inventory ops with enqueue edges for route cards.

---

### mainRef?

> `optional` **mainRef?**: `string`

Main branch ref. Defaults to `main`.

---

### mounts?

> `optional` **mounts?**: [`HttpRouterMount`](HttpRouterMount.md)[]

Slim route tests mount one or more production routers. When omitted, every
router in `routers.ts` is mounted (monolith / smoke).

---

### product\_root?

> `optional` **product\_root?**: `string`

Path prefix within the repo (e.g. `products`). Defaults to "".

---

### repo\_root?

> `optional` **repo\_root?**: `string`

Absolute path to the git repo to analyze. Defaults to process.cwd().

---

### staticDir?

> `optional` **staticDir?**: `string`

Directory of built SPA assets (Vite `dist`). When set, Express serves them
and falls back to `index.html` for client-side routes. API routes live under
`/api/*` so they do not collide with SPA paths like `/checkout`.

---

### workflow\_workspace?

> `optional` **workflow\_workspace?**: `string`

Run workflow steps in a clone at this path; see `DEV_SITE_WORKFLOW_WORKSPACE`.
