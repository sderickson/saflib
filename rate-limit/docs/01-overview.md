# Rate limiting

`@saflib/rate-limit` counts hits per key in fixed time windows and says when a
key is over its limit. It's what the ops API uses to slow down token guessing,
and what `POST /product-events` uses to keep anonymous traffic in check.

```ts
import {
  createFixedWindowLimiter,
  createSqliteStore,
} from "@saflib/rate-limit";

const perIp = createFixedWindowLimiter({
  limit: 60,
  windowMs: 60_000,
  store: createSqliteStore({
    path: "/data/rate-limit.sqlite",
    name: "product-events:ip",
  }),
});

if (!perIp.hit(req.ip)) {
  res.setHeader("Retry-After", String(perIp.retryAfterSeconds(req.ip)));
  return res.status(429).end();
}
```

## The limiter

- `hit(key)` counts one hit and returns `false` once the key is over `limit`
  in the current window.
- `blocked(key)` checks without counting (e.g. refuse before doing the work).
- `retryAfterSeconds(key)` is how long until the key's window resets, for a
  `Retry-After` header.

Windows are aligned to multiples of `windowMs`, so every process agrees on
where a window starts. The trade for one counter per key: a key can get up to
twice its limit across a window boundary. That's fine for abuse limits; it's
not a quota system.

## Stores

- `createMemoryStore()` (the default): counts in this process only. Use it in
  tests, or for limits a restart may reset.
- `createSqliteStore({ path, name })`: counts in a SQLite file, so they survive
  restarts and deploys, and processes sharing the file (blue and green) share
  the counts. Put the file on the shared data volume. `name` separates limiters
  that share one file. Each hit is one upsert (tens of microseconds).

Both are synchronous on purpose: limits are checked on the request path. Redis
only becomes worth it with more than one host.

See the [reference](./ref/index.md) for each export.
