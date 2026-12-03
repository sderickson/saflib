[**@saflib/analytics-http**](../index.md)

---

# Interface: ProductEventsRouterOptions

Options for [createProductEventsRouter](../functions/createProductEventsRouter.md): which events browsers may send, and rate limits.

## Properties

### allowedEvents?

> `optional` **allowedEvents?**: readonly `string`[]

Event names browsers may send: the product's typed event union. Others
get a 400. Omit to accept any well-formed name (not recommended in
production: anyone can post).

---

### getAnalytics?

> `optional` **getAnalytics?**: () => `AnalyticsService`

Defaults to the process analytics client.

#### Returns

`AnalyticsService`

---

### limits?

> `optional` **limits?**: `object`

Per-minute limits. Defaults: 300 per signed-in user, 60 per IP, 600 for all anonymous traffic.

#### anonymous?

> `optional` **anonymous?**: `number`

#### perIp?

> `optional` **perIp?**: `number`

#### perUser?

> `optional` **perUser?**: `number`

---

### mounts?

> `optional` **mounts?**: `GroupRouterMount`[]

The handler groups to mount; defaults to all of them (route tests mount one).

---

### rateLimitDbPath?

> `optional` **rateLimitDbPath?**: `string`

SQLite file for rate-limit counts, on the shared data volume so restarts
and blue/green share them. Omit for per-process counts (tests, dev).
