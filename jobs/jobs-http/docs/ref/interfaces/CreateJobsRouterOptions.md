[**@saflib/jobs-http**](../index.md)

---

# Interface: CreateJobsRouterOptions

Options for the admin jobs router mounted into a product public app.

## Properties

### dbKey

> **dbKey**: `symbol`

Shared jobs DB key (same as `runJobs` / `createJobsApp`).

---

### mounts?

> `optional` **mounts?**: `GroupRouterMount`[]

The handler groups to mount; defaults to all of them. Route tests mount
one.
