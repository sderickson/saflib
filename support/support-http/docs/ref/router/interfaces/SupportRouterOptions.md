[**@saflib/support-http**](../../index.md)

---

# Interface: SupportRouterOptions

Options for [createSupportRouter](../functions/createSupportRouter.md).

## Properties

### dbKey?

> `optional` **dbKey?**: `symbol`

Connection to the support DB; connects with `dbOptions` when omitted.

---

### dbOptions?

> `optional` **dbOptions?**: `DbOptions`

Options for connecting to the support DB when `dbKey` is omitted.

---

### mounts?

> `optional` **mounts?**: `GroupRouterMount`[]

The handler groups to mount; defaults to all of them. Route tests mount one.

---

### notifier?

> `optional` **notifier?**: [`SupportNotifier`](../../lib/notifier/interfaces/SupportNotifier.md)

Tells people about ticket activity (link-only emails); omit and nobody is told.

---

### rateLimitStore?

> `optional` **rateLimitStore?**: `RateLimitStore`

Where per-user write counts live (tickets plus replies). Defaults to
memory; give a SQLite store on the shared volume so both blue-green
colors share counts.

---

### writesPerHour?

> `optional` **writesPerHour?**: `number`

Tickets plus replies a user may send per hour. Default 20.
