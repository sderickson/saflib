[**@saflib/express**](../../../index.md)

---

# Function: makeCsrfMiddleware()

> **makeCsrfMiddleware**(`securityResolvers?`): `Handler`

Enforce CSRF double-submit token validation on state-changing requests.

Must run after OpenAPI validation has matched an operation (`req.openapi.schema`).
Missing schema on an unsafe method is a misconfiguration (500), not a skip —
otherwise `x-public` / `csrf-exempt` cannot be trusted.

Skips `x-public` operations (no session to protect).
Skips requests authenticated by a standalone scheme (bearer machine
credentials; no cookie authenticates them): operations secured only by
one, or offering one as an alternative to `session` when the request
carries its credential.
Skips `csrf-exempt` for browser-initiated posts that cannot attach our token
(e.g. Content-Security-Policy violation reports).
Skips internal-listener traffic (assertion-authenticated unix socket); CSRF
protects browser cookie sessions, not in-process/service hops.

## Parameters

| Parameter            | Type                                                        |
| -------------------- | ----------------------------------------------------------- |
| `securityResolvers?` | [`SecurityResolvers`](../type-aliases/SecurityResolvers.md) |

## Returns

`Handler`
